const C='shotlist-v3';
const SHELL=['./','data.json','manifest.webmanifest','icon-192.png','a/master.mp4','lib/mp4-muxer.js','a/animatic.mp4.wave.json','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{const c=await caches.open(C);const add=async u=>{if(u!=='./'&&u!=='data.json'&&await c.match(new URL(u,self.registration.scope).href))return;return c.add(u)};await Promise.allSettled(SHELL.map(add));
  try{const d=await (await fetch('data.json',{cache:'no-cache'})).json();const m=[];for(const s of d.shots){if(s.mediaFile)m.push(s.mediaFile);if(s.poster)m.push(s.poster);if(s.preview)m.push(s.preview)}for(const p of d.projects)if(p.audioFile)m.push(p.audioFile);await Promise.allSettled(m.map(add))}catch(e){}})())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim()})()));
async function ranged(req,res){const h=req.headers.get('range');if(!h||!res||res.status!==200)return res;const b=await res.blob();const m=/bytes=(\d*)-(\d*)/.exec(h)||[];const a=m[1]?+m[1]:0,z=m[2]?Math.min(+m[2],b.size-1):b.size-1;
  return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'application/octet-stream','Content-Range':`bytes ${a}-${z}/${b.size}`,'Accept-Ranges':'bytes','Content-Length':String(z-a+1)}})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.pathname.endsWith('/v.txt'))return;
  const api=u.hostname.endsWith('.supabase.co')&&!u.pathname.startsWith('/storage/v1/object/public/');if(api)return;
  const same=u.origin===location.origin,ok=same||u.hostname==='cdn.jsdelivr.net'||u.hostname.endsWith('.supabase.co');if(!ok)return;
  const fresh=same&&(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('data.json')||u.pathname.endsWith('.html'));
  e.respondWith((async()=>{const c=await caches.open(C);const key=r.mode==='navigate'?'./':r.url;
    if(fresh){const h=await c.match(key,{ignoreSearch:true});const net=fetch(r,{cache:'no-cache'}).then(n=>{if(n.ok)c.put(key,n.clone());return n});if(!h)return net;e.waitUntil(net.catch(()=>{}));return Promise.race([net.catch(()=>h),new Promise(ok=>setTimeout(()=>ok(h),3500))])}
    const h=await c.match(r.url);if(h)return ranged(r,h);
    const n=await fetch(r.url,{mode:same?'same-origin':'cors'}).catch(()=>fetch(r));if(n&&n.status===200)c.put(r.url,n.clone());return ranged(r,n)})())});
