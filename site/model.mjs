const freeze=a=>Object.freeze(a.map(p=>Object.freeze(p)));
export const SETS=Object.freeze({
  triangle:freeze([[2,2],[8,2],[5,8]]),
  quartet:freeze([[2,2],[8,2],[2,8],[8,8]]),
  cross:freeze([[5,2],[2,5],[8,5],[5,8],[5,5]]),
  stagger:freeze([[2,2],[5,2],[8,2],[2,8],[5,8],[8,8]])
});
export const DEFAULT=Object.freeze({set:"quartet",site:0,dx:0,dy:0});
const EPS=1e-9;
function bounded(v,min,max,fallback=0){
  const n=Number(v);
  return Number.isFinite(n)?Math.max(min,Math.min(max,Math.round(n))):fallback;
}
export function normalize(s){
  const set=Object.hasOwn(SETS,s.set)?s.set:DEFAULT.set;
  return {set,site:bounded(s.site,0,SETS[set].length-1),
    dx:bounded(s.dx,-1,1),dy:bounded(s.dy,-1,1)};
}
function clip(poly,A,B,C){
  const out=[];
  const distance=p=>A*p[0]+B*p[1]-C;
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length],a=distance(p),b=distance(q);
    const pin=a<=EPS,qin=b<=EPS;
    if(pin)out.push(p);
    if(pin!==qin){
      const t=a/(a-b);
      out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
    }
  }
  const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const clean=out.filter((p,i)=>!i||d(p,out[i-1])>EPS);
  if(clean.length>1&&d(clean[0],clean.at(-1))<=EPS)clean.pop();
  return clean;
}
export function area(poly){
  return Math.abs(poly.reduce((s,p,i)=>{
    const q=poly[(i+1)%poly.length];return s+p[0]*q[1]-p[1]*q[0];
  },0))/2;
}
export function layout(state){
  const s=normalize(state);
  const sites=SETS[s.set].map(([x,y],i)=>i===s.site?[x+s.dx,y+s.dy]:[x,y]);
  const cells=sites.map(([x,y],i)=>{
    let polygon=[[0,0],[10,0],[10,10],[0,10]];
    for(const [j,[u,v]] of sites.entries()){
      if(j===i)continue;
      polygon=clip(polygon,2*(u-x),2*(v-y),u*u+v*v-x*x-y*y);
    }
    return {site:i,polygon,area:area(polygon)};
  });
  return {state:s,sites,cells,total:cells.reduce((a,c)=>a+c.area,0)};
}
export function createHistory(initial=DEFAULT){
  let current=normalize(initial),past=[];
  return{
    get current(){return {...current};},
    get canUndo(){return past.length>0;},
    apply(next){
      next=normalize(next);
      if(Object.keys(next).every(k=>next[k]===current[k]))return false;
      past=[...past,current].slice(-30);current=next;return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){past=[];current=normalize(DEFAULT);}
  };
}
