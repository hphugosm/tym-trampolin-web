// After rendering the accompanying Blender scene, run with the PNG path.
// The book and the website share one original artwork.
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const input = process.argv[2];
if (!input) throw Error("Run node art/island.mjs /tmp/island.png");
const target = fileURLToPath(new URL("../../../tym-trampolin-astro/public/media/portfolio/responsive/", import.meta.url));
await mkdir(target, {recursive:true});
for (const width of [400, 640, 760, 880, 1280, 1760]) {
  const format = sharp(input).resize(width).toColourspace("srgb");
  for (const [type, settings] of [
    ["avif", {quality: 53, effort: 7, chromaSubsampling:"4:4:4"}],
    ["webp", {quality: 87, effort: 6, smartSubsample:true}],
  ]) {
    const {size} = await format.clone()[type](settings).toFile(target+`island-${width}.${type}`);
    console.info(width,type,size);
  }
}
