import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {
  SIZE,CLASSES,MODES,validateCatalogue,validateTile,classify,analyze,fraction,nextCell
} from '../site/model.mjs';

const raw=JSON.parse(fs.readFileSync(new URL('../site/catalogue.json',import.meta.url)));
const tiles=validateCatalogue(raw);
const clamp=n=>Math.max(0,Math.min(9,n));

function oracle(a,b,mode,t) {
  if (mode==='difference') {
    const d=b-a;
    return {classification:d>=t?'rise':d<=-t?'fall':'quiet',value:d};
  }
  if (a===0) return {classification:'undefined',value:null};
  // Independent bound syntax: 4B versus (4 ± threshold) A.
  const classification=4*b>=(4+t)*a?'rise':4*b<=(4-t)*a?'fall':'quiet';
  return {classification,value:b/a};
}

function rationalSum(values) {
  let n=0n,d=1n;
  for (const [a,b] of values) {
    n=n*BigInt(b)+BigInt(a)*d;
    d*=BigInt(b);
  }
  const gcd=(a,b)=>{
    a=a<0n?-a:a;
    while(b) [a,b]=[b,a%b];
    return a||1n;
  };
  d*=BigInt(values.length);
  const g=gcd(n,d);
  return {n:Number(n/g),d:Number(d/g)};
}

test('three original synthetic arrays independently reproduced, exact shape and range',()=>{
  assert.equal(SIZE,8);
  assert.deepEqual(tiles.map(t=>t.id),['woven','quiet','zeros']);
  for (let r=0;r<8;r++) for (let c=0;c<8;c++) {
    const a=(r*3+c*2+1)%10;
    assert.deepEqual([tiles[0].a[r][c],tiles[0].b[r][c]],
      [a,clamp(a+[-3,-2,-1,0,1,2,3,4][(c-r+8)%8])]);
    const q=(r+c)%6+2;
    assert.deepEqual([tiles[1].a[r][c],tiles[1].b[r][c]],
      [q,clamp(q+(r+c)%3-1)]);
    const za=c<2||(r+c)%5===0?0:1+(r*2+c)%9;
    const zb=r<2||(r+c)%4===0?0:1+(r+c*2)%9;
    assert.deepEqual([tiles[2].a[r][c],tiles[2].b[r][c]],[za,zb]);
  }
});

test('all 900 possible sample pairs/mode/threshold classes with exact boundary oracle',()=>{
  let checks=0;
  for(let a=0;a<=9;a++) for(let b=0;b<=9;b++) {
    for(const [mode,settings] of Object.entries(MODES)) for(const threshold of settings.thresholds) {
      const result=classify(a,b,mode,threshold);
      const expected=oracle(a,b,mode,threshold);
      assert.equal(result.classification,expected.classification);
      assert.equal(result.value,expected.value);
      assert.equal(result.delta,b-a);
      if(a===0) assert.equal(result.ratio,null);
      else assert.equal(result.ratio.n*a,result.ratio.d*b);
      checks++;
    }
  }
  assert.equal(checks,900);
});

test('all 54 tile/channel/mode/threshold aggregates, 3,456 cells and independent exact mean',()=>{
  let cases=0,cells=0;
  for(const tile of tiles) for(const swapped of [false,true]) {
    for(const [mode,settings] of Object.entries(MODES)) for(const threshold of settings.thresholds) {
      const result=analyze(tile,{mode,threshold,swapped});
      const counts={rise:0,fall:0,quiet:0,undefined:0},values=[];
      for(let r=0;r<8;r++) for(let c=0;c<8;c++) {
        const a=tile[swapped?'b':'a'][r][c],b=tile[swapped?'a':'b'][r][c];
        const expected=oracle(a,b,mode,threshold);
        counts[expected.classification]++;
        const cell=result.cells[r*8+c];
        assert.deepEqual([cell.a,cell.b,cell.value,cell.classification],
          [a,b,expected.value,expected.classification]);
        if(expected.value!==null) values.push(mode==='difference'?[b-a,1]:[b,a]);
        cells++;
      }
      assert.deepEqual(result.counts,counts);
      assert.equal(result.valid,values.length);
      assert.deepEqual(result.mean,values.length?rationalSum(values):null);
      assert.equal(Object.values(counts).reduce((a,b)=>a+b,0),64);
      cases++;
    }
  }
  assert.equal(cases,54);
  assert.equal(cells,3456);
});

test('known default, ratio and swapped receipts and exact selected values',()=>{
  const d=analyze(tiles[0]);
  assert.deepEqual(d.counts,{rise:20,fall:12,quiet:32,undefined:0});
  assert.deepEqual(d.mean,{n:3,d:8});
  assert.deepEqual([d.cells[0].a,d.cells[0].b,d.cells[0].delta,d.cells[0].classification],
    [1,0,-1,'quiet']);
  const r=analyze(tiles[0],{mode:'ratio',threshold:2});
  assert.deepEqual(r.counts,{rise:11,fall:13,quiet:34,undefined:6});
  assert.equal(r.valid,58);
  assert.equal(r.cells[0].value,0);
  assert.equal(r.cells[0].classification,'fall');
  const s=analyze(tiles[0],{mode:'ratio',threshold:2,swapped:true});
  assert.deepEqual(s.counts,{rise:8,fall:13,quiet:35,undefined:8});
  assert.equal(s.cells[0].value,null);
  assert.equal(s.cells[0].classification,'undefined');
});

test('zero denominator for 0/0 and positive B, all unavailable mean, inclusive boundaries',()=>{
  for(const b of [0,1,9]) {
    assert.equal(classify(0,b,'ratio',2).value,null);
    assert.equal(classify(0,b,'ratio',2).classification,'undefined');
    assert.equal(classify(0,b,'difference',2).value,b);
  }
  const zeros=Array.from({length:8},()=>Array(8).fill(0));
  const blank={id:'all-zero',name:'All zero toy',description:'Synthetic',a:zeros,b:zeros};
  const r=analyze(blank,{mode:'ratio',threshold:2});
  assert.equal(r.valid,0);
  assert.equal(r.mean,null);
  assert.equal(r.counts.undefined,64);
  assert.equal(classify(4,6,'ratio',2).classification,'rise');
  assert.equal(classify(4,2,'ratio',2).classification,'fall');
  assert.equal(classify(4,3,'ratio',2).classification,'quiet');
  assert.equal(classify(2,4,'difference',2).classification,'rise');
  assert.equal(classify(4,2,'difference',2).classification,'fall');
});

test('keyboard coordinates bounded all 64 cells, arrows and row/global endpoints',()=>{
  let checks=0;
  for(let i=0;i<64;i++) {
    const r=Math.floor(i/8),c=i%8;
    const options={
      ArrowLeft:c===0?i:i-1,ArrowRight:c===7?i:i+1,
      ArrowUp:r===0?i:i-8,ArrowDown:r===7?i:i+8,Home:i-c,End:i+7-c
    };
    for(const [key,want] of Object.entries(options)) {
      assert.equal(nextCell(i,key),want);
      checks++;
    }
    assert.equal(nextCell(i,'Home',true),0);
    assert.equal(nextCell(i,'End',true),63);
  }
  assert.equal(checks,384);
  assert.throws(()=>nextCell(64,'Home'));
});

test('range, malformed catalogue, invalid mode/threshold and exact fraction rejection',()=>{
  assert.throws(()=>validateCatalogue({tiles:[]}));
  assert.throws(()=>validateTile({...tiles[0],a:[[0]]}));
  const bad=structuredClone(tiles[0]);
  bad.a[0][0]=10;
  assert.throws(()=>validateTile(bad));
  assert.throws(()=>classify('1',2,'difference',2));
  assert.throws(()=>classify(1,2,'ratio',5));
  assert.throws(()=>classify(1,2,'constructor',1));
  assert.throws(()=>analyze(tiles[0],{swapped:'yes'}));
  assert.throws(()=>fraction(1,0));
  assert.deepEqual(fraction(-12,18),{n:-2,d:3});
});

test('exact canonical, CSP and content-hash references',()=>{
  const read=p=>fs.readFileSync(new URL('../site/'+p,import.meta.url));
  const html=read('index.html').toString(),app=read('app.mjs').toString();
  const hash=p=>crypto.createHash('sha256').update(read(p)).digest('hex').slice(0,12);
  const links=[...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
  assert.equal(links.length,1);
  assert.equal(links[0][1],'https://brajesh31-dev.github.io/echo-grain-observatory/');
  assert.match(html,/default-src 'none'/);
  for(const p of ['style.css','grain.svg','app.mjs']) assert.ok(html.includes('./'+p+'?v='+hash(p)));
  for(const p of ['model.mjs','catalogue.json']) assert.ok(app.includes('./'+p+'?v='+hash(p)));
  assert.deepEqual(CLASSES,['rise','fall','quiet','undefined']);
});
