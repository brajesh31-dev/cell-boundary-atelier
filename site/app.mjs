import{SETS,DEFAULT,normalize,layout,createHistory}from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search).get("study");
const history=createHistory({...DEFAULT,set:Object.hasOwn(SETS,query)?query:DEFAULT.set});
const set=$("set"),site=$("site"),dx=$("dx"),dy=$("dy"),ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  return e;
}
function point(p){return [30+34*p[0],30+34*p[1]];}
function options(id,index){
  site.replaceChildren();
  SETS[id].forEach((_,i)=>{
    const o=document.createElement("option");o.value=String(i);
    o.textContent="Site "+(i+1);site.append(o);
  });
  site.value=String(Math.min(index,SETS[id].length-1));
}
function draft(){return normalize({set:set.value,site:site.value,dx:dx.value,dy:dy.value});}
function reportDraft(){
  const d=draft(),c=history.current;
  $("draft-x").textContent=String(d.dx);$("draft-y").textContent=String(d.dy);
  $("draft-status").textContent=Object.keys(d).every(k=>d[k]===c[k])?
    "Applied settings":"Draft differs from applied settings";
}
function paint(){
  const m=layout(history.current),cells=$("cells"),dots=$("sites"),table=$("values");
  cells.replaceChildren();dots.replaceChildren();table.replaceChildren();
  for(const c of m.cells){
    const points=c.polygon.map(point).map(p=>p.join(",")).join(" ");
    const selected=c.site===m.state.site;
    cells.append(node("polygon",{points,"data-site":c.site,
      "data-area":c.area,class:selected?"chosen":""}));
    const [cx,cy]=point(m.sites[c.site]);
    dots.append(node("circle",{cx,cy,r:selected?6:4,"data-site":c.site}));
    const label=node("text",{x:cx+9,y:cy-9});label.textContent=String(c.site+1);
    dots.append(label);
    const tr=document.createElement("tr");
    for(const v of [c.site+1,m.sites[c.site].join(", "),c.area.toFixed(4)]){
      const td=document.createElement("td");td.textContent=String(v);tr.append(td);
    }
    table.append(tr);
  }
  $("applied").textContent=m.state.set+" / site "+(m.state.site+1)+
    " / "+m.state.dx+", "+m.state.dy;
  $("count").textContent=String(m.cells.length);
  $("area").textContent=m.total.toFixed(4);
  $("selected-area").textContent=m.cells[m.state.site].area.toFixed(4);
  $("undo").disabled=!history.canUndo;
}
function sync(){
  const s=history.current;set.value=s.set;options(s.set,s.site);
  dx.value=String(s.dx);dy.value=String(s.dy);reportDraft();paint();
}
set.addEventListener("change",()=>{options(set.value,Number(site.value));reportDraft();});
site.addEventListener("change",reportDraft);
dx.addEventListener("input",reportDraft);dy.addEventListener("input",reportDraft);
$("apply").addEventListener("click",()=>{history.apply(draft());sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();sync();});
sync();
