// Static localhost review of the Pages artifact, including real 404s and media
// ranges. Preview pages must not contact the production database or emit events.
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {realpath,stat} from 'node:fs/promises';
import {join,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createGzip} from 'node:zlib';
const host='127.0.0.1';
const port=Number(process.env.PORT ?? 4392);
const root=await realpath(process.argv[2] || fileURLToPath(new URL('../production-dist',import.meta.url)));
const types={
  html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',
  xml:'application/xml',svg:'image/svg+xml',webp:'image/webp',avif:'image/avif',png:'image/png',
  jpg:'image/jpeg',jpeg:'image/jpeg',mp3:'audio/mpeg',mp4:'video/mp4',webm:'video/webm',ogg:'audio/ogg',
  vtt:'text/vtt',woff2:'font/woff2',pdf:'application/pdf',zip:'application/zip',
  txt:'text/plain',md:'text/markdown',csv:'text/csv',webmanifest:'application/manifest+json',
};
const server=createServer(async(req,res)=>{
  // By default every review URL opts out of indexing. Local audits may
  // request the actual site's headers without opening a network listener.
  if (process.env.AUDIT_HEADERS !== '1') res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('Cache-Control',process.env.AUDIT_HEADERS === '1' ? 'public, max-age=600' : 'no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"connect-src 'self' data: blob:; frame-src 'self'; form-action 'self' mailto:; object-src 'none'");
  try {
    if(!['GET','HEAD'].includes(req.method)) {res.writeHead(405).end();return;}
    const url=new URL(req.url,'http://127.0.0.1');
    const pathname=decodeURIComponent(url.pathname);
    if(pathname.split('/').some(part=>part.startsWith('.')) || /[\\\0]/.test(pathname)){
      res.writeHead(400).end();return;
    }
    let file=join(root,pathname),status=200;
    try {
      if((await stat(file)).isDirectory()) {
        if(!pathname.endsWith('/')){
          res.writeHead(301,{Location:'/'+url.pathname.replace(/^\/+/,'')+'/'+url.search}).end();return;
        }
        file=join(file,'index.html');
      }
      file=await realpath(file);
    } catch {file=await realpath(join(root,'404.html')); status=404;}
    if(!file.startsWith(root+sep)){res.writeHead(403).end();return;}
    const {size}=await stat(file);
    const type=types[extname(file).slice(1)]||'application/octet-stream';
    const compressible=/^(text\/|image\/svg|application\/(json|xml))/.test(type);
    const range=req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
    const gzip=!range && size>768 && compressible && /(?:^|[\s,])gzip\b/.test(req.headers['accept-encoding']||'');
    res.setHeader('Content-Type',type+(type.startsWith('text/')?'; charset=utf-8':''));
    res.setHeader('Accept-Ranges','bytes');
    let start=0,end=size-1;
    if(range && status===200) {
      start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
      end=range[2]&&range[1]?Math.min(Number(range[2]),size-1):size-1;
      if(start>end || start>=size) {res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return;}
      status=206;
      res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`);
    }
    if(compressible) res.setHeader('Vary','Accept-Encoding');
    if(gzip) res.setHeader('Content-Encoding','gzip');
    else res.setHeader('Content-Length',end-start+1);
    res.writeHead(status);
    if(req.method==='HEAD'||!size) {res.end();return;}
    const stream=createReadStream(file,{start,end});
    stream.on('error',()=>res.destroy());
    res.once('close',()=>stream.destroy());
    (gzip ? stream.pipe(createGzip()) : stream).pipe(res);
  } catch {
    if(!res.headersSent) res.writeHead(400);
    res.end();
  }
});
server.listen(port,host,()=>console.log(`Preview: http://${host}:${server.address().port}/`));
