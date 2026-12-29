const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/cell-boundary-atelier/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const geometry=async(expected,first,site)=>{
    const polygons=await l("cells").locator("polygon").evaluateAll(es=>es.map(e=>{
      const pts=Array.from({length:e.points.numberOfItems},(_,i)=>{
        const p=e.points.getItem(i);return [p.x,p.y];
      });
      const area=Math.abs(pts.reduce((s,p,i)=>{
        const q=pts[(i+1)%pts.length];return s+p[0]*q[1]-p[1]*q[0];
      },0))/2/(34*34);
      return {pts,area,fill:getComputedStyle(e).fill,stroke:getComputedStyle(e).stroke};
    }));
    assert.equal(polygons.length,expected.length);
    for(let i=0;i<expected.length;i++){
      assert.ok(Math.abs(polygons[i].area-expected[i])<1e-4);
      assert.notEqual(polygons[i].fill,"none");assert.notEqual(polygons[i].stroke,"none");
    }
    assert.equal(polygons[0].pts.length,first.length);
    first.forEach((p,i)=>p.forEach((v,j)=>assert.ok(
      Math.abs(polygons[0].pts[i][j]-v)<1e-4)));
    const dot=await l("sites").locator('circle[data-site="0"]').evaluate(
      e=>[Number(e.getAttribute("cx")),Number(e.getAttribute("cy"))]);
    assert.deepEqual(dot,site);
    assert.ok(Math.abs(polygons.reduce((s,p)=>s+p.area,0)-100)<1e-4);
  };
  await text("applied","quartet / site 1 / 0, 0");await text("count",4);
  await text("area","100.0000");await text("selected-area","25.0000");
  await geometry([25,25,25,25],[[30,30],[200,30],[200,200],[30,200]],[98,98]);
  await l("dx").focus();await page.keyboard.press("End");
  await text("draft-x",1);await text("selected-area","25.0000");
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("applied","quartet / site 1 / 1, 0");
  await text("selected-area","27.6042");
  await geometry([27.6041666667,22.5,25,24.8958333333],
    [[30,30],[217,30],[217,200],[200,214.1666667],[30,185.8333333]],[132,98]);
  await l("undo").click();await text("selected-area","25.0000");
  await l("dx").focus();await page.keyboard.press("End");
  await l("dy").focus();await page.keyboard.press("Home");await l("apply").click();
  await text("applied","quartet / site 1 / 1, -1");await text("selected-area","24.0286");
  await text("area","100.0000");await l("reset").click();
  await text("applied","quartet / site 1 / 0, 0");assert.equal(await l("undo").isDisabled(),true);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=stagger"]').click();
  await text("applied","stagger / site 1 / 0, 0");await text("count",6);
  await text("selected-area","17.5000");
  await geometry([17.5,15,17.5,17.5,15,17.5],
    [[30,30],[149,30],[149,200],[30,200]],[98,98]);
  assert.equal(await l("values").locator("tr").count(),6);
  await l("site").selectOption("5");await l("dx").focus();
  await page.keyboard.press("End");await l("apply").click();
  await text("applied","stagger / site 6 / 1, 0");await text("area","100.0000");
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted boundary journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
