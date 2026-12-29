// Cartographic print from all municipality-level shapes in the public atlas.
// Regenerate with node tools/portfolio/art/coverage.mjs /path/to/energomapa-cr
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile,readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import sharp from "sharp";
const root=process.argv[2];
const dest=new URL("../../../tym-trampolin-astro/public/media/portfolio/",import.meta.url);
assert.equal(execFileSync("git",["-C",root,"rev-parse","HEAD"],{encoding:"utf8"}).trim(),"94d30a807f307c67afd1c1bcc3a3c5a56ea59545");
const data=join(root,"public/data");
const geo=join(data,"geo/municipalities");
const json=async path=>JSON.parse(await readFile(path,"utf8"));
const mw=(await json(join(data,"metrics/solar_capacity.json"))).values["2026"];
const features=[];
for(const file of (await readdir(geo)).filter(f=>f.endsWith(".geojson")).sort()){
  const fc=await json(join(geo,file));
  features.push(...fc.features);
}
const matched=features.filter(f=>Number.isFinite(mw[f.id]));
const missing=features.filter(f=>!Number.isFinite(mw[f.id]));
assert.equal(new Set(features.map(f=>f.id)).size,6258);
assert.deepEqual([matched.length,missing.length],[4484,1774]);
const rings=f=>f.geometry.type==="MultiPolygon"?f.geometry.coordinates.flat():f.geometry.coordinates;
let left=Infinity,top=-Infinity,right=-Infinity,bottom=Infinity;
for(const f of features)for(const ring of rings(f))for(const [x,y] of ring){
  left=Math.min(x,left);top=Math.max(y,top);
  right=Math.max(x,right);bottom=Math.min(y,bottom);
}
const w=1560,h=940;
const cos=Math.cos((top+bottom)*Math.PI/360);
const k=Math.min((w-136)/((right-left)*cos),(h-110)/(top-bottom));
const x=v=>Math.round(w/2+(v-(left+right)/2)*k*cos);
const y=v=>Math.round(h/2-(v-(top+bottom)/2)*k);
const shapes=items=>items.map(f=>rings(f).map(r=>"M"+r.map(([a,b])=>x(a)+","+y(b)).filter((v,i,list)=>i===0||v!==list[i-1]).join(" ")+"Z").join("")).join("");
const covered=shapes(matched),blank=shapes(missing);
const overview=(await json(join(data,"geo/overview.geojson"))).features;
const outline=shapes(overview.filter(f=>f.id==="CZ"));
const boundary=shapes(overview.filter(f=>f.id!=="CZ"));
const bg="#153cb0",land="#fffdf5",nodata="#ef4318",ink="#aabedf";
const artwork=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*2}" height="${h*2}" viewBox="0 0 ${w} ${h}">
  <defs><pattern id="grid" patternUnits="userSpaceOnUse" width="89" height="89" patternTransform="translate(22 25)">
    <path d="M0 0H89V89" fill="none" stroke="${ink}" stroke-width="1.6" opacity=".23"/>
    <path d="M40 44.5h9M44.5 40v9" fill="none" stroke="${ink}" stroke-width="1.2" opacity=".62"/>
  </pattern></defs>
  <rect width="100%" height="100%" fill="${bg}"/>
  <rect width="100%" height="100%" fill="url(#grid)"/>
  <g fill-rule="evenodd" stroke-linejoin="round">
    <path d="${outline}" fill="${land}" stroke="${bg}" stroke-width="3"/>
    <path d="${covered}" fill="${land}" stroke="${bg}" stroke-width="1.05" />
    <path d="${blank}" fill="${nodata}" stroke="${bg}" stroke-width="1.05"/>
    <path d="${boundary}" fill="none" stroke="${land}" stroke-width="1.85"/>
  </g></svg>`);
// Pre-render once instead of shipping vector geometry to every visitor.
const image = sharp(artwork);
const save=name=>fileURLToPath(new URL(name,dest));
await image.clone().resize(1050).webp({quality:89,smartSubsample:true}).toFile(save("solar-print.webp"));
for(const width of [640,760,1050,1560]){
  await image.clone().resize(width).avif({quality:52,effort:7,chromaSubsampling:"4:4:4"})
    .toFile(save("responsive/solar-print-"+width+".avif"));
}
console.log("Solar print: 6,258 shapes, 4,484 with assigned licensed capacity.");
