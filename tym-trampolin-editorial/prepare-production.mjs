// Assemble Pages from the tested Astro build. Legacy assets are compatibility
// files only. Never copy a second HTML tree on top of the application.
import { cp, copyFile, readFile, writeFile, mkdir, lstat, readdir, rm, rename, mkdtemp } from 'node:fs/promises';
import { dirname, join, relative, resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = dirname(fileURLToPath(import.meta.url));
const parent = dirname(root);
const options = Object.fromEntries(process.argv.slice(2).map(arg => {
  const match=arg.match(/^--(upstream|public|destination)=(.+)$/);
  if (!match) throw Error('Expected --upstream, --public or --destination with a path');
  return [match[1], resolve(match[2])];
}));
const upstream = options.upstream || join(parent,'tym-trampolin-astro','dist');
const original = options.public || join(parent,'tym-trampolin-astro','public');
const legacy = join(root,'dist');
const target = options.destination || join(parent,'production-dist');
const marker = '.tt-astro-artifact';
const inside = (a,b) => a===b || b.startsWith(a+sep);
for (const path of [original,upstream,root,join(parent,'tym-trampolin-astro')]) {
  assert(!inside(target,path) && !inside(path,target),'Destination must be separate from all sources');
}
async function inspect(file) {
  try {return await lstat(file);}
  catch (error) {if (error.code === 'ENOENT') return null; throw error;}
}
const present = async file => (await inspect(file))?.isFile();
async function list(dir) {
  const out=[];
  for(const entry of await readdir(dir,{withFileTypes:true})) {
    const path=join(dir,entry.name);
    if(entry.isDirectory()) out.push(...await list(path));
    else if(entry.isFile()) out.push(path);
    else throw new Error('Unsupported asset: '+path);
  }
  return out;
}
const current=await inspect(target);
if(current) {
  assert(current.isDirectory() && await present(join(target,marker)),
    'Refusing to replace an unmanaged directory. Select an empty destination path.');
}
const admins=['','ai','doom','finance','github','infra','logs','projekty','spoluprace','uspechy','web'];
const required=['CNAME','robots.txt','sitemap.xml','sitemap-index.xml','sitemap-0.xml',
 'tym_trampolin_doom.html','kilometry-jdes.html','doom_manual.html','sw_doom.js','manifest_doom.json',
 'doom_icon_192.png','doom_icon_512.png','doom.mp3','tracking.js','HymnaTT.mp3',
 'media/album/tym-trampolin-digital-album.zip','press/press-kit.zip','academics/index.html',
 'cs/pro-instituce/index.html','landing/index.html',
 ...admins.map(name=>join('admin',name,'index.html'))];
for(const file of required) assert(await present(join(upstream,file)),'Missing Astro output: '+file);
const runner=await readFile(join(upstream,'kilometry-jdes.html'),'utf8');
assert(!/hasAccess|GAME_ACCESS_KEY|GAME_USER_KEY|tt_game_access|tt_game_user|vyplň newsletter/.test(runner),
  'Kilometry must be playable without registration.');
const files=await list(upstream);
const oldFiles=await list(legacy);
const publicFiles=await list(original);
const routes=JSON.parse(await readFile(join(root,'migration/legacy-routes.json'),'utf8'));
await mkdir(dirname(target),{recursive:true});
const staging=await mkdtemp(join(dirname(target),'.prepare-site-'));
const out=join(staging,'dist');
try {
  await cp(upstream,out,{recursive:true});
  let added=0;
  for(const path of oldFiles) {
    const rel=relative(legacy,path);
    const file=join(out,rel);
    if(await present(file)) continue;
    // No silent loss of public routes or fallback to stale archived content.
    assert(['assets','landing','media','press'].includes(rel.split(sep)[0]) &&
      !['.html','.xml'].includes(extname(rel)), 'Missing migrated URL: /'+rel);
    await mkdir(dirname(file),{recursive:true});
    await copyFile(path,file);
    added++;
  }
  for(const path of publicFiles) assert(await present(join(out,relative(original,path))), 'Lost public file: '+path);
  for(const path of files) {
    const dest=join(out,relative(upstream,path));
    assert(await present(dest),'Missing staged file: '+dest);
    if (['.html','.xml','.txt'].includes(extname(path))) {
      assert((await readFile(path)).equals(await readFile(dest)),'Astro output changed: '+path);
    }
  }
  const routeFile=route=>join(out,route.split('#')[0],'index.html');
  for(const [from,to] of Object.entries(routes)){
    assert((await readFile(routeFile(from),'utf8')).includes('url='+to+'"'),'Wrong redirect: '+from);
    const html=await readFile(routeFile(to),'utf8');
    const fragment=to.split('#')[1];
    if(fragment) assert(html.includes('id="'+fragment+'"'),'Lost fragment at '+to);
  }
  const worker=await readFile(join(out,'sw_doom.js'),'utf8');
  const core=worker.match(/const CORE\s*=\s*\[([\s\S]*?)\]/)?.[1];
  assert(core,'Missing service worker cache list');
  for(const match of core.matchAll(/['"]([^'"]+)['"]/g)) {
    assert(await present(join(out,match[1])),'Service worker dependency missing: '+match[1]);
  }
  for(const name of admins) {
    const html=await readFile(join(out,'admin',name,'index.html'),'utf8');
    for(const match of html.matchAll(/(?:src|href)=["'](\/_assets\/[^"'#?]+)/g)) {
      assert(await present(join(out,match[1])),'Dashboard dependency missing: '+match[1]);
    }
  }
  await writeFile(join(out,'.nojekyll'),'');
  await writeFile(join(out,marker),'Generated by prepare-production.mjs\n');
  const previous=join(staging,'previous');
  if(current) await rename(target,previous);
  try {await rename(out,target);}
  catch (error) {
    if(current) await rename(previous,target);
    throw error;
  }
  console.log(`Prepared ${target} with ${admins.length} admin pages, ${Object.keys(routes).length} redirects and ${added} legacy assets. No publication performed.`);
} finally {
  // Remove only this process's temporary directory. Retain the previous
  // artifact if both installation and rollback fail.
  if (!await inspect(join(staging,'previous')) || await present(join(target,marker))) {
    await rm(staging,{recursive:true,force:true});
  }
}
