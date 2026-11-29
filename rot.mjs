// Facelet geometry: index = face*9 + r*3 + c, faces U R F D L B; coords x right, y up, z toward F.
function geom(i){
  const f=(i/9)|0, r=((i%9)/3)|0, c=i%3;
  switch(f){
    case 0: return {pos:[c-1,1,r-1], nrm:[0,1,0]};
    case 1: return {pos:[1,1-r,1-c], nrm:[1,0,0]};
    case 2: return {pos:[c-1,1-r,1], nrm:[0,0,1]};
    case 3: return {pos:[c-1,-1,1-r], nrm:[0,-1,0]};
    case 4: return {pos:[-1,1-r,c-1], nrm:[-1,0,0]};
    case 5: return {pos:[1-c,1-r,-1], nrm:[0,0,-1]};
  }
}
const key=(p,n)=>p.join(',')+'|'+n.join(',');
const lut=new Map();
for(let i=0;i<54;i++){const g=geom(i); lut.set(key(g.pos,g.nrm), i);}
const rotX=(v)=>[v[0],-v[2],v[1]];
const rotY=(v)=>[v[2],v[1],-v[0]];
const rotZ=(v)=>[-v[1],v[0],v[2]];
function permOf(fn){
  const p=new Array(54);
  for(let i=0;i<54;i++){const g=geom(i); const j=lut.get(key(fn(g.pos),fn(g.nrm))); if(j===undefined) throw new Error('no facelet'); p[j]=i;}
  return p;
}
function compose(a,b){ const r=new Array(54); for(let i=0;i<54;i++) r[i]=b[a[i]]; return r; }
function invPerm(p){const inv=new Array(54); for(let n=0;n<54;n++) inv[p[n]]=n; return inv;}
const gens=[permOf(rotX),permOf(rotY),permOf(rotZ)];
const seen=new Map(); const rots=[];
const q=[Array.from({length:54},(_,i)=>i)];
seen.set(q[0].join(','),true); rots.push(q[0]);
while(q.length){ const cur=q.shift(); for(const g of gens){ const n=compose(g,cur); const k=n.join(','); if(!seen.has(k)){seen.set(k,true); rots.push(n); q.push(n);} } }
export const ROTS = rots.map(p=>{
  const inv=invPerm(p);
  // letterMap[origFace] = new face of that face's centre: centre old index f*9+4 moves to new index inv[f*9+4]
  const letterMap=[0,1,2,3,4,5].map(f=> (inv[f*9+4]/9)|0 );
  const letterMapInv=[0,1,2,3,4,5].map(f=> letterMap.indexOf(f));
  return {perm:p, inv, letterMap, letterMapInv};
});
const FACES='URFDLB';
export function rotateFacelets(s, rot){
  let out='';
  for(let n=0;n<54;n++){ const old=rot.perm[n]; const letter=s[old]; out+=FACES[rot.letterMap[FACES.indexOf(letter)]]; }
  return out;
}
export function mapMovesBack(moves, rot){ return moves.map(m=> rot.letterMapInv[(m/3)|0]*3 + (m%3)); }
export function mapMovesFwd(moves, rot){ return moves.map(m=> rot.letterMap[(m/3)|0]*3 + (m%3)); }
