import { readdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const files=(await readdir('dist',{recursive:true,withFileTypes:true})).filter(f=>f.isFile()).map(f=>'/'+f.parentPath.replace(/^dist\/?/,'')+(f.parentPath==='dist'?'':'/')+f.name).sort()
const version=createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0,12)
await writeFile('dist/sw.js',`
const cacheName='raabta-${version}';
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(${JSON.stringify(files)})).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('raabta-')&&key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==location.origin)return;
  if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).catch(()=>caches.match('/index.html')));return;}
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)));
});
`)
