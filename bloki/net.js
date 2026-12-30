// Всё содержимое (текст, картинки, комментарии, голосовые) лежит в базе только зашифрованным, ключ стоит в ссылке после #k=.
// Имена строк базы – хеши, по ним тоже ничего не прочитать.
"use strict";
const NET=(()=>{
const SB="https://ntlgjajvqegubmexstpk.supabase.co",KEY="sb_publishable_HB2UMlmfWLYxq89P7E3bNg_h6P5PRs3";
const PROJ=new URLSearchParams(location.search).get("t")?"bloki-1-test":"bloki-1",H={apikey:KEY,Authorization:"Bearer "+KEY};
let ck,salt;const T=new TextEncoder,rows=new Map,L=[],touched=new Map;let seen=0,first=false,run=null,offline=0;
const b64=u=>{let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const unb=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
const enc=async u=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},ck,u)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o};
const dec=async u=>new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:u.subarray(0,12)},ck,u.subarray(12)));
const rid=async p=>"bl:"+[...new Uint8Array(await crypto.subtle.sign("HMAC",salt,T.encode(PROJ+"/"+p)))].slice(0,16).map(x=>x.toString(16).padStart(2,"0")).join("");
const open=async k=>{const u=unb(k+"=");ck=await crypto.subtle.importKey("raw",u,"AES-GCM",false,["encrypt","decrypt"]);salt=await crypto.subtle.importKey("raw",u,{name:"HMAC",hash:"SHA-256"},false,["sign"])};
const snap=c=>({docs:[...rows.values()].filter(r=>!r.del&&r.p.startsWith(c+"/")&&r.p.split("/").length===2).map(r=>({id:r.p.split("/")[1],exists:true,data:()=>r.d})),metadata:{fromCache:!first}});
const fire=c=>{for(const l of L)if(!c||l.c===c)l.f(snap(l.c))};
const pull=full=>run||(run=(async()=>{const since=full?"":`&data->v=gt.${seen-6e5}`,ch=new Set;
for(let o=0;;o+=1000){const r=await fetch(`${SB}/rest/v1/shots?project_id=eq.${PROJ}&select=id,data&order=id&limit=1000&offset=${o}${since}`,{headers:H,cache:"no-store"});if(!r.ok)throw Error(r.status);const a=await r.json();
for(const x of a){seen=Math.max(seen,Math.min(x.data.v,Date.now()));const w=touched.get(x.id);if(w&&w>=x.data.v)continue;let d;try{d=JSON.parse(new TextDecoder().decode(await dec(unb(x.data.c))))}catch{continue}
const w2=touched.get(x.id);if(w2&&w2>=x.data.v)continue;touched.set(x.id,x.data.v);rows.set(x.id,d);ch.add(d.p.split("/")[0])}
if(a.length<1000)break}
if(!first){first=true;fire()}else for(const c of ch)fire(c)})().finally(()=>run=null));
const write=async(p,d,del)=>{const id=await rid(p),v=Math.max(Date.now(),(touched.get(id)||0)+1),body={p,d,...(del?{del:1}:{})};
const r=await fetch(SB+"/rest/v1/shots?on_conflict=id",{method:"POST",headers:{...H,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify([{id,project_id:PROJ,data:{v,c:b64(await enc(T.encode(JSON.stringify(body))))}}])});
if(!r.ok)throw Error(r.status);if(v>=(touched.get(id)||0)){touched.set(id,v);rows.set(id,body)}setTimeout(()=>fire(p.split("/")[0]))};
const up=async blob=>{const k=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,"0")).join("");const r=await fetch(`${SB}/storage/v1/object/media/${PROJ}/${k}.bin`,{method:"POST",headers:{...H,"Content-Type":"application/octet-stream","cache-control":"max-age=31536000"},body:await enc(new Uint8Array(await blob.arrayBuffer()))});if(!r.ok)throw Error(r.status);return k};
const down=async(k,type)=>{const r=await fetch(`${SB}/storage/v1/object/public/media/${PROJ}/${k}.bin`);if(!r.ok)throw Error(r.status);return new Blob([await dec(new Uint8Array(await r.arrayBuffer()))],{type})};
const db={doc:p=>({set:d=>write(p,d),delete:()=>write(p,null,1)}),collection:c=>({onSnapshot:f=>{const l={c,f};L.push(l);f(snap(c))}})};
const live=()=>{setInterval(()=>document.hidden||pull().catch(()=>{}),12000);document.addEventListener("visibilitychange",()=>document.hidden||pull().catch(()=>{}))};
return{open,pull,up,down,db,live,get:async p=>rows.get(await rid(p))?.d}})();
