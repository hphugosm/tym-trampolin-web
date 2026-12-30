// Re-encode the supplied photographs and editorial illustrations at the sizes
// used in the index. Keep the existing WebP URLs available for older clients.
import sharp from "sharp";
import {fileURLToPath} from "node:url";
import {mkdir} from "node:fs/promises";
const media = fileURLToPath(new URL("../../tym-trampolin-astro/public/media/",import.meta.url));
await mkdir(media+"portfolio/responsive",{recursive:true});
const screens=["atlas-solar","silent-night","nokitchen","clear-example"];
const art=["portfolio/letter-print","portfolio/energy-print","team-trio","team-coding"];
for (const source of [...art,...screens.map(name=>"portfolio/"+name)]) {
  const name=source.split("/").pop();
  const file=media+source+".webp";
  const {width}=await sharp(file).metadata();
  // Screens contain small type and thin colour boundaries. Keep full chroma
  // resolution and link the original WebP from the gallery.
  const settings=screens.includes(name)
    ? {quality:57,effort:7,chromaSubsampling:"4:4:4"}
    : {quality:51,effort:6};
  const widths=name==="clear-example"?[760,1160]:[480,760,Math.min(width,1160)];
  for (const w of widths) {
    const {size}=await sharp(file).resize(w).avif(settings)
      .toFile(media+"portfolio/responsive/"+name+"-"+w+".avif");
    console.log(name,w,Math.round(size/1024),"KiB");
  }
}

for (const w of [460,920]) {
  const base = "leap-"+w;
  const {size} = await sharp(media+"portfolio/"+base+".webp").avif({quality:58,effort:5})
    .toFile(media+"portfolio/responsive/"+base+".avif");
  console.log(base,Math.round(size/1024),"KiB");
}
