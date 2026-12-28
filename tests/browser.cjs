const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'../site');
const types={
  '.html':'text/html','.css':'text/css','.mjs':'text/javascript',
  '.json':'application/json','.svg':'image/svg+xml'
};
const server=http.createServer((req,res)=>{
  let route=new URL(req.url,'http://localhost').pathname;
  if(route.startsWith('/echo-grain-observatory/')) route=route.slice('/echo-grain-observatory'.length);
  let file=path.resolve(root,'.'+(route==='/'?'/index.html':route));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()) {
    file=path.join(root,'404.html');
    res.statusCode=404;
  }
  res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');
  res.end(fs.readFileSync(file));
});

async function equal(page,selector,value) {
  assert.equal(await page.locator(selector).textContent(),String(value));
}

async function counts(page,want) {
  for(let i=0;i<4;i++) {
    const name=['rise','fall','quiet','undefined'][i];
    await equal(page,'#count-'+name,want[i]);
    assert.equal(await page.locator('[data-class="'+name+'"]').count(),want[i]);
  }
  assert.equal(await page.locator('[data-cell]').count(),64);
}

async function selected(page,index,a,b,classification) {
  const cell=page.locator('[data-cell="'+index+'"]');
  assert.equal(await cell.getAttribute('aria-pressed'),'true');
  assert.equal(await cell.getAttribute('tabindex'),'0');
  assert.equal(await page.locator('[data-cell][tabindex="0"]').count(),1);
  assert.equal(await cell.getAttribute('data-a'),String(a));
  assert.equal(await cell.getAttribute('data-b'),String(b));
  assert.equal(await cell.getAttribute('data-class'),classification);
  await equal(page,'#cell-a',a);
  await equal(page,'#cell-b',b);
  await equal(page,'[data-raw="a|'+index+'"]',a);
  await equal(page,'[data-raw="b|'+index+'"]',b);
}

async function overflow(page) {
  const result=await page.evaluate(()=>{
    const width=document.documentElement.clientWidth;
    return {width,scroll:document.documentElement.scrollWidth,
      offenders:[...document.querySelectorAll('body *')].filter(e=>{
        const r=e.getBoundingClientRect();
        return r.width&&(r.right>width+1||r.left<-1);
      }).slice(0,8).map(e=>({tag:e.tagName,id:e.id,rect:e.getBoundingClientRect().toJSON()}))};
  });
  assert.ok(result.scroll<=result.width,JSON.stringify(result));
}

async function exercise(browser,url,width,reducedMotion) {
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion});
  const errors=[],outside=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if(new URL(r.url()).origin!==new URL(url).origin) outside.push(r.url());
  });
  await page.goto(url);
  await page.locator('#lab').waitFor({state:'visible'});
  await counts(page,[20,12,32,0]);
  assert.equal(await page.locator('#raw-a [data-raw]').count(),64);
  assert.equal(await page.locator('#raw-b [data-raw]').count(),64);
  await selected(page,0,1,0,'quiet');
  await equal(page,'#cell-difference','-1');
  await equal(page,'#cell-ratio','0');
  await equal(page,'#mean','Valid-only arithmetic mean: 0.375');
  await equal(page,'#mean-exact','Exact mean 3 / 8 · 64 valid of 64 cells');
  await overflow(page);

  await page.locator('[data-cell="0"]').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('[data-cell="1"]').evaluate(e=>e===document.activeElement),true);
  assert.equal(await page.locator('[data-cell="1"]').getAttribute('aria-pressed'),'true');
  await page.keyboard.press('Control+End');
  assert.equal(await page.locator('[data-cell="63"]').getAttribute('aria-pressed'),'true');
  await page.keyboard.press('Home');
  assert.equal(await page.locator('[data-cell="56"]').getAttribute('aria-pressed'),'true');
  await page.keyboard.press('Control+Home');
  await selected(page,0,1,0,'quiet');
  await page.locator('#threshold').selectOption('3');
  await counts(page,[9,4,51,0]);
  await equal(page,'#mean','Valid-only arithmetic mean: 0.375');

  await page.locator('#mode').selectOption('ratio');
  assert.equal(await page.locator('#threshold').inputValue(),'2');
  await counts(page,[11,13,34,6]);
  await selected(page,0,1,0,'fall');
  await equal(page,'#cell-value','0.00');
  await equal(page,'#mean','Valid-only arithmetic mean: 1.111');
  await equal(page,'#mean-exact','Exact mean 32485 / 29232 · 58 valid of 64 cells');
  await page.locator('#threshold').selectOption('1');
  await counts(page,[21,17,20,6]);
  await equal(page,'#mean','Valid-only arithmetic mean: 1.111');
  await page.locator('#threshold').selectOption('2');
  await page.locator('#swap').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#swap').getAttribute('aria-pressed'),'true');
  await counts(page,[8,13,35,8]);
  await selected(page,0,0,1,'undefined');
  await equal(page,'#cell-ratio','Unavailable');
  await equal(page,'#cell-value','N/A');
  await equal(page,'#cell-reason','A is zero; ratio unavailable.');
  await equal(page,'#mean','Valid-only arithmetic mean: 1.043');
  await equal(page,'#mean-exact','Exact mean 147191 / 141120 · 56 valid of 64 cells');
  await equal(page,'#a-origin','Original B values');
  await page.locator('#reset').click();
  await counts(page,[20,12,32,0]);

  await page.locator('#tile').selectOption('zeros');
  await counts(page,[21,22,21,0]);
  await selected(page,0,0,0,'quiet');
  await page.locator('#mode').selectOption('ratio');
  await counts(page,[7,23,9,25]);
  await selected(page,0,0,0,'undefined');
  await equal(page,'#cell-value','N/A');
  await equal(page,'#mean','Valid-only arithmetic mean: 0.817');
  await equal(page,'#mean-exact','Exact mean 20071 / 24570 · 39 valid of 64 cells');
  await page.locator('#tile').selectOption('quiet');
  await counts(page,[0,0,64,0]);
  await equal(page,'#mean','Valid-only arithmetic mean: 0.000');
  await page.locator('#mode').selectOption('ratio');
  await counts(page,[0,11,53,0]);
  await equal(page,'#mean','Valid-only arithmetic mean: 0.948');
  await overflow(page);
  assert.deepEqual(errors,[]);
  assert.deepEqual(outside,[]);
  await page.close();
}

async function failureAnd404(browser,url) {
  const page=await browser.newPage();
  await page.route('**/catalogue.json*',route=>route.fulfill({
    status:200,contentType:'application/json',body:'{"tiles":[]}'
  }));
  await page.goto(url);
  await page.locator('#load-error').waitFor({state:'visible'});
  assert.equal(await page.locator('#lab').isVisible(),false);
  await page.unroute('**/catalogue.json*');
  await page.locator('#retry').click();
  await page.locator('#lab').waitFor({state:'visible'});
  await counts(page,[20,12,32,0]);
  const response=await page.goto(url+'missing');
  assert.equal(response.status(),404);
  assert.match(await page.title(),/Page not found/);
  await page.close();
}

async function main() {
  const executablePath=process.env.CHROMIUM_PATH;
  assert.ok(executablePath&&fs.existsSync(executablePath),'Existing browser required');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/echo-grain-observatory/';
  const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox']});
  try {
    for(const width of [1280,768,390,320]) {
      for(const motion of ['no-preference','reduce']) {
        await exercise(browser,url,width,motion);
        console.log('PASS',width,motion);
      }
    }
    await failureAnd404(browser,url);
    console.log('PASS malformed catalogue, retry and actual 404');
  } finally {
    await browser.close();
    server.close();
  }
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
