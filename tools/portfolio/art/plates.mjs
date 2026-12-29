// Original editorial plates for the work index and social cards. All drawings
// are generated locally. The signal illustration has no audio input.
import sharp from "sharp";
import {chromium} from "playwright";
import {vertex,fragment,makeRibbon} from "../../../tym-trampolin-astro/src/scripts/ribbon.ts";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const directory = fileURLToPath(new URL("../../../tym-trampolin-astro/public/media/portfolio/",import.meta.url));
await mkdir(directory+"responsive/",{recursive:true});

const print = async (id,svg) => {
  const full = Buffer.isBuffer(svg)?svg:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1600" viewBox="0 0 1200 800">${svg}</svg>`);
  if (process.env.PREVIEW) {
    await sharp(full).resize(840).png().toFile(process.env.PREVIEW+"/"+id+".png");
    return;
  }
  await sharp(full).resize(1320).webp({quality:91,smartSubsample:true}).toFile(directory+id+".webp");
  for (const w of [480,760,1160]) {
    const {size}=await sharp(full).resize(w).avif({quality:id==="yezam"?52:66,effort:id==="yezam"?7:6,chromaSubsampling:"4:4:4"}).toFile(directory+"responsive/"+id+"-"+w+".avif");
    console.log(id,w,size);
  }
};
const {sin,cos,hypot,PI,exp}=Math;
const r = x=>Number(x.toFixed(2));
function line(points) {return "M"+points.map(p=>p.map(r).join(",")).join("L")}
function series(n,fn) {return Array.from({length:n},(_,i)=>fn(i));}
const path=(d,fill,stroke,width=1,extra="")=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const dot=(x,y,n,c)=>`<circle cx="${r(x)}" cy="${r(y)}" r="${n}" fill="${c}"/>`;
const ink="#0a1125", paper="#fff8e6", heat="#ff4f1b";
function spectral() {
  let s='<rect width="1200" height="800" fill="#060b1e"/>';
  const entries=[[.275,.3,229,.034,.135],[.499,.23,305,.031,.13],[.785,.55,374,.041,.19],
    [.15,.63,90,.024,.18],[.36,.63,277,.037,.164],[.58,.717,190,.047,.14],
    [.689,.455,137,.05,.22],[.904,.18,161,.02,.22],[.92,.8,99,.025,.17]];
  function project(x,y) {
    let z=0;
    for(const [a,b,height,sx,sy] of entries) z+=height*exp(-.5*((x-a)**2/sx**2+(y-b)**2/sy**2));
    z+=24*sin(x*9.58+y*6.6)+22*cos(14*y+27*x);
    z+=sin(x*60+y*32)*sin(x*103+2*y)*12+cos(389*x-13*y)*sin(178*x+3*y)*6;
    z*=1+.04*sin(x*133+2*y)+.018*cos(x*380-y*9);
    return [(x-.5)*1400+600+210*(y-.5),315+y*480-126*(x-.5)-z];
  }
  for(let i=0;i<31;i++){
    s+=path(`M${i*40} 0v800M0 ${i*40}h1200`,"none","#172344",1);
  }
  for(let i=0;i<=105;i++){
    const y=i/92;
    const curve=line(series(561,j=>project(j/560,y)));
    const color=i%8===0?"#ccdffb":i%2===0?"#90aaff":"#4d74fd";
    s+=path(curve+"V1010H-250Z",i>83?"#071338":i>66?"#0c2177":i>31?"#1234bf":"#102779","none");
    s+=path(curve,"none",color,i%8===0?2.45:1.55);
  }
  const landmarks=entries.map(([x,y])=>{
    let best=project(x,y);
    for(let i=0;i<93;i++)for(let j=0;j<=560;j++){
      if (Math.abs(j/560-x)>.025 || Math.abs(i/92-y)>.115) continue;
      const p=project(j/560,i/92);
      if(p[1]<best[1]) best=p;
    }
    return best;
  });
  for (const [j,k] of [[0,1],[0,4],[1,2],[4,2],[4,5]]) {
    const [x,y]=landmarks[j],[a,b]=landmarks[k];
    const d=`M${x} ${y}L${a} ${b}`;
    s+=path(d,"none",ink,5.6,'opacity=".72"');
    s+=path(d,"none",heat,3.8);
  }
  for(const k of [0,1,2,4,5]) {
    const [x,y]=landmarks[k];
    s+=dot(x,y,14,ink)+dot(x,y,10,heat)+dot(x,y,3.4,paper);
  }
  for (const x of [65,1135]) for(const y of [63,737])s+=path(`M${x-12} ${y}h24m-12 -12v24`,"none",paper,2.7);
  return s;
}
async function tape() {
  const b=await chromium.launch(process.env.PORTFOLIO_CHROMIUM?{}:{channel:"chrome"});
  try {
    const page=await b.newPage();
    await page.setContent('<canvas width="2400" height="1600"></canvas>');
    await page.addScriptTag({content:`const vertex=${JSON.stringify(vertex)},fragment=${JSON.stringify(fragment)}; ${makeRibbon}`});
    const rendered=await page.evaluate(phase=>{
      const canvas=document.querySelector("canvas");
      const gl=canvas.getContext("webgl2",{antialias:true});
      if(!gl)throw Error("A browser with WebGL 2 is required for the ribbon plate");
      makeRibbon(gl)(phase);
      return canvas.toDataURL("image/png");
    },Number(process.env.PHASE||.175));
    return Buffer.from(rendered.split(",")[1],"base64");
  } finally {await b.close()}
}
function course(){
  const cobalt="#122d98";
  const vermilion="#ff5b21";
  let s='<rect width="1200" height="800" fill="#fc5722"/>';
  // A deliberately open-ended course, no finish line or result implied.
  const road="M-180 647H758a106 106 0 0 0 0-212H360a124 124 0 0 1 0-248H1410";
  s+='<g transform="rotate(-14,600,400)">';
  const stroke=(color,width,extra="")=>path(road,"none",color,width,extra);
  s+=stroke(ink,173,'transform="translate(0,20)"')+stroke(ink,174)+stroke(paper,168);
  for(const [color,width] of [[cobalt,125],[paper,107],[cobalt,83],[paper,65],[cobalt,41],[paper,23]])s+=stroke(color,width);
  for(const [x,y,a] of [[515,647,0],[637,435,180],[478,187,0],[974,187,0]]) {
    s+=`<g transform="translate(${x} ${y}) rotate(${a})">`;
    s+=path("M-56 -57L13 -57L63 0L13 57H-56L-6 0Z",ink,ink,7);
    s+=path("M-42 -47H8L49 0L8 47H-42L-1 0Z",vermilion,paper,4);
    s+="</g>";
  }
  s+=`<g transform="translate(257 647)">`;
  for(let i=0;i<5;i++)for(let j=0;j<10;j++)
    s+=`<rect x="${i*17-35}" y="${j*17-85}" width="17.25" height="17.25" fill="${(i+j)%2?ink:paper}"/>`;
  s+="</g></g>";
  for (const [x,y] of [[145,155],[1060,640],[845,748]]) {
    s+=path(`M${x-16} ${y}h32m-16 -16v32`,"none",ink,3.8);
  }
  return s;
}
const requested = process.argv[2]||"all";
if(["all","tour-de-app"].includes(requested)) await print("tour-de-app",course());
if (["all","yezam"].includes(requested)) await print("yezam",spectral());
if (["all","triple-t"].includes(requested)) await print("triple-t",await tape());
