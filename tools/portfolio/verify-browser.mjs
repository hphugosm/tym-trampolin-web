// npm test in tools/portfolio. All pages come from the packaged static files.
// No live subscriber, telemetry, admin, game or third-party requests.
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {readFile, writeFile} from "node:fs/promises";
import {createRequire} from "node:module";
import {join, resolve, sep} from "node:path";
import {fileURLToPath} from "node:url";
import {once} from "node:events";
import {chromium, webkit, firefox} from "playwright";

const root=fileURLToPath(new URL("../../",import.meta.url));
const dist=join(root,"production-dist");
const app=join(root,"tym-trampolin-astro");
const readJSON=async file=>JSON.parse(await readFile(file,"utf8"));
const paths=await readJSON(join(app,"src/i18n/paths.json"));
const oldFiles=await readJSON(join(app,"src/i18n/legacy-files.json"));
const redirects=await readJSON(join(root,"tym-trampolin-editorial/migration/legacy-routes.json"));
const slugs=await readJSON(join(app,"src/i18n/blog-slugs.json"));
const energy=await readJSON(join(app,"src/data/energy.json"));
const population=await readJSON(join(app,"src/data/solar-population.json"));
const sitemap=await readFile(join(dist,"sitemap-0.xml"),"utf8");
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
const catalogueFor=l=>[
  ...urls.filter(u=>u!==paths.projects[l] && u.startsWith(paths.projects[l])),
  paths.olympiad[l]+"#island",
].sort();
const axe=createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const engine=process.env.ENGINE||"chromium";
assert(["chromium","webkit","firefox"].includes(engine),"Invalid browser engine");
const server=spawn(process.execPath,[join(root,"tools/serve-preview.mjs")],{
  env:{...process.env,PORT:"0",AUDIT_HEADERS:"0"},stdio:["ignore","pipe","inherit"],
});
const ready=await Promise.race([
  once(server.stdout,"data").then(([data])=>String(data)),
  once(server,"exit").then(()=>{throw Error("Could not start local preview")}),
]);
const base=ready.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
assert(base,"Only loopback builds may be tested");
const output={engine,pages:urls.length,groups:[],blocked:[],errors:[],mocks:[],axe:[]};
let browser;
const visible=(p,selector)=>p.locator(selector).waitFor({state:"visible"});
const focusIs=(p,selector)=>p.waitForFunction(sel=>document.activeElement?.matches(sel),selector);
const pathname=p=>new URL(p.url()).pathname;
const viewport=width=>({width,height:width===320?640:width===390?844:width===820?1180:960});
const goto=async(p,path,status=200)=>{
  assert(path.startsWith("/")&&!path.startsWith("//"));
  const r=await p.goto(base+path,{waitUntil:"load"});
  assert.equal(r.status(),status,path);
};
async function scan(p,label) {
  if(engine!=="chromium" || process.env.NO_AXE) return;
  // Run the local auditor in the automation context, leaving page CSP enabled.
  await p.evaluate(await readFile(axe, "utf8"));
  const result=await p.evaluate(async()=>{
    await document.fonts.ready;
    const run=await window.axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}});
    return {passes:run.passes.length,manual:run.incomplete.map(x=>x.id),
      violations:run.violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>n.target)])};
  });
  output.axe.push({label,...result});
  assert.deepEqual(result.violations,[],label);
}
function reportErrors(p){
  p.on("pageerror",error=>output.errors.push({url:pathname(p),message:error.message.slice(0,190)}));
  p.on("console",msg=>{
    if(msg.type()==="error" && /(content.security.policy|securitypolicyviolation)/i.test(msg.text()))
      output.errors.push({url:pathname(p),message:"Browser rejected a resource under the content security policy"});
  });
  p.setDefaultTimeout(5200);
  p.setDefaultNavigationTimeout(16000);
}
async function opened(width,extra={}){
  const c=await browser.newContext({viewport:viewport(width),locale:"en-GB",reducedMotion:"reduce",
    serviceWorkers:"block",acceptDownloads:true,...extra});
  // Stubs keep the machine's actual clipboard unchanged. Exercise success
  // and denial paths even on engines which lack Clipboard permissions.
  await c.addInitScript(()=>{
    Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{
      if(window.denyCopy)throw new DOMException("Not allowed","NotAllowedError");
      window.copiedForTest=text;
    }}});
  });
  await c.route("**/*",route=>{
    const r=route.request(), url=r.url();
    if((url.startsWith(base+"/")||url.startsWith("blob:"+base+"/"))&&["GET","HEAD"].includes(r.method()))
      return route.continue();
    output.blocked.push([r.method(),new URL(url).pathname]);
    return route.abort();
  });
  const p=await c.newPage();
  reportErrors(p);
  return p;
}
async function test(label,fn){
  if(process.env.ONLY&&!label.includes(process.env.ONLY))return;
  const before=output.errors.length, blocked=output.blocked.length;
  try {
    await fn();
    assert.deepEqual(output.errors.slice(before),[],"Unhandled page errors");
    assert.deepEqual(output.blocked.slice(blocked),[],"Unexpected network requests");
    output.groups.push({label,ok:true});
    console.log("PASS",label);
  } catch(e) {
    output.groups.push({label,ok:false,detail:e.stack?.slice(0,1000)});
    console.error("FAIL",label,e.stack?.slice(0,700));
    process.exitCode=1;
  } finally {
    for(const c of browser.contexts())await c.close();
  }
}

async function routes() {
  const p=await opened(1440);
  for(const path of urls){
    await goto(p,path);
    const locale=path.startsWith("/cs/")?"cs":"en";
    const other=locale==="cs"?"en":"cs";
    const next=p.locator('.lang-link[hreflang="'+other+'"]');
    if(!await next.count()) {
      assert.equal(await p.locator('link[hreflang="'+other+'"]').count(),0);
      continue;
    }
    const dest=await next.getAttribute("href");
    await next.click();
    await p.waitForURL(base+dest);
    assert.equal(await p.locator("html").getAttribute("lang"),other);
    assert.equal(await p.locator('.lang-link[hreflang="'+locale+'"]').getAttribute("href"),path);
    assert.equal(await p.locator("h1").count(),1);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,dest);
  }
  for(const [old,target] of Object.entries({...redirects,"/landing/":"/",...Object.fromEntries(
    Object.entries(oldFiles).map(([k,v])=>["/"+k,v])
  )})){
    await p.goto(base+old,{waitUntil:"commit"});
    await p.waitForURL(base+target,{waitUntil:"load"});
    assert.equal(p.url(),base+target);
  }
  for (const locale of ["en","cs"]){
    const missing=paths.home[locale]+"does-not-exist/";
    await p.setViewportSize(viewport(locale==="en"?1440:320));
    await goto(p,missing,404);
    assert.equal(p.url(),base+missing);
    assert.equal(await p.locator("html").getAttribute("lang"),locale);
    assert.equal(await p.locator("h1").innerText(),locale==="en"?"Page not found":"Stránka nenalezena");
    assert.match(await p.locator('meta[name=robots]').getAttribute("content"),/noindex/);
    assert.equal(await p.locator(".actions .text-link:visible").getAttribute("href"),paths.projects[locale]);
    assert.equal(await p.locator(".lang-link[aria-current]").getAttribute("hreflang"),locale);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&!window.__ttEvents?.length),true);
    await scan(p,locale+" missing page");
    await p.locator(".actions .button:visible").click();
    await p.waitForURL(base+paths.home[locale]);
  }
}

async function navigation(locale,width) {
  const p=await opened(width,{hasTouch:width<=820,isMobile:width<=820});
  await goto(p,paths.home[locale]);
  // On macOS WebKit, Option+Tab includes links when full keyboard access
  // is off. Test the browser's native traversal without overriding settings.
  let tabKey="Tab";
  await p.keyboard.press(tabKey);
  if(engine==="webkit"&&process.platform==="darwin"&&!await p.locator(".skip-link").evaluate(el=>el===document.activeElement)){
    tabKey="Alt+Tab";
    await goto(p,paths.home[locale]);
    await p.keyboard.press(tabKey);
  }
  await focusIs(p,".skip-link");
  await p.keyboard.press("Enter");
  await focusIs(p,"#main");
  await p.locator("header .wordmark").first().focus();
  if (width<=992) {
    for (const selector of ['.lang-link[hreflang="en"]','.lang-link[hreflang="cs"]',".menu-switch"]){
      await p.keyboard.press(tabKey); await focusIs(p,selector);
    }
    await p.keyboard.press("Enter");
    await visible(p,"#mobile-menu");
    await p.keyboard.press(tabKey);
    await focusIs(p,"[data-desktop-nav] a:first-child");
    await p.keyboard.press("Escape");
    await focusIs(p,".menu-switch");
    assert.equal(await p.locator("#mobile-menu").isVisible(),false);
    await p.locator(".menu-switch").tap();
    await p.locator("#hero h1").tap();
    assert.equal(await p.locator("#mobile-menu").isVisible(),false);
    await p.locator(".menu-switch").tap();
    await p.locator('[data-desktop-nav] a').last().tap();
    await p.waitForURL(base+paths.academics[locale]);
    await p.setViewportSize(viewport(1150));
    await visible(p,"#mobile-menu");
    assert.equal(await p.locator(".menu-switch").isVisible(),false);
    await p.setViewportSize(viewport(width));
    await visible(p,".menu-switch");
  } else {
    await p.keyboard.press(tabKey); await focusIs(p,"[data-desktop-nav] a:first-child");
    await p.keyboard.press("Enter");
    await p.waitForURL(base+paths.projects[locale]);
  }
  await goto(p,paths.home[locale]);
  const rank=p.locator(".rank").nth(1);
  assert(await rank.evaluate(x=>x.scrollHeight<1.6*parseFloat(getComputedStyle(x).lineHeight)),"Rank wraps");
  // Keep the original three mesh shapes on the cover and the four F24
  // controls below Selected work. Only the jumper belongs in first-paint hints.
  const cover=p.locator("#hero .leap");
  assert.equal(await cover.count(),1);
  assert.equal(await cover.locator(".leaper").getAttribute("fetchpriority"),"high");
  assert.match(await p.locator('link[rel="preload"][as="image"]').getAttribute("imagesrcset"),/leap-460/);
  const surface=cover.locator(".grid-path");
  const cycle=cover.locator(".modes button");
  const firstShape=await surface.getAttribute("d");
  await cycle.last().focus();
  await p.keyboard.press("Enter");
  const nextShape=await surface.getAttribute("d");
  assert.notEqual(nextShape,firstShape);
  await cycle.last().click();
  assert(![firstShape,nextShape].includes(await surface.getAttribute("d")));
  await cycle.last().click();
  assert.equal(await surface.getAttribute("d"),firstShape);
  await cycle.first().click();
  assert.notEqual(await surface.getAttribute("d"),firstShape);
  assert.equal(await p.locator("#projects ~ #island .islet img").getAttribute("loading"),"lazy");
  // The island remains functional without JavaScript.
  const plant=p.locator(".islet input");
  assert.equal(await plant.count(),4);
  await plant.first().focus();
  for (const [i,value] of ["60 GW","5 GW","24 GWh","24 TWh"].entries()) {
    if (i) await p.keyboard.press("ArrowRight");
    assert(await plant.nth(i).isChecked());
    assert.equal((await p.locator(".islet .meter:visible strong").innerText()).trim(),value);
  }
  await plant.first().click();
  assert(await plant.first().isChecked());
  await p.locator(".islet figcaption a").click();
  await p.waitForURL(base+paths.olympiad[locale]+"#island");
  assert.equal(await p.locator("#island .islet input").count(),4);
  await p.locator("#island .islet input").nth(2).check();
  assert.equal(await p.locator("#island .islet .meter:visible strong").innerText(),"24 GWh");
  await p.locator("#island .islet figcaption a").click();
  await p.waitForURL(base+paths.olympiad[locale]+"#calculator");
  await goto(p,paths.about[locale]);
  const mesh=p.locator(".grid-path");
  const shape=()=>mesh.getAttribute("d");
  const original=await shape();
  const modes=p.locator(".modes button");
  await modes.last().click();
  const second=await shape();
  assert.notEqual(second,original);
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.equal(await shape(),second);
  await modes.last().click(); assert.notEqual(await shape(),second);
  await modes.last().click(); assert.equal(await shape(),original);
  await modes.first().click(); assert.notEqual(await shape(),original);
  await p.emulateMedia({reducedMotion:"no-preference"});
  await p.locator("[data-effects-toggle]").click();
  await p.reload();
  assert.equal(await p.locator("html").getAttribute("data-effects"),"reduced");
  await modes.last().click();
  const still=await shape();
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.equal(await shape(),still);
  await p.locator("[data-effects-toggle]").click();
  assert.equal(await p.locator("html").getAttribute("data-effects"),"system");
  await goto(p,paths.home[locale]);
  await p.locator(".hero .button").click();
  assert.equal(new URL(p.url()).hash,"#projects");
  await p.locator(".selection a").first().click();
  await p.waitForURL(base+paths.projects[locale]+"energomapa/");
  assert(await p.evaluate(()=>window.__ttEvents.some(e=>e.name==="project_detail_view"&&e.meta.project==="energomapa")));
}

async function projects(locale){
  const p=await opened(390,{hasTouch:true,isMobile:true});
  const cs=locale==="cs", index=paths.projects[locale], alternate=cs?"en":"cs";
  await goto(p,index);
  const items=p.locator("[data-topics]");
  assert.deepEqual((await items.locator("a.table-entry").evaluateAll(links=>links.map(a=>a.pathname+a.hash))).sort(),
    catalogueFor(locale),"Every project route and the island study should appear exactly once");
  await p.locator("[data-filter=engineering]").tap();
  const island=p.locator("#tab-island");
  assert.equal(await island.getAttribute("href"),paths.olympiad[locale]+"#island");
  await island.tap();
  await p.waitForURL(base+paths.olympiad[locale]+"#island");
  await visible(p,"#island");
  await p.goBack();
  await visible(p,"[data-filter=engineering][aria-pressed=true]");
  const filters=p.locator("[data-filter]");
  for(const button of await filters.all()){
    const topic=await button.getAttribute("data-filter");
    await button.tap();
    assert.equal(await button.getAttribute("aria-pressed"),"true");
    const matching=await items.evaluateAll((els,topic)=>els.every(el=>
      (el.dataset.topics.split(" ").includes(topic)||topic==="all")===!el.hidden),topic);
    assert(matching,topic);
    assert.equal(await p.locator("[data-topics]:visible").count(),Number(await p.locator("[data-count]").innerText()));
  }
  await p.locator('[data-filter=creative]').tap();
  await p.locator('[data-filter=ai]').tap();
  await p.goBack();
  assert.equal(await p.locator('[data-filter=creative]').getAttribute("aria-pressed"),"true");
  await p.goForward();
  assert.equal(await p.locator('[data-filter=ai]').getAttribute("aria-pressed"),"true");
  await p.locator('.lang-link[hreflang="'+alternate+'"]').tap();
  await p.waitForURL(base+paths.projects[alternate]+"?topic=ai");
  await visible(p,'[data-filter=ai][aria-pressed=true]');
  await goto(p,index+"?topic=ai#tab-energomapa");
  await visible(p,"#tab-energomapa");
  assert.equal(new URL(p.url()).search,"");
  await p.goto(base+"/projekty/?topic=data#panel-energomapa",{waitUntil:"commit"});
  await p.waitForURL(base+paths.projects.cs+"?topic=data#panel-energomapa");
  await visible(p,"#panel-energomapa");
  await scan(p,"projects-filtered-"+locale);

  await goto(p,index+"energomapa/");
  await p.locator('.opening a[href="#explore"]').tap();
  const choice=p.locator("#area-choice");
  const display=p.locator("[data-number]");
  await choice.selectOption("0");
  if(engine==="chromium"){
    await choice.press("ArrowDown");
    assert.equal(await choice.inputValue(),"1");
  }
  const parse=n=>Number(n.replace(/\s+/g,"").replace(cs?",":/,/g,cs?".":""));
  for(let layer=0;layer<3;layer++){
    await p.locator(".metric-controls button").nth(layer).tap();
    for(let i=0;i<energy.figures.length;i++){
      await choice.selectOption(String(i));
      const row=energy.figures[i];
      const metric=row.stats[layer];
      assert(Math.abs(parse(await display.innerText())-metric.value)<0.0051,"Map "+i+" layer "+layer);
      const compare=await p.locator("[data-comparison]").innerText();
      if(i){
        const pct=parse(compare.match(/[0-9.,]+(?=\s*%)/)?.[0]??"NaN");
        const ratio=metric.value/energy.figures[0].stats[layer].value;
        assert(Math.abs(pct-100*Math.abs(ratio-(layer===0?1:0)))<0.0051,"Comparison for "+row.name+" on "+layer);
        if(!layer)assert(compare.includes(ratio>1?(cs?"nad":"above"):(cs?"pod":"below")));
      }else assert.match(compare,/14/);
      assert.equal(await p.locator("[data-mpo]").isVisible(),layer===2);
      const coverage=(await p.locator("[data-coverage]").innerText()).split("/").map(parse);
      assert.deepEqual(coverage,[metric.available,row.count]);
      const outline=await p.locator(".energy-map .chosen").getAttribute("d");
      assert.equal(outline,i?await p.locator('[data-area="'+i+'"]').getAttribute("d"):"");
    }
  }
  await p.locator('[data-area="11"]').tap();
  assert.equal(await choice.inputValue(),"11");
  await p.locator("#explore summary").tap();
  assert.equal(await p.locator("#explore tbody tr:visible").count(),15);
  await scan(p,"map-table-"+locale);
  const [csv]=await Promise.all([p.waitForEvent("download"),p.locator('a[download][href$="energy-0.6.1.csv"]').tap()]);
  assert((await readFile(await csv.path())).equals(await readFile(join(dist,"media/portfolio/energy-0.6.1.csv"))));
  await p.locator(".metric-controls button").nth(3).tap();
  const mapRange=()=>p.locator("[data-min], [data-max]").allTextContents();
  const range=await mapRange();
  for(const [d,denominator] of ["known","all"].entries()){
    await p.locator(".normalise button").nth(d).tap();
    assert.deepEqual(await mapRange(),range);
    for(const [i,row] of energy.figures.entries()){
      await choice.selectOption(String(i));
      const residents=population[row.id][denominator];
      const result=row.stats[1].value*1000/residents;
      assert(Math.abs(parse(await display.innerText())-result)<0.000501);
      assert.equal(parse((await p.locator("[data-formula]").innerText()).split("÷")[1]),residents);
      await p.waitForURL(url=>url.searchParams.get("area")===row.id && url.searchParams.get("population")===denominator);
      const params=new URL(p.url()).searchParams;
      assert.equal(params.get("population"),denominator);
      assert.equal(params.get("area"),row.id);
      if(i){
        const position=Number((await p.locator("[data-comparison]").innerText()).split("·")[1].match(/\d+/)[0]);
        assert.equal(position,population[row.id][denominator+"Rank"]);
      }
    }
    const leaders=p.locator(".leaders button:visible");
    assert.deepEqual(await leaders.evaluateAll(els=>els.map(e=>e.dataset.place)),d?
      ["CZ032","CZ064","CZ031"]:["CZ031","CZ032","CZ064"]);
    await leaders.first().tap();
    assert.equal(await choice.inputValue(),d?"4":"3");
  }
  await scan(p,"solar-"+locale);
  await p.locator("#lesson summary").tap();
  assert.equal(await p.locator("#lesson .math:visible").count(),2);
  for(const name of ["solar-population.csv","solar-method-"+locale+".pdf"]){
    const link=p.locator('a[download][href$="'+name+'"]');
    const [download]=await Promise.all([p.waitForEvent("download"),link.tap()]);
    assert((await readFile(await download.path())).equals(await readFile(join(dist,await link.getAttribute("href")))));
  }
  await p.locator(".atlas-hero").tap();
  await visible(p,"#lightbox[open]");
  assert.match(await p.locator("#lb-counter").innerText(),/01\s*\/\s*03/);
  await p.locator("#lb-next").tap();
  assert.match(await p.locator("#lightbox-img").getAttribute("src"),/atlas-flows/);
  assert.match(await p.locator("#lb-source").getAttribute("href"),/atlas-flows\.webp$/);
  await p.locator("#lb-close").tap();
  for(const id of ["clearmessage","tt-decin","nokitchen"]){
    await goto(p,index+id+"/");
    const buttons=p.locator(".choices button"), panels=p.locator(".scenario");
    assert.equal(await buttons.count(),3);
    for(let i=0;i<3;i++){
      await buttons.nth(i).tap();
      assert.equal(await buttons.nth(i).getAttribute("aria-pressed"),"true");
      assert.equal(await p.locator(".scenario:visible").count(),1);
      const panel=panels.nth(i);
      if(id==="clearmessage"){
        const annotated=panel.locator(".view").first();
        assert.equal(await annotated.locator(".matrix i").count(),88);
        assert.equal(await annotated.locator('.matrix i[data-category="0"]').count(),[74,68,0][i]);
        assert.equal(await annotated.locator('.matrix i[data-category="1"]').count(),[11,20,88][i]);
      }else{
        const expected=id==="nokitchen"?[[297,297],[305,305],[309,310]]:
          [[925.38,1087.62],[14.33,14.25],[11.62,11.18]];
        assert.deepEqual((await panel.locator(".bar b").allTextContents()).map(s=>parse(s.split("/")[0])),expected[i]);
      }
    }
    await scan(p,id+"-changed-"+locale);
  }
  await goto(p,paths.academics[locale]);
  for(const a of await p.locator(".documents a[download],#reproduce a[download]").all()){
    const file=await a.getAttribute("href");
    const [download]=await Promise.all([p.waitForEvent("download"),a.tap()]);
    assert.equal(download.suggestedFilename(),file.split("/").pop());
    assert((await readFile(await download.path())).equals(await readFile(join(dist,file))));
  }
  assert.equal(await p.locator(".documents .doc[download]").count(),5);
  assert.equal(await p.locator('.documents a[download][href="/press/press-kit.zip"]').count(),1);
  assert.equal(await p.locator("#reproduce a[download]").count(),1);
  // Follow the teacher’s path from the home page to both independent activities.
  for(const [button,target,selector] of [
    [".button","democraticon/#explore","#club-title"],
    [".text-link","energomapa/#lesson","#lesson-title"],
  ]){
    await goto(p,paths.home[locale]);
    await p.locator('.course a[href$="#teaching"]').tap();
    await p.waitForURL(base+paths.academics[locale]+"#teaching");
    await visible(p,"#teaching-title");
    assert.equal(await p.locator('#teaching a[href^="https://"]').count(),3);
    await p.locator("#teaching "+button).tap();
    await p.waitForURL(base+paths.projects[locale]+target);
    await visible(p,selector);
  }
}

async function magazine(locale){
  const p=await opened(820);
  await p.clock.install();
  const article=paths.blog[locale]+Object.values(slugs)[0][locale]+"/";
  await goto(p,article);
  const sources=p.locator(".shake-sources li");
  assert.equal(await sources.count(),5);
  const working=await sources.filter({hasText:"10.2139/ssrn.5604932"}).innerText();
  assert.match(working,/2025[\s\S]+Poulidis, Hamsa Bastani[\s\S]+Osbert Bastani/);
  const proceedings=await sources.filter({hasText:"10.5465/AMPROC.2026.383bp"}).innerText();
  assert.match(proceedings,/2026[\s\S]+Poulidis[\s\S]+Osbert Bastani/);
  assert(!proceedings.includes("Hamsa"));
  assert.equal(await p.locator(".shake-research figcaption a").getAttribute("href"),await sources.first().locator("a").getAttribute("href"));
  const state=()=>p.locator("[data-study-challenge]").getAttribute("data-state");
  const control=n=>p.locator("[data-"+n+"]");
  assert.equal(await state(),"idle");
  await control("start").click();
  assert.equal(await state(),"running");
  await p.clock.fastForward(31000);
  assert.equal(await state(),"ready");
  await control("submit").click();
  await focusIs(p,'input[name="jacket-answer"]');
  assert.equal(await state(),"ready");
  await p.locator('input[value="yes"]').check();
  await control("submit").click();
  assert.equal(await state(),"attempted");
  await focusIs(p,"[data-next-hint]");
  for (const phase of ["hint1","hint2","complete"]){
    await control("next-hint").press("Enter");
    assert.equal(await state(),phase);
  }
  await focusIs(p,"[data-solution]");
  assert.match(await control("solution").innerText(),/96/);
  await control("reset").click();
  assert.equal(await state(),"idle");
  await control("skip-wait").click();
  await p.locator('input[value="no"]').check();
  await control("submit").click();
  assert.equal(await state(),"attempted");
  const tabs=control("tutor-tab");
  await tabs.first().press("ArrowRight");
  assert.equal(await tabs.nth(1).getAttribute("aria-selected"),"true");
  assert.equal(await p.locator("[data-tutor-panel]:visible").count(),1);
  await tabs.nth(1).press("Home");
  assert.equal(await tabs.nth(0).getAttribute("tabindex"),"0");
  await control("copy-prompt").click();
  assert.equal(await p.evaluate(()=>window.copiedForTest),await p.locator("#study-prompt").inputValue());
  await p.evaluate(()=>{window.denyCopy=true});
  await control("copy-prompt").click();
  await focusIs(p,"#study-prompt");
  assert(await p.locator("#study-prompt").evaluate(t=>t.selectionStart===0&&t.selectionEnd===t.value.length));
  await scan(p,"article-active-"+locale);
}

async function screenshots(locale) {
  const p=await opened(390,{hasTouch:true});
  for (const id of ["nokitchen","silent-night","clearmessage","energomapa"]){
    await goto(p,paths.projects[locale]+id+"/");
    const link=p.locator(".opening .gallery-item");
    const target=await link.getAttribute("href");
    assert(target.startsWith("/media/portfolio/") && target.endsWith(".webp"));
    await link.locator("img").evaluate(el=>el.decode());
    const sizes=await link.locator("img").evaluate(el=>[el.currentSrc,el.naturalWidth]);
    assert(sizes[1]>0);
    if(engine==="chromium")assert.match(sizes[0],/\/responsive\/.*?\.avif$/);
    await link.focus();
    await p.keyboard.press("Enter");
    await focusIs(p,"#lb-close");
    assert.equal(await p.locator("#lb-source").getAttribute("href"),base+target);
    assert.equal(await p.locator("#lb-source").getAttribute("target"),"_blank");
    await p.locator("#lightbox-img").evaluate(img=>img.decode());
    assert.equal(await p.locator("#lightbox-img").evaluate(el=>el.naturalWidth),1440);
    assert((await p.locator("#lb-caption").textContent()).trim().length>8);
    if(id==="nokitchen"||id==="silent-night"){
      assert.equal(await p.locator("#lb-prev:visible,#lb-next:visible").count(),0);
      await scan(p,id+"-full-"+locale);
    }
    await p.keyboard.press("Shift+Tab");
    // Match the system preference for tabbing to links on macOS, as in navigation().
    if(engine==="webkit"&&process.platform==="darwin"&&!await p.locator("#lb-source").evaluate(el=>el===document.activeElement)){
      await p.locator("#lb-close").focus();
      await p.keyboard.press("Alt+Shift+Tab");
    }
    await focusIs(p,"#lb-source");
    await p.keyboard.press("Escape");
    await focusIs(p,".opening .gallery-item");
  }
}

async function media(locale) {
  const p=await opened(1280);
  await goto(p,paths.gallery[locale]);
  const photos=p.locator(".gallery-item");
  assert.equal(await photos.count(),15);
  await photos.first().focus();
  await p.keyboard.press("Enter");
  await focusIs(p,"#lb-close");
  await p.keyboard.press("ArrowLeft");
  assert.match(await p.locator("#lb-counter").innerText(),/15\s*\/\s*15/);
  await p.keyboard.press("ArrowRight");
  await p.locator("#lightbox-img").evaluate(img=>img.decode());
  await scan(p,"gallery-open-"+locale);
  await p.keyboard.press("Escape");
  await p.waitForFunction(()=>document.activeElement===document.querySelector(".gallery-item"));
  await goto(p,paths.journey[locale]+"#milestone-03");
  await visible(p,"#milestone-03[open]");
  const count=await p.locator("#timeline details").count();
  assert(count>4);
  await p.locator("[data-see-all]").click();
  assert.equal(await p.locator("#timeline details[open]").count(),count);
  await p.locator("[data-see-all]").click();
  assert.equal(await p.locator("#timeline details[open]").count(),0);
  const videos=p.locator("#archive video");
  assert.equal(await videos.count(),2);
  for(const video of await videos.all()){
    const response=await video.evaluate(async(v,locale)=>{
      v.muted=true;
      for(const t of v.textTracks)t.mode=t.language===locale?"showing":"hidden";
      await v.play();
      await new Promise((resolve,reject)=>{
        if(v.currentTime>0.02) return resolve();
        v.ontimeupdate=()=>{if(v.currentTime>0.02)resolve()};
        setTimeout(()=>reject(Error("No video frames")),4500);
      });
      v.pause();
      return {duration:v.duration,width:v.videoWidth,
        captions:Array.from(v.textTracks,t=>[t.language,t.cues?.length])};
    },locale);
    assert(Math.abs(response.duration-8)<0.2 && response.width>0);
    assert.deepEqual(response.captions.map(x=>x[0]).sort(),["cs","en"]);
    assert(response.captions.every(([,n])=>n>0),"Empty video captions");
  }
  await goto(p,paths.music[locale]);
  const tracks=p.locator(".track-item");
  assert.equal(await tracks.count(),10);
  await tracks.nth(1).click();
  await visible(p,".track-item.playing");
  await p.waitForFunction(()=>!document.getElementById("progress-bar").disabled);
  assert(!await p.locator("#vinyl.spinning").count());
  await p.locator("#btn-play").click();
  assert(!await p.locator(".track-item.playing").count());
  await p.locator("#progress-bar").press("ArrowRight");
  await p.locator("#btn-next").click();
  assert.equal(await p.locator("#now-subtitle").textContent(),"Phonk II");
  await p.locator("#btn-prev").click();
  assert.equal(await p.locator("#now-subtitle").textContent(),"Phonk I");
  await scan(p,"audio-controls-"+locale);
}

async function contact(locale) {
  const p=await opened(390);
  await goto(p,paths.collaborate[locale]);
  const email="team@tymtrampolin.cz";
  const choices=p.locator(".choice");
  assert.equal(await choices.count(),4);
  await p.locator('[data-copy="team-email"]').click();
  assert.equal(await p.evaluate(()=>window.copiedForTest),email);
  for(const item of await choices.all()){
    const template=await item.locator("details p").textContent();
    const href=new URL(await item.locator('a[href^="mailto:"]').getAttribute("href"));
    assert.equal(href.pathname,email);
    assert(href.searchParams.get("subject").length);
    assert.equal(href.searchParams.get("body").replaceAll("\r",""),template);
    await item.locator("button[data-copy]").click();
    assert.equal(await p.evaluate(()=>window.copiedForTest),template.trim());
  }
  await p.evaluate(()=>{window.denyCopy=true});
  await choices.first().locator("button[data-copy]").click();
  assert(await choices.first().locator("details").evaluate(el=>el.open));
  assert((await p.evaluate(()=>getSelection().toString())).length>45);
  const form=p.locator("#newsletter-form"), input=p.locator("#newsletter-email");
  const copy=JSON.parse(await form.getAttribute("data-copy"));
  await input.fill("wrong");
  await input.press("Enter");
  await focusIs(p,"#newsletter-email[aria-invalid=true]");
  assert.equal(await p.locator("#newsletter-msg").innerText(),copy.newsletterInvalid);
  await input.fill("qa@example.invalid");
  await form.locator("button").click();
  assert.equal(await p.locator("#newsletter-msg").innerText(),copy.preview);
  assert(!await p.evaluate(()=>window.__ttEvents.some(e=>e.name==="newsletter_signup")));
  await scan(p,"contact-preview-"+locale);
}

// Every request is fulfilled from disk or an in-memory response, or aborted.
// Gecko cannot load an intercepted navigation in offline mode. For that engine
// use an unreachable loopback proxy as the second layer of isolation.
async function offlineForms(locale) {
  const site="https://tymtrampolin.cz";
  const network=engine==="firefox"?{proxy:{server:"http://127.0.0.1:1"}}:{offline:true};
  const c=await browser.newContext({...network,serviceWorkers:"block",viewport:viewport(1440)});
  const responses=[201,409,503], subscriber=[], events=[], rejected=[];
  await c.route("**/*",async route=>{
    const req=route.request(), url=new URL(req.url());
    if(url.origin===site&&req.method()==="GET"){
      const name=resolve(dist,"."+decodeURIComponent(url.pathname)+(url.pathname.endsWith("/")?"index.html":""));
      if(name.startsWith(dist+sep))return route.fulfill({path:name});
    }
    const hdr={"access-control-allow-origin":site,"access-control-allow-methods":"POST, OPTIONS",
      "access-control-allow-headers":"apikey, authorization, content-type, prefer"};
    if(url.hostname.endsWith(".supabase.co")&&["/rest/v1/tt_events","/rest/v1/tt_subscribers"].includes(url.pathname)){
      if(req.method()==="OPTIONS")return route.fulfill({status:204,headers:hdr});
      if(req.method()==="POST"){
        const body=req.postDataJSON();
        assert.equal(req.headers().prefer,"return=minimal");
        assert(req.headers().apikey?.startsWith("sb_publishable_"));
        assert.equal(req.headers().authorization,undefined);
        assert.equal(req.headers().referer,undefined);
        assert.equal(req.headers().cookie,undefined);
        if(url.pathname.endsWith("tt_events")){
          events.push(body);
          return route.fulfill({status:201,headers:hdr});
        }
        subscriber.push(body);
        return route.fulfill({status:responses.shift()||500,headers:hdr});
      }
    }
    rejected.push([req.method(),url.pathname]);
    return route.abort();
  });
  const p=await c.newPage();
  reportErrors(p);
  await p.goto(site+paths.home[locale]+"?private=qa-note#personal-fragment");
  if(engine!=="firefox")assert.equal(await p.evaluate(()=>navigator.onLine),false);
  assert.equal(await p.evaluate(()=>location.origin),site);
  assert.deepEqual(rejected,[]);
  const input=p.locator("#newsletter-email"), form=p.locator("#newsletter-form");
  const labels=JSON.parse(await form.getAttribute("data-copy"));
  await form.locator('[name=website]').evaluate(el=>el.value="honeypot");
  await input.fill("blocked@example.invalid");
  await input.press("Enter");
  assert.equal(subscriber.length,0);
  await form.locator('[name=website]').evaluate(el=>el.value="");
  const values=["newsletterSuccess","newsletterSuccess","newsletterError"];
  for(const status of values){
    await input.fill("qa@example.invalid");
    await form.locator("button").click();
    await p.waitForFunction(expected=>document.querySelector("#newsletter-msg").textContent===expected,labels[status]);
    assert.equal(await input.inputValue(),status==="newsletterError"?"qa@example.invalid":"");
    assert(await form.locator("button").isEnabled());
  }
  assert.equal(subscriber.length,3);
  assert(subscriber.every(s=>s.email==="qa@example.invalid"&&s.source==="web-footer"));
  assert.deepEqual(events.map(x=>x.name),["page_view","newsletter_signup"]);
  assert(!JSON.stringify(events).includes("@"),"Telemetry contains a subscriber address");
  assert(events.every(e=>e.path===paths.home[locale]));
  assert(!/qa-note|personal-fragment/.test(JSON.stringify(events)));
  assert.deepEqual(events[0].meta,{locale});
  assert.deepEqual(events[1].meta,{source:"web-footer"});
  assert(await p.evaluate(()=>!window.__ttEvents&&!window.__ttTrack));
  assert.deepEqual(rejected,[]);
  output.mocks.push({locale,statuses:[201,409,503],events:events.map(x=>x.name),isolated:true,offline:engine!=="firefox"});
}

async function legacyGames() {
  const p=await opened(1280);
  await p.context().addInitScript(()=>{
    for(const key of ["localStorage","sessionStorage"]){
      Object.defineProperty(window,key,{get(){throw new DOMException("Disabled","SecurityError")}});
    }
  });
  await goto(p,"/kilometry-jdes.html");
  await visible(p,"#startBtn");
  const skin=await p.locator("#skinValue").textContent();
  await p.locator("#skinBtn").press("Space");
  assert.notEqual(await p.locator("#skinValue").textContent(),skin);
  await p.locator("#startBtn").press("Enter");
  await focusIs(p,"canvas#game");
  await p.keyboard.press("p");
  await p.waitForFunction(()=>document.querySelector("#statusBox").textContent.includes("pozastaven"));
  await p.keyboard.press("Escape");
  assert.match(await p.locator("#statusBox").textContent(),/pokračuje/);
  await p.keyboard.press("ArrowUp");
  await goto(p,"/projects/doom-bounce/#dc-boss-2");
  await visible(p,"#dc-boss-2");
  const buttons=p.locator("[data-doom-boss]");
  for(const button of await buttons.all()){
    await button.click();
    assert.equal(await button.getAttribute("aria-pressed"),"true");
    await visible(p,"#"+await button.getAttribute("aria-controls"));
  }
  await buttons.last().press("ArrowRight");
  assert.equal(await buttons.first().getAttribute("aria-pressed"),"true");
  await p.locator("[data-doom-start]").click();
  await focusIs(p,"[data-doom-stop]");
  const frame=p.frameLocator("[data-doom-game-screen] iframe");
  await frame.locator("#startBtn").waitFor({state:"visible"});
  await frame.locator("#titleSettingsBtn").click();
  const shake=frame.locator("#setShake");
  assert(await shake.isDisabled());
  assert(!await shake.isChecked());
  await p.emulateMedia({reducedMotion:"no-preference"});
  await frame.locator("#setShake:enabled").waitFor();
  await p.locator(".doom-page [data-effects-toggle]").click();
  await frame.locator("#setShake:disabled").waitFor();
  assert(await frame.locator("#setVibrate").isDisabled());
  await p.locator("[data-doom-game-screen] iframe").scrollIntoViewIfNeeded();
  await frame.locator("#settingsClose").click();
  assert(!await frame.locator("#settingsOverlay").isVisible());
  await p.locator("[data-doom-stop]").click();
  await focusIs(p,"[data-doom-start]");
  assert.equal(await p.locator("iframe").count(),0);
}

async function offlineGame() {
  const p=await opened(1440,{serviceWorkers:"allow"});
  await goto(p,"/tym_trampolin_doom.html");
  await p.waitForFunction(()=>navigator.serviceWorker.getRegistration().then(r=>Boolean(r?.active)));
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const cached=await p.evaluate(async()=>{
    const names=await caches.keys();
    const cache=await caches.open(names.find(name=>name.startsWith("doom-bounce-")));
    return (await cache.keys()).map(req=>new URL(req.url).pathname);
  });
  assert(cached.includes("/tym_trampolin_doom.html")&&cached.includes("/tracking.js")&&cached.includes("/doom.mp3"));
  await goto(p,"/tym_trampolin_doom.html?fixture=uncached");
  // The key and the cached response must both omit a shared query. Requests
  // for non-game pages must not populate the root-scoped game cache.
  assert(await p.evaluate(async()=>{
    await fetch("/academics/");
    const name=(await caches.keys()).find(n=>n.startsWith("doom-bounce-"));
    const cache=await caches.open(name);
    if(await cache.match("/academics/"))return false;
    for(const key of await cache.keys()) {
      if(new URL(key.url).search || new URL((await cache.match(key)).url).search)return false;
    }
    return true;
  }));
  await p.context().setOffline(true);
  const r=await p.reload();
  assert(r.fromServiceWorker());
  await visible(p,"#startBtn");
}

async function clocks(locale){
  const next=locale==="cs"?"en":"cs";
  const path=l=>paths.projects[l]+"silent-night/";
  const p=await opened(locale==="cs"?320:1366,{hasTouch:true,timezoneId:"America/Los_Angeles"});
  await goto(p,path(locale)+"?tz=bad&stop=1015&other=no");
  await p.locator('.opening a[href="#explore"]').tap();
  const range=p.locator(".flight input[type=range]");
  const fields=(key)=>p.locator(".arrival [data-"+key+"]").allTextContents();
  assert.equal(await range.inputValue(),"829");
  assert.deepEqual(await fields("utc"),["00:20:55","00:22:44"]);
  assert.deepEqual(await fields("wall"),["20:20:55","19:22:44"]);
  assert.equal(await p.locator("[data-elapsed]").textContent(),"1 min 49 s");
  assert.equal(await p.locator("[data-delta]").textContent(),"58 min 11 s");
  const count=()=>p.locator(".impact [data-count]").textContent();
  assert.equal(await count(),"90");
  await p.locator('[name=tz][value="2026e"]').check();
  assert.deepEqual(await fields("wall"),["19:20:55","19:22:44"]);
  assert.equal(await p.locator("[data-delta]").textContent(),"1 min 49 s");
  assert.equal(await count(),"88");
  await range.press("Home");
  assert.equal(await range.inputValue(),"2");
  assert.deepEqual(await fields("place"),["Kiritimati","Tabwakea Village"]);
  assert.equal(await p.locator("[data-move='-1']").getAttribute("aria-disabled"),"true");
  await range.press("End");
  assert.equal(await range.inputValue(),"1014");
  assert.equal((await fields("place"))[1],"Alofi");
  assert.equal(await p.locator("[data-move='1']").getAttribute("aria-disabled"),"true");
  await p.locator("[data-jump='513']").tap();
  assert.deepEqual(await fields("utc"),["16:54:00","17:21:00"]);
  assert.deepEqual(await fields("wall"),["18:54:00","18:21:00"]);
  assert.equal(await p.locator("[data-elapsed]").textContent(),"27 min");
  assert.equal(await p.locator("[data-delta]").textContent(),"33 min");
  await p.locator("[data-move='1']").tap();
  assert.equal(await range.inputValue(),"514");
  assert.equal((await fields("place"))[1],"Ústí nad Labem");
  await range.press("ArrowLeft");
  assert.equal(await range.inputValue(),"513");
  await p.locator("[data-jump='798']").tap();
  assert.deepEqual(await fields("utc"),["23:59:42","00:00:04"]);
  assert.notEqual(...await fields("date"));
  await p.locator("[data-jump='899']").tap();
  assert.deepEqual(await fields("place"),["Santiago de Cuba","New Kingston"]);
  assert.deepEqual(await fields("wall"),["21:02:48","21:04:06"]);
  await p.locator(".flight summary").tap();
  await scan(p,"flight-"+locale);
  const state="?stop=899&tz=2026e#explore";
  await p.locator(".flight .share-study button").tap();
  assert.equal(await p.evaluate(()=>window.copiedForTest),base+path(locale)+state);
  await p.locator('.lang-link[hreflang="'+next+'"]').tap();
  await p.waitForURL(base+path(next)+state);
  await p.reload();
  await visible(p,".flight [data-jump='513']");
  assert.equal(await range.inputValue(),"899");
  assert.equal(await count(),"88");
  await p.locator('[name=tz][value="2026f"]').check();
  assert.deepEqual(await fields("wall"),["22:02:48","21:04:06"]);
  assert.equal(await count(),"90");
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
}

async function researchLog(locale) {
  const page=await opened(390);
  const home=paths.journal[locale];
  const index=await readJSON(join(dist,"research/index.json"));
  const edition=Object.keys(index).at(-1);
  const record=await readJSON(join(dist,"research",edition,"record.json"));
  await goto(page,paths.academics[locale]);
  await page.locator('header .actions a[href="'+home+'"]').click();
  await visible(page,'[data-journal="'+edition+'"]');
  assert.equal(await page.locator("#checks details").count(),record.checks.length);
  assert.equal(await page.locator("#contributions details").count(),record.entries.length);
  await page.locator('.brief a[href="#check-municipal-errors"]').click();
  await visible(page,"#check-municipal-errors[open] .detail");
  await page.locator('#check-municipal-errors a[href="#work-tt-decin"]').click();
  await visible(page,"#work-tt-decin[open] .detail");
  await goto(page,paths.projects[locale]+"clearmessage/");
  await page.locator('#credits a[href="'+home+'#work-clearmessage"]').click();
  await visible(page,"#work-clearmessage[open]");
  const credit=page.locator("#work-clearmessage");
  const original=record.entries.find(r=>r.id==="clearmessage");
  assert.ok((await credit.innerText()).includes(original.student[locale]));
  assert.match(await credit.innerText(),/Codex/);
  const summary=credit.locator("summary");
  await summary.press("Space");
  await visible(page,"#work-clearmessage:not([open])");
  await summary.press("Enter");
  await visible(page,"#work-clearmessage[open]");
  await credit.locator('a[href="#check-sms"]').click();
  await visible(page,"#check-sms[open]");
  assert.ok((await page.locator("#check-sms").innerText()).includes("74"));
  await page.locator("article details").evaluateAll(rows=>rows.forEach(row=>row.open=true));
  for (const width of [320,390,820,1440]) {
    await page.setViewportSize(viewport(width));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"log width "+width);
  }
  await scan(page,"Open research log · "+locale);
  // Stress both menu and content reflow, independent of default OS font size.
  await page.setViewportSize(viewport(320));
  const style=await page.addStyleTag({content:
    "html{font-size:200%!important} *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p{margin-bottom:2em!important}"});
  await page.evaluate(()=>document.fonts.ready);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"large text log width "+locale);
  await style.evaluate(el=>el.remove());
  await page.setViewportSize(viewport(1440));
  for(const [id,checksum] of Object.entries(index)){
    const entry=page.locator("#edition-"+id);
    const saved=await readJSON(join(dist,"research",id,"record.json"));
    const text=await entry.innerText();
    for(const value of [checksum,saved.archive.sha256,saved.change[locale],saved.production.agent,
      "https://tymtrampolin.cz/research/"+id+"/record.json"]) assert(text.includes(value),id+" "+locale+" citation");
  }
  const current="/research/"+edition+"/";
  for (const file of ["record.json","checks.zip"]) {
    const download=page.waitForEvent("download");
    await page.locator('#editions a[href="'+current+file+'"]').click();
    const saved=await download;
    const bytes=await readFile(await saved.path());
    assert(bytes.equals(await readFile(join(dist,current,file))));
    await saved.delete();
  }
  const offline=await opened(320,{javaScriptEnabled:false});
  await goto(offline,home);
  await offline.locator("#work-yezam summary").click();
  await visible(offline,"#work-yezam[open] .detail");
  await offline.locator("#check-sms summary").press("Enter");
  await visible(offline,"#check-sms[open] .detail");
  assert.equal(await offline.locator('#editions a[download]').count(),2*Object.keys(index).length);
}

async function forecasts(locale) {
  const p=await opened(locale==="cs"?320:820,{hasTouch:true});
  const site=paths.forecast;
  const next=locale==="cs"?"en":"cs";
  const fmt=(s,l=locale)=>l==="cs"?s.replace(".",","):s;
  const result=async(mask,l=locale)=>{
    // Expected values recomputed directly from the 2,124 municipal observations.
    const expected=[["—","—"],["45.45","17.72"],["16.50","21.77"],["30.98","19.74"],
      ["14.09","20.28"],["29.77","19.00"],["15.30","21.02"],["25.35","19.92"]];
    const data=await p.locator("#compare [data-last],#compare [data-average]").allTextContents();
    assert.deepEqual(data,expected[mask].map(v=>fmt(v,l)));
    const years=[2023,2024,2025].filter((_,i)=>mask&(1<<i));
    const n=years.length;
    assert.equal(await p.locator("#compare [data-period]").textContent(),n?" · "+years.join(", "):"");
    assert.equal(await p.locator("#compare .pair.excluded [data-excluded]:not([hidden])").count(),3-n);
    const count=(await p.locator("[data-sample]").textContent()).replace(/\D/g,"");
    assert.equal(count,n?String(354*n):"");
  };
  await goto(p,site[locale]+"?years=foo&place=none&target=2020&other=123#compare");
  await result(7);
  assert.equal(await p.locator("#forecast-place option").count(),355);
  assert.equal(await p.locator("#forecast-place").inputValue(),"CZ042");
  const errors=async()=>p.locator("#trace [data-error]").evaluateAll((els,lang)=>els.map(el=>
    +(lang==="cs"?el.textContent.replace(",","."):el.textContent.replaceAll(",","")).replace(/\s/g,"")),locale);
  assert.deepEqual(await errors(),[14044,3365.33]);
  const checked=p.locator("#compare input[type=checkbox]");
  // Visit all eight subsets, with one toggle per step.
  for(const mask of [5,4,0,1,3,2,6]){
    for(let i=0;i<3;i++)await checked.nth(i).setChecked(!!(mask&(1<<i)));
    await result(mask);
  }
  await p.locator("#compare .share-study button").tap();
  const years="?years=2024-2025";
  assert.equal(await p.evaluate(()=>window.copiedForTest),base+site[locale]+years+"#compare");
  await p.locator("#forecast-place").selectOption("562335");
  assert.deepEqual(await errors(),[494,74]);
  await p.locator('#trace input[value="2023"]').focus();
  await p.keyboard.press("ArrowRight");
  assert.deepEqual(await errors(),[5,161.33]);
  assert.deepEqual(await p.locator(".window li.used span").allTextContents(),["2021","2022","2023"]);
  assert.equal(await p.locator(".window li.target span").textContent(),"2024");
  assert.deepEqual(await p.locator("#trace [data-formula]").allTextContents(),["−161",fmt("(−156 + 333 − 161) ÷ 3 = 5.33")]);
  await p.locator("#trace .share-study button").tap();
  const trace="place=562335&target=2024#trace";
  assert.equal(await p.evaluate(()=>window.copiedForTest),base+site[locale]+"?"+trace);
  await p.locator("#trace summary").tap();
  assert.equal(await p.locator("#trace tbody tr:visible").count(),3);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await scan(p,"forecast-"+locale);
  const target=base+site[next]+years+"&"+trace;
  const link=p.locator('.lang-link[hreflang="'+next+'"]');
  assert.equal(await link.evaluate(a=>a.href),target);
  await link.tap();
  await p.waitForURL(target);
  await p.reload();
  await visible(p,"#forecast-place");
  await result(6,next);
  assert.equal(await p.locator("#forecast-place").inputValue(),"562335");
  assert.equal(await p.locator("#trace [data-place]").textContent(),"Děčín · 2024");
  assert.deepEqual(await p.locator("#trace [data-error]").allTextContents(),["5",fmt("161.33",next)]);
}

async function participation(locale) {
  const p=await opened(390,{hasTouch:true});
  const site=l=>paths.projects[l]+"democraticon/";
  const next=locale==="en"?"cs":"en";
  await goto(p,site(locale)+"?unused=123#explore");
  const check=async(a,b)=>{
    const rows=p.locator(".club .outcome");
    assert.deepEqual(await rows.locator("b").evaluateAll(items=>items.map(i=>parseInt(i.textContent,10))),[a,b]);
    assert.deepEqual(await rows.evaluateAll(items=>items.map(i=>i.querySelectorAll(".active").length)),[a,b]);
  };
  await check(6,6);
  await p.locator("#club-calls").focus();
  await p.keyboard.press("Space");
  await check(8,8);
  for(const chat of [false,true])for(const phone of [false,true]){
    await p.locator("#club-chat").setChecked(chat);
    await p.locator("#club-calls").setChecked(phone);
    for(const mode of ["off","post","reply"]){
      await p.locator("#club-board").selectOption(mode);
      const n=(chat?6:0)+(phone?2:0);
      await check(n+Number(mode!=="off"),n+Number(mode==="reply"));
    }
  }
  await p.locator("#club-reason").fill("Private exercise note");
  await p.locator(".club .share-study button").tap();
  const query="?chat=on&calls=on&board=reply#explore";
  assert.equal(await p.evaluate(()=>window.copiedForTest),base+site(locale)+query);
  assert(await p.evaluate(()=>![location.href,JSON.stringify(window.__ttEvents),JSON.stringify(localStorage),JSON.stringify(sessionStorage)]
    .some(value=>String(value).includes("Private"))));
  for (const fold of await p.locator(".club summary").all()) {
    await fold.focus();
    await p.keyboard.press("Enter");
  }
  assert.equal(await p.locator(".club details[open]").count(),2);
  assert.equal(await p.locator(".club details li:visible").count(),3);
  await scan(p,"club-"+locale);
  await p.locator('.lang-link[hreflang="'+next+'"]').tap();
  await p.waitForURL(base+site(next)+query);
  await visible(p,"#club-board");
  await check(9,9);
  assert.equal(await p.locator("#club-reason").inputValue(),"");
  await p.context().close();
}

async function members(locale) {
  const p=await opened(locale==="cs"?320:1440);
  const links=await readJSON(join(app,"src/i18n/members.json"));
  const names=["hugo-kubicek","daniel-vozenilek","vojtech-cakrt","honza-smrz"];
  for (const [i,name] of names.entries()){
    await goto(p,links[locale]+name+"/");
    const print=p.locator("[data-print-profile]");
    assert.equal(await p.locator(".sample").count(),[3,3,2,3][i]);
    for(const [project,indices] of [["tt-decin",[0,3]],["tour-de-app",[0,1]],["yezam",[0]]]){
      const target=paths.projects[locale]+project+"/";
      assert.equal(await p.locator('.project[href="'+target+'"]').count(),Number(indices.includes(i)));
    }
    await p.evaluate(()=>{window.print=()=>window.printInvoked=true;});
    await print.focus();
    await p.keyboard.press("Enter");
    await p.waitForFunction(()=>window.printInvoked);
    await p.emulateMedia({media:"print"});
    assert.equal(await p.locator(".sample .links a:visible").count(),i===2?4:6);
    assert.ok(await p.locator(".sample .links a:visible").evaluateAll(links=>links.every(a=>a.protocol==="https:")));
    await visible(p,".print-only");
    await p.emulateMedia({media:"screen"});
    if(i===0){
      const target=paths.projects[locale]+"energomapa/#charging";
      await p.locator('.sample a[href$="#charging"]').click();
      // WebKit can move focus to the fragment when the document finishes
      // loading. Wait for that navigation before starting the keyboard step.
      await p.waitForURL(base+target,{waitUntil:"load"});
      await visible(p,"#charging");
      await p.locator("#charging summary").focus();
      await focusIs(p,"#charging summary");
      await p.keyboard.press("Enter");
      const data=p.locator('#charging [download]');
      await data.waitFor({state:"visible"});
      assert.deepEqual(await p.locator("#charging td").allTextContents(),["1","2","2","2","7"]);
      assert.equal(await data.getAttribute("href"),"/media/portfolio/charging-groups.csv");
      assert.equal(await p.locator('#charging a[href*="/tests/test_charging.py#"]').count(),2);
      await scan(p,"charging-"+locale);
    } else if(i===1){
      assert.ok((await p.locator(".sample a").first().getAttribute("href")).endsWith("&t=842s"));
      await scan(p,"member-daniel-"+locale);
    } else if(i===2){
      const turn=p.locator("[data-turn-card]");
      await turn.focus();
      await p.keyboard.press("Space");
      await visible(p,".reverse");
      assert.ok((await p.locator(".reverse").getAttribute("alt")).includes("Vojta"));
      await scan(p,"member-card-"+locale);
      await turn.click();
      assert.equal(await p.locator(".reverse").isVisible(),false);
    } else {
      assert.ok((await p.locator(".profile h1").textContent()).includes("Smrž"));
      assert.equal(await p.locator('.sample a[href*="hackathon-mlai-2024"]').count(),1);
      assert.equal(await p.locator('.sample a[href*="czv.cvut.cz/"]').count(),1);
      assert.equal(await p.locator('.sample a[href*="polar.cz/"]').count(),1);
      assert.equal(await p.locator('.sample a[href$="/honza-smrz-portfolio/"]').count(),1);
      await scan(p,"member-honza-"+locale);
    }
  }
  for(const [project,indices] of [["tt-decin",[0,3]],["tour-de-app",[0,1]],["yezam",[0]]]){
    await goto(p,paths.projects[locale]+project+"/");
    const actual=await p.locator(".people a").evaluateAll(anchors=>anchors.map(a=>a.pathname));
    assert.deepEqual(actual,indices.map(i=>links[locale]+names[i]+"/"));
  }
  await p.context().close();
}

async function pairedEvidence(locale) {
  const p=await opened(320,{hasTouch:true,isMobile:true});
  const cs=locale==="cs", next=cs?"en":"cs";
  const path=id=>paths.projects[locale]+id+"/";
  const lang=async suffix=>{
    await p.locator('.lang-link[hreflang="'+next+'"]').tap();
    await p.waitForURL(base+paths.projects[next]+suffix);
  };
  const shared=async (section,suffix)=>{
    await p.locator(section+" .share-study button").tap();
    assert.equal(await p.evaluate(()=>window.copiedForTest),base+paths.projects[locale]+suffix);
  };
  await goto(p,path("tt-decin")+"?town=xxx&metric=oops&note=secret#pairs");
  assert.equal(await p.locator("#town").inputValue(),"567451");
  const values=await p.evaluate(()=>{
    const select=document.querySelector("#town");
    const numbers={};
    for(const opt of select.options){
      select.value=opt.value;
      select.dispatchEvent(new Event("change"));
      numbers[opt.value]=Number(document.querySelector("[data-excluded-gap]").textContent.replace(",","."));
    }
    return numbers;
  });
  const {towns}=await readJSON(join(app,"src/data/migration-errors.json"));
  assert.equal(Object.keys(values).length,354);
  for(const row of towns){
    const others=towns.filter(t=>t.code!==row.code);
    const gap=others.reduce((sum,t)=>sum+t.delta,0)/others.length;
    assert(Math.abs(values[row.code]-gap)<.000501,row.code);
  }
  assert.deepEqual(Object.keys(values).filter(t=>values[t]>0),["567451"]);
  await p.locator('[data-town="562335"]').tap();
  await p.locator(".finding summary").tap();
  assert.equal(await p.locator(".finding tbody tr").count(),7);
  await shared("#pairs","tt-decin/?town=562335#pairs");
  await p.locator(".choices button").nth(1).tap();
  await shared("#explore","tt-decin/?metric=local#explore");
  await scan(p,"paired-errors-"+locale);
  await lang("tt-decin/?metric=local&town=562335#explore");
  assert.equal(await p.locator("#town").inputValue(),"562335");
  assert.equal(await p.locator(".scenario:visible").innerText().then(s=>/14[.,]33/.test(s)),true);

  await goto(p,path("nokitchen")+"?packs=9&approval=denied#explore");
  const scenarios=await readJSON(join(app,"src/data/kitchen.json"));
  const advice=p.locator("[data-recommend]:visible");
  assert.equal(await advice.getAttribute("data-recommend"),"approved");
  await p.locator(".choices button").first().tap();
  assert.equal(await p.locator(".ledger").isVisible(),false);
  for(const branch of scenarios){
    await p.locator(".choices button").nth(branch.packs===12?2:1).tap();
    await p.locator('[data-approval="'+branch.status+'"]').tap();
    assert.equal(await advice.getAttribute("data-recommend"),branch.status);
    const table=p.locator("[data-packs]:visible table");
    assert.equal(await table.locator("tbody tr").count(),8);
    for(const [id,[before,keep]] of Object.entries(branch.keep.family)){
      const coverage=branch.coverage.family[id][1];
      assert.deepEqual((await table.locator('tr[data-id="'+id+'"] td').allTextContents()).map(Number),
        [before,keep,coverage,coverage-keep]);
    }
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  await scan(p,"assignments-"+locale);
  await shared("#explore","nokitchen/?packs=8&approval=draft#explore");
  await lang("nokitchen/?packs=8&approval=draft#explore");
  await p.reload();
  assert.equal(await advice.getAttribute("data-recommend"),"draft");
  assert.equal(await p.locator("[data-packs]:visible").getAttribute("data-packs"),"8");
  await goto(p,path("clearmessage")+"?stage=wrong#explore");
  assert.equal(await p.locator(".choices button").first().getAttribute("aria-pressed"),"true");
  await p.locator(".choices button").last().tap();
  await shared("#explore","clearmessage/?stage=policy#explore");
  await lang("clearmessage/?stage=policy#explore");
  assert.equal(await p.locator('.scenario:visible .matrix [data-category="1"]').count(),88);
}

async function messageCounts(locale) {
  const p=await opened(320);
  const cs=locale==="cs";
  await goto(p,paths.projects[locale]+"clearmessage/#explore");
  const controls=p.locator("#explore .choices button");
  const visiblePanel=p.locator("#explore .scenario:visible");
  const groups=[[[74,11,3],[74,8,1]],[[68,20],[68,7]],[[0,88],[]]];
  for(let stage=0;stage<3;stage++){
    await controls.nth(stage).press("Enter");
    await focusIs(p,'#explore .choices button[aria-pressed="true"]');
    for(let i=0;i<2;i++){
      const view=visiblePanel.locator(".view").nth(i);
      const expected=groups[stage][i], total=expected.reduce((a,b)=>a+b,0);
      assert.equal(await view.locator(".matrix i").count(),total);
      const heading=await view.locator("h4").boundingBox(),body=await view.locator(".stat,.empty").boundingBox();
      assert(heading.y+heading.height<=body.y+1,"question precedes answer");
      if(!total){
        assert.match(await view.innerText(),cs?/nelze spočítat/:/undefined/);
        assert.doesNotMatch(await view.innerText(),/0\s*\/\s*0|NaN|Infinity|%/);
        continue;
      }
      assert.deepEqual((await view.locator(".key b").allTextContents()).map(s=>parseInt(s,10)),expected);
      for(const [category,n] of expected.entries()){
        assert.equal(await view.locator('.matrix i[data-category="'+category+'"]').count(),n);
      }
      const percent=await view.locator(".stat > span").innerText();
      const digits=percent.replace(",",".").match(/[\d.]+/)[0];
      assert.equal(+digits,Number((expected[0]*100/total).toFixed(1)));
    }
    await scan(p,"message-ratios-"+locale+"-"+stage);
  }
  await controls.first().press("Space");
  await p.locator("#explore summary").press("Enter");
  await visible(p,"#explore table");
  const rows=await p.locator("#explore table tr:has(td)").evaluateAll(list=>list.map(tr=>[...tr.querySelectorAll("td")].map(td=>Number(td.textContent))));
  assert.deepEqual(rows,[[720,5,1,726],[10,48,8,66],[3,11,74,88],[733,64,83,880]]);
  const scores=rows.slice(0,3).map((row,i)=>2*row[i]/(row[3]+rows[3][i]));
  const details=(await p.locator("#explore details").innerText()).replaceAll(",",".");
  for(const score of [...scores,scores.reduce((a,b)=>a+b)/3])assert(details.includes(score.toFixed(3)));
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  await scan(p,"message-counts-"+locale);
  const spacing=await p.addStyleTag({content:"html * {line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p {margin-bottom:2em!important}"});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  assert(await p.locator("#explore td").evaluateAll(cells=>cells.every(cell=>{
    const range=document.createRange();
    range.selectNodeContents(cell);
    return range.getClientRects().length===1 && cell.scrollWidth<=cell.clientWidth+1;
  })),"all counts remain on one line");
  await spacing.evaluate(el=>el.remove());
  const [file]=await Promise.all([p.waitForEvent("download"),p.locator("#explore details a[download]").click()]);
  assert.equal(file.suggestedFilename(),"message-counts.csv");
  assert((await readFile(await file.path())).equals(await readFile(join(dist,"media/portfolio/message-counts.csv"))));
}

async function experiments(locale) {
  const p=await opened(390,{hasTouch:true,isMobile:true});
  const cs=locale==="cs", next=cs?"en":"cs";
  const jump=async query=>{
    const translation=p.locator('.lang-link[hreflang="'+next+'"]');
    assert.equal(await translation.getAttribute("href"),query,"the static target must support opening another tab");
    await translation.tap();
    await p.waitForURL(base+query);
  };
  const study=id=>paths.projects[locale]+id+"/";
  const stamp=()=>p.locator(".cadence [data-stamp]").allTextContents();
  await goto(p,paths.olympiad[locale]+"?price=115&unrelated=secret#calculator");
  const price=p.locator("#battery-price");
  assert.equal(await price.inputValue(),"115");
  assert.match(await p.locator(".insight").innerText(),/more|dráže/);
  await price.press("ArrowRight");
  assert.equal(await price.inputValue(),"120");
  assert.match(await p.locator(".insight").innerText(),/less|levněji/);
  assert.equal(await p.locator(".matrix i.faster").count(),9);
  assert.equal(await p.locator(".matrix i.same").count(),76);
  assert.equal(await p.locator(".matrix i.slower").count(),3);
  assert.equal(await p.locator("#cases tbody tr").count(),12);
  await p.locator("#calculator .share-study button").tap();
  assert.equal(await p.evaluate(()=>window.copiedForTest),base+paths.olympiad[locale]+"?price=120#calculator");
  await p.locator("#calculator summary").tap();
  await scan(p,"costs-"+locale);
  await jump(paths.olympiad[next]+"?price=120#calculator");
  await p.locator("#calculator [data-reset]").tap();
  assert.equal(await price.inputValue(),"150");
  assert.equal(await p.locator('[data-id=F24] [data-lcc]').innerText(),next==="cs"?"235,327":"235.327");

  await goto(p,study("energomapa")+"?area=bad&metric=oops&population=none#explore");
  assert.equal(await p.locator(".metric-controls button").first().getAttribute("aria-pressed"),"true");
  await goto(p,study("energomapa")+"?metric=per-person&area=CZ031&population=known&unrelated=secret#explore");
  await p.locator(".normalise button").last().tap();
  await p.locator("#explore .share-study button").tap();
  assert.equal(await p.evaluate(()=>window.copiedForTest),base+study("energomapa")+"?metric=per-person&area=CZ031&population=all#explore");
  await jump(paths.projects[next]+"energomapa/?metric=per-person&area=CZ031&population=all#explore");
  assert.equal(await p.locator("[data-number]").innerText(),next==="cs"?"0,469":"0.469");

  await goto(p,study("yezam")+"?shift=23&sample=other#explore");
  const chosen=()=>p.locator('[name=offset]:checked').inputValue();
  const matches=()=>p.locator('[data-query].aligned').count();
  assert.equal(await chosen(),"1");
  assert.equal(await matches(),2);
  await p.locator("[name=sample]").last().tap();
  assert.equal(await matches(),0);
  await p.locator(".match-study .peak").tap();
  assert.equal(await chosen(),"4");
  assert.equal(await matches(),5);
  await p.locator(".match-study summary").tap();
  assert.equal(await p.locator(".match-study tbody tr").count(),7);
  await scan(p,"offsets-"+locale);
  await jump(paths.projects[next]+"yezam/?sample=b&shift=4#explore");
  assert.equal(await matches(),5);
  await p.locator("[name=offset]:checked").press("ArrowLeft");
  assert.equal(await chosen(),"3");
  assert.equal(await matches(),0);
  await p.evaluate(()=>{window.denyCopy=true});
  await p.locator(".share-study button").tap();
  await visible(p,".share-study input");
  assert.equal(await p.locator(".share-study input").inputValue(),base+paths.projects[next]+"yezam/?sample=b&shift=3#explore");

  await goto(p,study("triple-t")+"#explore");
  assert.deepEqual(await stamp(),[cs?"566,7 ms":"566.7 ms","400 ms"]);
  assert.equal(await p.locator(".cadence [data-play]").isVisible(),false);
  await p.locator('[data-jump="600"]').tap();
  assert.deepEqual(await stamp(),["600 ms","600 ms"]);
  await p.locator("#frame-time").press("ArrowLeft");
  assert.deepEqual(await stamp(),[cs?"566,7 ms":"566.7 ms","400 ms"]);
  await scan(p,"frames-"+locale);
  await jump(paths.projects[next]+"triple-t/?ms=590#explore");
  assert.equal(await p.locator("#frame-time").inputValue(),"590");
  await p.emulateMedia({reducedMotion:"no-preference"});
  const play=p.locator(".cadence [data-play]");
  await play.tap();
  await p.waitForFunction(()=>document.querySelector(".readout").getAttribute("aria-live")==="off");
  await p.waitForFunction(()=>Number(document.getElementById("frame-time").value)<500);
  assert(await p.evaluate(()=>{
    const ms=document.getElementById("frame-time").value;
    return [...document.querySelectorAll(".lang-link")].every(a=>a.href.endsWith("?ms="+ms+"#explore"));
  }),"translation follows the frame visible during playback");
  await p.emulateMedia({reducedMotion:"reduce"});
  await play.waitFor({state:"hidden"});
  await p.waitForFunction(()=>document.querySelector(".readout").getAttribute("aria-live")==="polite");
  await p.addInitScript(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(name,...args){
      return name==="webgl2"?null:getContext.call(this,name,...args);
    };
  });
  await p.reload();
  await visible(p,"[data-fallback]");
  await p.locator('[data-jump="600"]').tap();
  assert.deepEqual(await stamp(),["600 ms","600 ms"]);

  await goto(p,paths.journey[locale]);
  const updates=await p.locator("#competitions aside.ongoing").evaluateAll(rows=>rows.map(row=>({
    href:row.querySelector("a").getAttribute("href"),
    asOf:row.querySelector("time").dateTime,
  })));
  for(const update of updates) {
    await goto(p,update.href);
    assert(await p.locator(".progress ol li").count()>0);
    assert.equal(await p.locator('header time[datetime="'+update.asOf+'"]').count(),1);
    assert(await p.locator(".references a").count()>=1);
    await scan(p,"team-update-"+locale);
  }
  await goto(p,study("tour-de-app"));
  assert(await p.locator(".references a").count()>=2);
}

async function noJS(){
  const p=await opened(390,{javaScriptEnabled:false});
  for(const l of ["en","cs"]){
    await goto(p,paths.home[l]);
    await visible(p,"#mobile-menu");
    assert.equal(await p.locator(".menu-switch").isVisible(),false);
    assert.equal(await p.locator("#newsletter-form").isVisible(),false);
    await visible(p,'.subscribe a[href^="mailto:"]');
    await goto(p,paths.projects[l]);
    assert.equal(await p.locator("[data-topics]:visible").count(),catalogueFor(l).length);
    assert.equal(await p.locator(".filters").isVisible(),false);
    await goto(p,paths.home[l]);
    assert.equal(await p.locator("#hero .grid-path").count(),1);
    assert.equal(await p.locator("#hero .modes").isVisible(),false);
    await p.locator(".islet input").last().check();
    assert.equal(await p.locator(".islet .meter:visible strong").innerText(),"24 TWh");
    await goto(p,paths.olympiad[l]);
    await p.locator("#island .islet input").nth(1).check();
    assert.equal(await p.locator("#island .islet .meter:visible strong").innerText(),"5 GW");
    assert.equal(await p.locator("#calculator tbody tr").count(),4);
    assert(!await p.locator("#battery-price").isVisible());
    await goto(p,paths.projects[l]+"clearmessage/");
    assert.equal(await p.locator("#explore .choices:visible").count(),0);
    assert.equal(await p.locator("#explore .scenario:visible h3").count(),3);
    await p.locator("#explore summary").click();
    assert.equal(await p.locator("#explore tbody tr:visible").count(),3);
    await goto(p,paths.projects[l]+"silent-night/");
    assert.equal(await p.locator(".flight input:visible").count(),0);
    assert.deepEqual(await p.locator(".flight [data-place]").allTextContents(),["Havana","Lucaya"]);
    await p.locator(".flight summary").click();
    assert.equal(await p.locator(".flight details a:visible").count(),1);
    await goto(p,paths.forecast[l]);
    assert.equal(await p.locator("#compare fieldset:visible,#trace .controls:visible").count(),0);
    assert.equal(await p.locator("#compare .pair:visible").count(),3);
    assert.equal(await p.locator("#trace .used:visible").count(),3);
    await p.locator("#trace summary").click();
    assert.equal(await p.locator("#trace tbody tr:visible").count(),3);
    await goto(p,paths.projects[l]+"democraticon/");
    assert.equal(await p.locator(".club .plans").isVisible(),false);
    await p.locator(".club summary").first().click();
    assert.equal(await p.locator(".club li:visible").count(),3);
    await goto(p,paths.projects[l]+"yezam/");
    await p.locator("#explore summary").click();
    assert.equal(await p.locator("#explore tbody tr:visible").count(),7);
    await goto(p,paths.projects[l]+"triple-t/");
    assert.equal(await p.locator(".track i.here").count(),2);
    await goto(p,paths.projects[l]+"energomapa/");
    await p.locator("#explore summary").click();
    assert.equal(await p.locator("#explore tbody tr:visible").count(),15);
    assert(!await p.locator("#area-choice").isVisible());
    await goto(p,paths.projects[l]+"nokitchen/");
    assert.equal(await p.locator(".scenario:visible").count(),3);
    await goto(p,paths.music[l]);
    assert.equal(await p.locator("a.fallback:visible").count(),10);
    await goto(p,paths.blog[l]+Object.values(slugs)[0][l]+"/");
    await p.locator(".shake-noscript-solution details summary").first().click();
    assert.match(await p.locator(".shake-noscript-solution details").first().innerText(),/96/);
    await p.locator("[data-prompt-details] summary").click();
    await visible(p,"#study-prompt");
  }
}

async function contrast(){
  for (const colorScheme of ["dark","light"]) {
    const p=await opened(390,{forcedColors:"active",colorScheme});
    await goto(p,"/");
    assert(await p.evaluate(()=>matchMedia("(forced-colors: active)").matches));
    const lines=await p.locator(".menu-switch i").evaluate(el=>
      ["::before","::after"].map(part=>parseFloat(getComputedStyle(el,part).borderTopWidth)));
    assert(lines.every(width=>width>=2),"menu icon against the system background");
    await goto(p,"/projects/clearmessage/");
    const choices=p.locator(".choices button");
    await choices.nth(1).press("Enter");
    await focusIs(p,'.choices button[aria-pressed="true"]');
    assert(await choices.nth(1).evaluate(el=>getComputedStyle(el).textDecorationLine.includes("underline")));
    await choices.first().press("Enter");
    const keys=await p.locator(".scenario:not([hidden]) .key b").evaluateAll(items=>items.map(el=>{
      const s=getComputedStyle(el,"::before");
      return [s.backgroundColor,s.backgroundImage,s.borderWidth].join(" ");
    }));
    assert.equal(new Set(keys).size,3,"distinct matrix patterns");
    await goto(p,"/results/energy-olympiad-2026/");
    const marks=p.locator(".ranks .marks i");
    assert.equal(await p.locator("#online .marks i").count(),384);
    assert.equal(await p.locator("#final .marks i").count(),26);
    assert(await marks.first().evaluate(el=>getComputedStyle(el).backgroundColor!==getComputedStyle(document.body).backgroundColor));
    await p.context().close();
  }
}

// An isolated origin is required for testing production-only code. All page
// responses come from local files, with no route.continue() or live credentials.
const siteFixture="https://tymtrampolin.cz";
async function fixturePage(width) {
  const network=engine==="firefox"?{proxy:{server:"http://127.0.0.1:1"}}:{offline:true};
  const ctx=await browser.newContext({...network,serviceWorkers:"block",viewport:viewport(width),reducedMotion:"reduce"});
  await ctx.route("**/*",route=>{
    const req=route.request(), url=new URL(req.url());
    if(url.origin===siteFixture&&req.method()==="GET"){
      const name=resolve(dist,"."+decodeURIComponent(url.pathname)+(url.pathname.endsWith("/")?"index.html":""));
      if(name.startsWith(dist+sep))return route.fulfill({path:name});
    }
    output.blocked.push([req.method(),url.pathname]);
    return route.abort();
  });
  const p=await ctx.newPage();
  reportErrors(p);
  return p;
}

async function archivePrivacy() {
  const local=await opened(390);
  await local.addInitScript(()=>{
    localStorage.setItem("tt_visitor_id","retired");
    sessionStorage.setItem("tt_session_id","retired");
    localStorage.setItem("tt_analytics_event_queue_v1","[]");
    localStorage.setItem("tt_dino_leaderboard_v1",JSON.stringify([{name:"sample",email:"sample@example.invalid",best:501}]));
  });
  await goto(local,"/kilometry-jdes.html");
  assert.deepEqual(await local.evaluate(()=>[
    localStorage.getItem("tt_visitor_id"),sessionStorage.getItem("tt_session_id"),
    localStorage.getItem("tt_analytics_event_queue_v1"),localStorage.getItem("tt_dino_leaderboard_v1"),
  ]),[null,null,null,"[501]"]);
  assert.match(await local.locator("#leaderboardList").textContent(),/501/);
  await goto(local,"/tym_trampolin_doom.html");
  assert(await local.locator("#ngShare").isDisabled());
  assert(await local.locator("#setShare").isDisabled());
  await local.close();
  const p=await fixturePage(390);
  await p.addInitScript(()=>{
    const request=window.fetch.bind(window);
    window.testScores=[];
    window.fetch=async (input,init)=>{
      const url=new URL(input instanceof Request?input.url:input,location.href);
      if(url.origin===location.origin) return request(input,init);
      const accepted=url.pathname==="/rest/v1/doom_scores" &&
        init.headers.apikey?.startsWith("sb_publishable_") && !init.headers.Authorization &&
        init.redirect==="error" && init.credentials==="omit" && init.referrerPolicy==="no-referrer";
      window.testScores.push(accepted ? init.method||"GET" : "OTHER");
      return Response.json([]);
    };
  });
  await p.goto(siteFixture+"/tym_trampolin_doom.html");
  const button=p.locator("#identityChip"),share=p.locator("#ngShare"),field=p.locator("#ngInput");
  await button.click();
  await focusIs(p,"#ngInput");
  assert(!await share.isChecked());
  assert(await share.isEnabled());
  await field.fill("Tester");
  await share.check();
  await field.fill("Indoor");
  assert(!await share.isChecked());
  await share.check();
  await p.locator("#ngSkip").click();
  assert(!await p.locator("#setShare").isChecked());
  await button.click();
  await share.check();
  await p.locator("#ngConfirm").click();
  assert(await p.locator("#setShare").isChecked());
  await p.locator("#titleSettingsBtn").click();
  await p.locator("#setName").fill("Example");
  assert(!await p.locator("#setShare").isChecked());
  await p.locator("#setShare").check();
  const requests=await p.evaluate(()=>window.testScores);
  assert(requests.length>0&&requests.every(x=>x==="GET"));
  await p.reload();
  assert(!await p.locator("#setShare").isChecked());
  await button.click();
  await focusIs(p,"#ngInput");
  await field.press("Escape");
  await focusIs(p,"#identityChip");
}

async function privatePreferences(){
  for(const key of ["globalPrivacyControl","doNotTrack"]) {
    const p=await fixturePage(390);
    await p.addInitScript(name=>{
      Object.defineProperty(navigator,name,{value:name==="doNotTrack"?"1":true});
      localStorage.setItem("tt_admin_token_v1","retired-demo");
      sessionStorage.setItem("tt_admin_overview_cache_v1","retired-sample");
    },key);
    await p.goto(siteFixture+"/projects/energomapa/");
    await p.waitForFunction(()=>!document.querySelector("#newsletter-form").hidden);
    assert(await p.evaluate(()=>!window.__ttEvents &&
      !localStorage.getItem("tt_admin_token_v1") && !sessionStorage.getItem("tt_admin_overview_cache_v1")));
    await p.close();
  }
}

async function privateAdmin(){
  const p=await fixturePage(1280);
  await p.addInitScript(()=>{
    const request=window.fetch.bind(window);
    window.testStatus=403;
    window.testCounts=[];
    localStorage.setItem("tt_admin_token_v1","retired-demo");
    sessionStorage.setItem("tt_admin_overview_cache_v1","retired-sample");
    window.fetch=async (input,init)=>{
      const url=new URL(input instanceof Request?input.url:input,location.href);
      if(url.origin===location.origin) return request(input,init);
      if (url.pathname==="/functions/v1/tt-finance" && init.headers["x-admin-token"]==="offline-fixture" &&
          JSON.parse(init.body).action==="list") return Response.json({transactions:[]});
      const accepted=url.pathname==="/functions/v1/tt-admin" &&
        init.headers["x-admin-token"]==="offline-fixture" && init.cache==="no-store" &&
        init.redirect==="error" && init.credentials==="omit" && init.referrerPolicy==="no-referrer";
      window.testCounts.push(accepted ? window.testStatus : -1);
      const status=accepted ? window.testStatus : 400;
      const at=new Date().toISOString();
      return Response.json(status===200 ? {generated_at:at,total_events:1,
        events_by_name:{page_view:1},events_by_day:[{day:"2026-12-29",count:1}],
        recent_events:[{name:"A & B",path:"/test/",at}],subscriber_count:1,
        subscribers:[{email:"sample@example.invalid",source:"fixture",at}] } : {},{status});
    };
  });
  await p.goto(siteFixture+"/admin/");
  const gate=p.locator("#dash-gate"),field=p.locator("#dash-token");
  await focusIs(p,"#dash-token");
  const checkStorage=async()=>assert(await p.evaluate(()=>!localStorage.getItem("tt_admin_token_v1") &&
    !sessionStorage.getItem("tt_admin_overview_cache_v1") &&
    !/sample@example|offline-fixture/.test(JSON.stringify([localStorage,sessionStorage]))));
  await checkStorage();
  assert.deepEqual(await p.evaluate(()=>window.testCounts),[]);
  const authenticate=async status=>{
    await p.evaluate(s=>window.testStatus=s,status);
    await field.fill("offline-fixture");
    await field.press("Enter");
    if (status===200) await gate.waitFor({state:"hidden"});
    else await p.waitForFunction(()=>document.querySelector("#dash-gate-err").textContent.length>0);
    assert.equal(await field.inputValue(),"");
    await checkStorage();
  };
  await authenticate(403);
  assert(await p.locator(".dash-shell").evaluate(e=>e.inert));
  await authenticate(200);
  assert.match(await p.locator('[data-fill="feed"]').innerText(),/A & B/);
  await p.locator('[data-mod="web"]').click();
  await p.waitForFunction(()=>document.querySelector("#subs-emails")?.value==="sample@example.invalid");
  await checkStorage();
  assert.deepEqual(await p.evaluate(()=>window.testCounts),[403,200]);
  // Visit the AI and Svelte-backed finance views under the original CSP.
  await p.locator('[data-mod="ai"]').click();
  await visible(p,'[data-mod="ai"].active[aria-current=page]');
  await p.waitForFunction(()=>document.querySelector('[data-fill="aicost"]')?.textContent.includes("Zatím"));
  assert.equal(await p.locator('[data-mod][aria-current]').count(),1);
  await p.locator('[data-mod="finance"]').click();
  await visible(p,'[data-mod="finance"].active[aria-current=page]');
  await visible(p,".fin-toolbar");
  await p.locator("#dash-gate").waitFor({state:"hidden"});
  await checkStorage();
  await p.locator('[data-mod="web"]').click();
  await p.waitForFunction(()=>document.querySelector("#subs-emails")?.value==="sample@example.invalid");
  assert.deepEqual(await p.evaluate(()=>window.testCounts),[403,200]);
  await p.evaluate(()=>window.testStatus=401);
  await p.locator("#dash-refresh").click();
  await focusIs(p,"#dash-token");
  assert.equal(await p.locator("#subs-emails").inputValue(),"");
  assert(await p.locator(".dash-shell").evaluate(e=>e.inert));
  assert.deepEqual(await p.evaluate(()=>window.testCounts),[403,200,401]);
  await authenticate(200);
  await Promise.all([p.waitForEvent("load"),p.locator("#dash-logout").click()]);
  await focusIs(p,"#dash-token");
  await checkStorage();
  assert.equal(await p.locator("#subs-emails").inputValue(),"");
  assert.deepEqual(await p.evaluate(()=>window.testCounts),[]);
}

async function finance(){
  const p=await fixturePage(1280);
  // App-side fixture, separate from the network restriction on the context.
  // Never connect to a real admin endpoint or allow a mutation through.
  await p.context().addInitScript(()=>{
    const request=window.fetch.bind(window);
    window.testLedgerRequests=[];
    window.fetch=async (input,init)=>{
      const url=new URL(input instanceof Request?input.url:input,location.href);
      if(url.origin===location.origin) return request(input,init);
      const now=new Date().toISOString();
      const action=init?.body && JSON.parse(init.body).action;
      window.testLedgerRequests.push(action||url.pathname);
      if(url.pathname==="/functions/v1/tt-admin") return Response.json({generated_at:now});
      if(url.pathname==="/functions/v1/tt-finance"&&action==="list"){
        if(!init.headers["x-admin-token"]) return Response.json({},{status:401});
        return Response.json({transactions:[{
          id:"qa-1",title:"Testovací výdaj",amount:123,type:"expense",status:"paid",category:"hardware",
          date:now.slice(0,10),project:"general",created_at:now,updated_at:now
        }]});
      }
      throw new Error("Unexpected operation in offline ledger fixture");
    };
  });
  await p.goto(siteFixture+"/admin/finance/");
  await visible(p,"#dash-gate");
  assert(await p.locator(".dash-shell").evaluate(e=>e.inert));
  await p.locator("#dash-token").fill("demo-local-offline");
  await p.locator("#dash-token").press("Enter");
  await visible(p,".fin-open");
  assert(!await p.locator(".dash-shell").evaluate(e=>e.inert));
  const open=p.locator(".fin-open"),drawer=p.locator("dialog.fin-drawer");
  await open.press("Enter");
  await visible(p,"dialog.fin-drawer[open]");
  assert.equal(await p.getByLabel("Název",{exact:true}).inputValue(),"Testovací výdaj");
  await focusIs(p,".fin-drawer-head button");
  await p.keyboard.press("Escape");
  await drawer.waitFor({state:"detached"});
  await focusIs(p,".fin-open");
  await open.press("Enter");
  await drawer.getByRole("button",{name:"Odstranit"}).press("Enter");
  await visible(p,"dialog.fin-confirm[open]");
  await focusIs(p,".fin-confirm .dash-btn");
  await p.keyboard.press("Escape");
  await p.locator(".fin-confirm").waitFor({state:"detached"});
  await focusIs(p,".fin-drawer-actions button:nth-child(3)");
  await p.keyboard.press("Escape");
  await focusIs(p,".fin-open");
  const add=p.locator(".fin-addwrap .fin-add").first();
  await add.press("Enter");
  await visible(p,"dialog.fin-drawer[open]");
  await drawer.getByRole("button",{name:"Uložit",exact:true}).press("Enter");
  await drawer.getByText("Zadej název.").waitFor();
  await focusIs(p,'#tx-title[aria-invalid="true"]');
  await p.locator("#tx-title").fill("Návrh");
  await drawer.getByRole("button",{name:"Uložit",exact:true}).press("Enter");
  await focusIs(p,'#tx-amount[aria-invalid="true"]');
  await p.locator("#tx-amount").fill("50");
  await drawer.getByRole("button",{name:"Uložit",exact:true}).press("Enter");
  await focusIs(p,'#tx-category[aria-invalid="true"]');
  await scan(p,"Finance drawer validation");
  await drawer.getByRole("button",{name:"Zrušit"}).press("Enter");
  await focusIs(p,".fin-addwrap .fin-add");
  const menu=p.locator(".fin-rowmenu-btn");
  await menu.press("Enter");
  await p.locator(".fin-menu").getByRole("button",{name:"Smazat"}).press("Enter");
  await visible(p,"dialog.fin-confirm[open]");
  await focusIs(p,".fin-confirm .dash-btn");
  await p.keyboard.press("Enter");
  await p.locator(".fin-confirm").waitFor({state:"detached"});
  await focusIs(p,".fin-rowmenu-btn");
  assert.equal(await open.textContent(),"Testovací výdaj");
  await scan(p,"Finance filters and row actions");
  for (const width of [820,390,320]) {
    await p.setViewportSize(viewport(width));
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"finance width "+width);
    await p.locator("#dash-menu").press("Enter");
    await focusIs(p,"#dash-sidebar.open a");
    await p.keyboard.press("Escape");
    await focusIs(p,'#dash-menu[aria-expanded="false"]');
    await add.press("Enter");
    await visible(p,"dialog.fin-drawer[open]");
    await drawer.getByRole("button",{name:/Volitelné/}).press("Enter");
    assert(await drawer.evaluate(el=>el.scrollWidth<=el.clientWidth+1),"drawer width "+width);
    await p.keyboard.press("Escape");
    await focusIs(p,".fin-addwrap .fin-add");
  }
  const requests=await p.evaluate(()=>window.testLedgerRequests);
  assert.equal(requests.filter(x=>x==="/functions/v1/tt-admin").length,1);
  assert.equal(requests.filter(x=>x==="list").length,1);
  assert.deepEqual(requests.filter(x=>!["list","/functions/v1/tt-admin"].includes(x)),[]);
}

async function admin(){
  const p=await opened(1440);
  for(const sub of ["","ai/","doom/","finance/","github/","infra/","logs/","projekty/","spoluprace/","uspechy/","web/"]){
    await goto(p,"/admin/"+sub);
    await visible(p,"#dash-gate");
    await focusIs(p,"#dash-token");
    if (sub==="finance/") await scan(p,"Administrative gate");
    const token=p.locator("#dash-token");
    assert.equal(await token.getAttribute("type"),"password");
    await token.press("Enter");
    await p.waitForFunction(()=>document.querySelector("#dash-gate-err").textContent.includes("Zadej token"));
    await token.fill("offline-preview");
    await token.press("Enter");
    await p.waitForFunction(()=>document.querySelector("#dash-gate-err").textContent.includes("Náhled"));
    assert.equal(await token.inputValue(),"");
    assert.match(await p.locator('meta[name=robots]').getAttribute("content"),/noindex/);
  }
}

try{
  browser=engine==="firefox" ? await firefox.launch({firefoxUserPrefs:{"media.volume_scale":"0.0"}}) : engine==="webkit"
    ? await webkit.launch(process.env.WEBKIT?{executablePath:process.env.WEBKIT}:{})
    : await chromium.launch({...(process.env.PW_CHROMIUM?{}:{channel:"chrome"}),
        args:["--mute-audio","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"]});
  await test("All published language switches and legacy URLs",routes);
  for(const [lang,width] of [["en",1440],["cs",820],["en",390],["cs",320]]){
    await test("Navigation, keyboard, touch, island and mesh · "+lang+" "+width,()=>navigation(lang,width));
  }
  for(const lang of ["en","cs"]){
    await test("Studies, filters, energy data and downloads · "+lang,()=>projects(lang));
    await test("Flight arrivals, changing UTC dates and IANA editions · "+lang,()=>clocks(lang));
    await test("Research log, source credits, offline access and downloads · "+lang,()=>researchLog(lang));
    await test("Forecast note, year subsets and municipal calculations · "+lang,()=>forecasts(lang));
    await test("Book club lesson, 12 plans and private notes · "+lang,()=>participation(lang));
    await test("Member evidence, printing, flipped card and charging test · "+lang,()=>members(lang));
    await test("Paired migration errors, household decisions and message policy · "+lang,()=>pairedEvidence(lang));
    await test("Message labels, alerts, scores and CSV · "+lang,()=>messageCounts(lang));
    await test("Island, YEZAM, Triple T and Tour de App · "+lang,()=>experiments(lang));
    await test("SHAKE timer, hints, tabs and copying · "+lang,()=>magazine(lang));
    await test("Responsive screenshots, originals and keyboard · "+lang,()=>screenshots(lang));
    await test("Media, captions, audio and timeline · "+lang,()=>media(lang));
    await test("Contact, clipboard fallback and preview form · "+lang,()=>contact(lang));
    await test("Isolated newsletter and analytics mocks · "+lang,()=>offlineForms(lang));
  }
  await test("Games, keyboard, blocked storage and motion preferences",legacyGames);
  if(engine==="chromium"){
    await test("Offline game service worker",offlineGame);
    await test("High contrast menus, rankings and matrix",contrast);
  }
  await test("Reading without JavaScript",noJS);
  await test("Administrative gates without credentials",admin);
  await test("Archived game privacy choices and score migration",archivePrivacy);
  await test("Private preferences and storage migration",privatePreferences);
  await test("Private admin navigation, rejection, expiry and logout",privateAdmin);
  await test("Finance dialogs with an isolated ledger",finance);
} finally {
  if(browser)await browser.close();
  server.kill();
  if(process.env.TEST_REPORT) await writeFile(process.env.TEST_REPORT,JSON.stringify(output,null,2));
  console.log(output.groups.filter(x=>x.ok).length+"/"+output.groups.length+" passed,",output.errors.length,
     "page errors,",output.blocked.length,"unexpected requests,",output.axe.length,"axe scans.");
  if(!output.groups.length||output.errors.length||output.blocked.length) process.exitCode=1;
}
