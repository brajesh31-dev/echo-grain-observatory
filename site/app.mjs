import {
  SIZE,CLASSES,MODES,validateCatalogue,analyze,nextCell
} from './model.mjs?v=e2c82bc91092';

const $=id=>document.getElementById(id);
const LABELS={rise:'At or above',fall:'At or below',quiet:'Between',undefined:'Unavailable'};
const SYMBOLS={rise:'+',fall:'−',quiet:'·',undefined:'×'};
let tiles=[],result,selected=0,swapped=false;

function node(tag,text,className) {
  const el=document.createElement(tag);
  if (text!==undefined) el.textContent=text;
  if (className) el.className=className;
  return el;
}

function option(parent,value,text) {
  const o=node('option',text);
  o.value=value;
  parent.append(o);
}

function cellName(cell) {
  return 'Row '+String(cell.row+1).padStart(2,'0')+
    ' · Column '+String(cell.col+1).padStart(2,'0');
}

function tile() {
  return tiles.find(t=>t.id===$('tile').value);
}

function exact(f) {
  return f===null?'Unavailable':f.d===1?String(f.n):f.n+' / '+f.d;
}

function display(cell) {
  if (cell.value===null) return 'N/A';
  if (result.mode==='ratio') return cell.value.toFixed(2);
  return cell.value>0?'+'+cell.value:String(cell.value);
}

function thresholds() {
  const mode=$('mode').value;
  $('threshold').replaceChildren();
  for (const t of MODES[mode].thresholds) {
    option($('threshold'),String(t),mode==='difference'?'± '+t:
      '1 ± '+(t/4).toFixed(2));
  }
  $('threshold').value=String(MODES[mode].defaultThreshold);
}

function renderRaw() {
  for (const [id,key] of [['raw-a','a'],['raw-b','b']]) {
    const holder=$(id);
    holder.replaceChildren();
    for (const c of result.cells) {
      const el=node('span',String(c[key]),'raw-cell level-'+c[key]+
        (c.index===selected?' selected':''));
      el.dataset.raw=key+'|'+c.index;
      holder.append(el);
    }
  }
  $('a-origin').textContent=swapped?'Original B values':'Original A values';
  $('b-origin').textContent=swapped?'Original A values':'Original B values';
}

function focusCell() {
  [...document.querySelectorAll('[data-cell]')].find(
    el=>el.dataset.cell===String(selected))?.focus();
}

function selectCell(index) {
  selected=index;
  renderRaw();
  renderMatrix();
  renderDetail();
  focusCell();
}

function renderMatrix() {
  const holder=$('matrix');
  holder.replaceChildren();
  for (const cell of result.cells) {
    const b=node('button',undefined,'cell '+cell.classification);
    b.type='button';
    b.dataset.cell=String(cell.index);
    b.dataset.class=cell.classification;
    b.dataset.a=String(cell.a);
    b.dataset.b=String(cell.b);
    b.tabIndex=cell.index===selected?0:-1;
    b.setAttribute('aria-pressed',String(cell.index===selected));
    b.setAttribute('aria-label',cellName(cell)+', A '+cell.a+', B '+cell.b+
      ', '+display(cell)+', '+LABELS[cell.classification]);
    b.append(node('span',SYMBOLS[cell.classification],'symbol'),node('span',display(cell),'value'));
    b.addEventListener('click',()=>selectCell(cell.index));
    b.addEventListener('keydown',event=>{
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
      event.preventDefault();
      selectCell(nextCell(cell.index,event.key,event.ctrlKey));
    });
    holder.append(b);
  }
}

function renderDetail() {
  const c=result.cells[selected];
  $('cell-title').textContent=cellName(c);
  const holder=$('cell-detail');
  holder.replaceChildren();
  const rows=[
    ['a','Input A',String(c.a)],['b','Input B',String(c.b)],
    ['difference','Exact B − A',String(c.delta)],
    ['ratio','Exact B / A',exact(c.ratio)],
    ['value','Active mode value',display(c)],
    ['classification','Class',LABELS[c.classification]],['reason','Reason',c.reason]
  ];
  for (const [id,name,value] of rows) {
    const dd=node('dd',value);
    dd.id='cell-'+id;
    holder.append(node('dt',name),dd);
  }
  $('cell-live').textContent=cellName(c)+': '+LABELS[c.classification]+
    ', active value '+display(c)+'.';
}

function renderAggregate() {
  $('counts').replaceChildren();
  for (const id of CLASSES) {
    const block=node('div',undefined,'count');
    const n=node('strong',String(result.counts[id]));
    n.id='count-'+id;
    block.append(n,node('span',LABELS[id]));
    $('counts').append(block);
  }
  $('mean').textContent=result.mean===null?'Mean unavailable':
    'Valid-only arithmetic mean: '+(result.mean.n/result.mean.d).toFixed(3);
  $('mean-exact').textContent=result.mean===null?'No valid cells; no mean is defined.':
    'Exact mean '+exact(result.mean)+' · '+result.valid+' valid of '+(SIZE*SIZE)+' cells';
  $('aggregate-live').textContent=result.counts.rise+' above, '+result.counts.fall+
    ' below, '+result.counts.quiet+' between, '+result.counts.undefined+
    ' unavailable; '+result.valid+' valid.';
}

function render() {
  $('error').hidden=true;
  try {
    result=analyze(tile(),{mode:$('mode').value,threshold:Number($('threshold').value),swapped});
    $('swap').setAttribute('aria-pressed',String(swapped));
    $('tile-description').textContent=tile().description;
    const t=result.threshold;
    $('boundary').textContent=result.mode==='difference'?
      'Above: Δ ≥ '+t+' · Below: Δ ≤ −'+t+' · Between: strict interior.':
      'Above: B/A ≥ '+(1+t/4).toFixed(2)+' · Below: B/A ≤ '+(1-t/4).toFixed(2)+
      ' · A=0: unavailable (including 0/0).';
    renderRaw();
    renderMatrix();
    renderDetail();
    renderAggregate();
  } catch(error) {
    $('error').textContent=error.message;
    $('error').hidden=false;
  }
}

function reset() {
  $('mode').value='difference';
  swapped=false;
  selected=0;
  thresholds();
  render();
}

async function load() {
  $('loading').hidden=false;
  $('load-error').hidden=true;
  $('lab').hidden=true;
  try {
    const response=await fetch('./catalogue.json?v=b592a5573d08');
    if(!response.ok) throw new Error('Catalogue HTTP error.');
    tiles=validateCatalogue(await response.json());
    $('tile').replaceChildren();
    for (const t of tiles) option($('tile'),t.id,t.name);
    reset();
    $('lab').hidden=false;
  } catch {
    $('load-error').hidden=false;
  } finally {
    $('loading').hidden=true;
  }
}

$('retry').addEventListener('click',load);
$('tile').addEventListener('change',reset);
$('reset').addEventListener('click',reset);
$('mode').addEventListener('change',()=>{thresholds();render();});
$('threshold').addEventListener('change',render);
$('swap').addEventListener('click',()=>{swapped=!swapped;render();});
load();
