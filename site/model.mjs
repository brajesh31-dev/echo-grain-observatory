export const SIZE=8;
export const CLASSES=['rise','fall','quiet','undefined'];
export const MODES={
  difference:{name:'Difference B − A',thresholds:[1,2,3,4,5],defaultThreshold:2},
  ratio:{name:'Ratio B / A',thresholds:[1,2,3,4],defaultThreshold:2}
};
const RATIO_SCALE=2520;

function validSample(n) {
  return Number.isInteger(n)&&n>=0&&n<=9;
}

export function validateTile(tile) {
  if (!tile||typeof tile.id!=='string'||typeof tile.name!=='string'||
      typeof tile.description!=='string'||tile.name.length>80||tile.description.length>160) {
    throw new Error('Invalid synthetic tile.');
  }
  for (const key of ['a','b']) {
    const matrix=tile[key];
    if (!Array.isArray(matrix)||matrix.length!==SIZE||
        matrix.some(r=>!Array.isArray(r)||r.length!==SIZE||!r.every(validSample))) {
      throw new Error('Expected 8 × 8 integers from 0 to 9.');
    }
  }
  return tile;
}

export function validateCatalogue(data) {
  if (!data||!Array.isArray(data.tiles)||data.tiles.length!==3) {
    throw new Error('Invalid synthetic plate catalogue.');
  }
  const ids=new Set();
  for (const tile of data.tiles) {
    validateTile(tile);
    if (ids.has(tile.id)) throw new Error('Duplicate synthetic tile.');
    ids.add(tile.id);
  }
  return data.tiles;
}

function thresholdValid(mode,threshold) {
  if (!Object.hasOwn(MODES,mode)||!MODES[mode].thresholds.includes(threshold)) {
    throw new Error('Unknown mode or threshold.');
  }
}

function gcd(a,b) {
  a=Math.abs(a);
  b=Math.abs(b);
  while(b) [a,b]=[b,a%b];
  return a||1;
}

export function fraction(n,d) {
  if (!Number.isInteger(n)||!Number.isInteger(d)||d<=0) {
    throw new Error('Invalid exact fraction.');
  }
  const g=gcd(n,d);
  return {n:n/g,d:d/g};
}

export function classify(a,b,mode,threshold) {
  if (!validSample(a)||!validSample(b)) throw new Error('Sample must be 0–9 integer.');
  thresholdValid(mode,threshold);
  const delta=b-a;
  const ratio=a===0?null:fraction(b,a);
  if (mode==='ratio'&&a===0) {
    return {
      a,b,delta,ratio,value:null,classification:'undefined',
      scaled:null,reason:'A is zero; ratio unavailable.'
    };
  }
  const n=mode==='difference'?delta:4*delta;
  const limit=mode==='difference'?threshold:threshold*a;
  const classification=n>=limit?'rise':n<=-limit?'fall':'quiet';
  const reason=classification==='rise'?'At or above upper boundary.':
    classification==='fall'?'At or below lower boundary.':'Strictly between boundaries.';
  return {
    a,b,delta,ratio,value:mode==='difference'?delta:b/a,
    classification,scaled:mode==='difference'?delta:b*RATIO_SCALE/a,reason
  };
}

export function analyze(tile,{mode='difference',threshold=2,swapped=false}={}) {
  validateTile(tile);
  thresholdValid(mode,threshold);
  if (typeof swapped!=='boolean') throw new Error('Invalid channel order.');
  const left=swapped?tile.b:tile.a;
  const right=swapped?tile.a:tile.b;
  const counts=Object.fromEntries(CLASSES.map(c=>[c,0]));
  let sumScaled=0,valid=0;
  const cells=[];
  for (let row=0;row<SIZE;row++) {
    for (let col=0;col<SIZE;col++) {
      const cell=classify(left[row][col],right[row][col],mode,threshold);
      counts[cell.classification]++;
      if (cell.scaled!==null) {
        sumScaled+=cell.scaled;
        valid++;
      }
      cells.push({index:row*SIZE+col,row,col,...cell});
    }
  }
  const scale=mode==='difference'?1:RATIO_SCALE;
  const mean=valid?fraction(sumScaled,scale*valid):null;
  return {mode,threshold,swapped,cells,counts,valid,sumScaled,scale,mean};
}

export function nextCell(index,key,control=false) {
  if (!Number.isInteger(index)||index<0||index>=SIZE*SIZE) throw new Error('Invalid cell.');
  const row=Math.floor(index/SIZE),col=index%SIZE;
  if (key==='ArrowLeft') return row*SIZE+Math.max(0,col-1);
  if (key==='ArrowRight') return row*SIZE+Math.min(SIZE-1,col+1);
  if (key==='ArrowUp') return Math.max(0,row-1)*SIZE+col;
  if (key==='ArrowDown') return Math.min(SIZE-1,row+1)*SIZE+col;
  if (key==='Home') return control?0:row*SIZE;
  if (key==='End') return control?SIZE*SIZE-1:row*SIZE+SIZE-1;
  return index;
}
