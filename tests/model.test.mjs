import assert from "node:assert/strict";
import{test}from "node:test";
import{SETS,DEFAULT,layout,normalize,createHistory}from "../site/model.mjs";
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+" differs from "+b);
const dist=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
// Independent oracle enumerates intersections of all boundary line pairs.
function cell(sites,i){
  const [x,y]=sites[i],lines=[[1,0,10],[-1,0,0],[0,1,10],[0,-1,0]];
  sites.forEach(([u,v],j)=>{
    if(j!==i)lines.push([u-x,v-y,(u*u+v*v-x*x-y*y)/2]);
  });
  const points=[];
  for(let j=0;j<lines.length;j++)for(let k=j+1;k<lines.length;k++){
    const [a,b,c]=lines[j],[d,e,f]=lines[k],D=a*e-b*d;
    if(Math.abs(D)<1e-10)continue;
    const p=[(c*e-b*f)/D,(a*f-c*d)/D];
    if(lines.every(([A,B,C])=>A*p[0]+B*p[1]<=C+1e-8)&&
      points.every(q=>dist(p,q)>1e-14))points.push(p);
  }
  points.sort((a,b)=>Math.atan2(a[1]-y,a[0]-x)-Math.atan2(b[1]-y,b[0]-x));
  // Sum absolute areas of triangles formed with the interior site, not shoelace.
  const area=points.reduce((a,p,j)=>{
    const q=points[(j+1)%points.length];
    return a+Math.abs((p[0]-x)*(q[1]-y)-(p[1]-y)*(q[0]-x))/2;
  },0);
  return {points,area};
}
test("all curated moves exact partition and independent line-intersection oracle",()=>{
  for(const [set,sites] of Object.entries(SETS))for(let site=0;site<sites.length;site++){
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      const m=layout({set,site,dx,dy});near(m.total,100);
      assert.equal(m.cells.length,sites.length);
      m.cells.forEach(c=>{
        const exp=cell(m.sites,c.site);near(c.area,exp.area);assert.ok(c.area>0);
        assert.equal(c.polygon.length,exp.points.length);
        for(const p of c.polygon){
          assert.ok(exp.points.some(q=>dist(p,q)<1e-14));
          assert.ok(m.sites.every(q=>dist(p,m.sites[c.site])<=dist(p,q)+1e-8));
          assert.ok(p.every(v=>v>=-1e-8&&v<=10+1e-8));
        }
      });
    }
  }
});
test("bounded normalization and history",()=>{
  assert.deepEqual(normalize({set:"bad",site:50,dx:2,dy:-4}),
    {set:"quartet",site:3,dx:1,dy:-1});
  const h=createHistory();assert.deepEqual(h.current,DEFAULT);
  assert.equal(h.apply(DEFAULT),false);
  assert.equal(h.apply({set:"triangle",site:2,dx:1,dy:-1}),true);
  assert.equal(h.undo(),true);assert.deepEqual(h.current,DEFAULT);
  h.apply({set:"cross",site:1,dx:0,dy:1});h.reset();assert.equal(h.canUndo,false);
});
