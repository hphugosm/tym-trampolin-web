import sharp from "sharp";
import {chromium} from "playwright";
import {execFileSync} from "node:child_process";
import {readFile,mkdir,copyFile,writeFile} from "node:fs/promises";
import {join,resolve,sep} from "node:path";
import {fileURLToPath} from "node:url";
import {books,escape} from "./books.mjs";
const tools=fileURLToPath(new URL("../",import.meta.url));
const app=join(tools,"..","tym-trampolin-astro");
const root=join(app,"public");
const press=join(root,"press");
const draft=process.argv.includes("--cv-only");
// Deliberately separate private drafts from the public tree and the press ZIP.
const target=draft ? join(tools,"..","review-cv") : press;
const css=await readFile(join(app,"src/styles/fonts.css"),"utf8");
// Static faces produce embedded, searchable TrueType subsets in printed PDFs.
// Chromium can otherwise turn variable faces into Type 3 glyphs, which some
// viewers misplace on multi-page layouts. Screen graphics still use web fonts.
async function printFaces(){
  const rules=[];
  for(const [family,weights] of Object.entries({
    "space-grotesk":["500","600","700"], inter:["400","500","600","700"],
    newsreader:["500-italic"]
  })){
    const base=join(tools,"portfolio","node_modules","@fontsource",family);
    for(const weight of weights){
      const stylesheet=await readFile(join(base,weight+".css"),"utf8");
      for(const rule of stylesheet.match(/@font-face\s*{[^}]+}/g)||[]){
        const file=rule.match(/url\((\.\/files\/[a-z-]+-latin(?:-ext)?-\d+-(?:normal|italic)\.woff2)\)/)?.[1];
        if(!file) continue;
        const data=(await readFile(join(base,file))).toString("base64");
        rules.push(rule.replace(file,"data:font/woff2;base64,"+data));
      }
    }
  }
  if(rules.length!==16) throw Error("Missing print fonts");
  return rules.join("\n");
}
const printCSS=await readFile(new URL("print.css",import.meta.url),"utf8")+
  (draft ? await readFile(new URL("cv.css",import.meta.url),"utf8") : "");
const documents=draft ? (await import("./cv.mjs")).academicCVs : books;
const printFonts=await printFaces();
const catalogue=JSON.parse(execFileSync(process.execPath,["--experimental-strip-types",join(tools,"export-materials.mjs")],{encoding:"utf8"}));
await mkdir(target,{recursive:true});
// Software rasterisation avoids small GPU tile differences propagating through
// palette selection when a later editor re-renders an unchanged sharing card.
const browser=await chromium.launch({
  ...(process.env.PW_CHROMIUM ? {} : {channel:"chrome"}),
  args:["--disable-gpu","--disable-gpu-rasterization"],
});
const tab=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1,serviceWorkers:"block"});
const origin="https://portfolio.invalid";
const errors=[];
const inputs=new Set();
tab.on("pageerror",err=>errors.push(err.message));
tab.on("requestfailed",request=>errors.push("Unresolved asset "+request.url()));
// Serve the renderer from memory. It never needs a running site or remote files.
let current="";
await tab.route("**/*",async route=>{
  const url=new URL(route.request().url());
  if(url.origin!==origin) return route.abort();
  if(url.pathname==="/" || url.pathname==="/print") return route.fulfill({contentType:"text/html; charset=utf-8",body:current});
  const path=resolve(root,"."+url.pathname);
  if(!path.startsWith(root+sep)) return route.abort();
  inputs.add(path);
  try{
    if(url.search==="?print") {
      const body=await sharp(path).resize({width:1060,withoutEnlargement:true})
        .jpeg({quality:90,chromaSubsampling:"4:4:4",mozjpeg:true}).toBuffer();
      return await route.fulfill({contentType:"image/jpeg",body});
    }
    return await route.fulfill({path});
  }
  catch{return route.abort();}
});
// Chromium timestamps the PDF and allocates accessibility IDs across print jobs.
// Keep an earlier tagged file only when all other bytes and the ID relationships
// agree. The comparison never edits PDF bytes or removes accessibility tags.
async function savePDF(filename,bytes) {
  const prior=await readFile(filename).catch(error=>{
    if(error.code!=="ENOENT") throw error;
  });
  const comparable=pdf=>{
    const ids=new Map();
    return pdf.toString("latin1")
      .replace(/\/(CreationDate|ModDate) \(D:\d{14}\+00'00'\)/g,"/$1")
      .replace(/\(node\d{8}\)/g,key=>{
        if(!ids.has(key))ids.set(key,ids.size);
        return "(node"+ids.get(key)+")";
      })
      // Chromium sorts each IDTree leaf by the original numeric IDs.
      // Compare the actual name → object pairs after relabelling. Leave
      // any unfamiliar structure or inconsistent limits untouched.
      .replace(/\/Limits \[(\(node\d+\)) (\(node\d+\))\]\n\/Names \[((?:\(node\d+\) \d+ 0 R ?)+)\]/g,
        (leaf,first,last,list)=>{
          const pairs=list.match(/\(node\d+\) \d+ 0 R/g);
          if(!pairs[0].startsWith(first+" ")||!pairs.at(-1).startsWith(last+" "))return leaf;
          return "/Names ["+pairs.sort().join(" ")+"]";
        });
  };
  if(prior?.length===bytes.length && comparable(prior)===comparable(bytes)) return;
  await writeFile(filename,bytes);
}
const render=async(body,style,title,l)=>{
  current=`<!DOCTYPE html><html lang="${l}"><head><meta charset="utf-8"><title>${escape(title)} — Tým Trampolín</title>
  <style>${style===printCSS ? printFonts : css}${style}</style></head><body>${body}</body></html>`;
  await tab.goto(origin+"/print",{waitUntil:"load"});
  await tab.evaluate(async()=>{
    await Promise.all([...document.images].map(img=>img.decode()));
    await document.fonts.ready;
  });
  if(errors.length) throw Error(errors.join("; "));
};
try{
 if(!process.argv.includes("--og-only")){
   await tab.emulateMedia({media:"print"});
   const bad=[];
   for(const l of ["en","cs"]){
    for(const doc of documents(catalogue,l)){
      const filename=doc.file+"-"+l+".pdf";
      await render(doc.body,printCSS,doc.title,l);
      const gaps=await tab.evaluate(()=>[...document.querySelectorAll(".paper")].map(sheet=>{
        const main=sheet.querySelector(".paper-content");
        const room=sheet.querySelector("footer").getBoundingClientRect().top-main.getBoundingClientRect().bottom;
        if(main.scrollWidth>main.clientWidth+1) throw Error("Print content exceeds page width");
        return Number((room*25.4/96).toFixed(1));
      }));
      console.log(filename, "space above footer (mm)", gaps.join(", "));
      if(Math.min(...gaps)<3) bad.push(filename);
      if(Math.min(...gaps)>=3 || process.env.DRAFT){
        const pdf=await tab.pdf({format:"A4",preferCSSPageSize:true,printBackground:true,tagged:true,outline:true});
        await savePDF(join(target,filename),pdf);
      }
    }
   }
   if(bad.length&&!process.env.DRAFT)throw Error("Print layout overflow: "+bad.join(", "));
   if(!draft) await copyFile(join(press,"team-profile-cs.pdf"),join(press,"partner-onepager.pdf"));
   if(!draft && !process.argv.includes("--pdf-only")){
     const {pressFiles}=await import("./press.mjs");
     await pressFiles({catalogue,tools,root,press});
     execFileSync("python3",[join(tools,"generate-materials.py"),"--pack-only"],{stdio:"inherit"});
   }
 }
 if(!draft && !process.argv.includes("--pdf-only")){
   await tab.emulateMedia({media:"screen"});
   const {renderCards}=await import("./social.mjs");
   await renderCards({catalogue,render,tab,root});
 }
}finally{await browser.close();}
if(!draft && !process.env.DRAFT && !process.argv.includes("--og-only") && !process.argv.includes("--pdf-only")){
  execFileSync("python3",[join(tools,"materials.py"),"--rendered"],{
    input:JSON.stringify([...inputs]),stdio:["pipe","inherit","inherit"],
  });
}
