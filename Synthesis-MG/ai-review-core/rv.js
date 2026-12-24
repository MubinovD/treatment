const RVK="rvf.";
(()=>{
"use strict";
const SB={u:"https://ntlgjajvqegubmexstpk.supabase.co/rest/v1/shots",k:"sb_publishable_HB2UMlmfWLYxq89P7E3bNg_h6P5PRs3"};
const H={apikey:SB.k,Authorization:"Bearer "+SB.k,"Content-Type":"application/json"};
const PAGE=document.body.dataset.page, BASE=PAGE==="summary"?"../":"";
/* feed: iterations newest first. Inside the page a frame is "it<N>__<file id>"; the database keeps the plain file id
   and the iteration's own project_id, so the same file name in two iterations never mixes comments. */
const FEED=window.RV_FEED||[],ITB={},PIDN={},IMGS=[],BYID={},key=(n,id)=>"it"+n+"__"+id;
FEED.forEach(x=>{ITB[x.n]=x;PIDN[x.pid]=x.n;x.items=x.items.map((m,i)=>({...m,raw:m.id,id:key(x.n,m.id),n:x.n,i}));x.items.forEach(m=>{IMGS.push(m);BYID[m.id]=m})});
const numOf=d=>d.n||+(/^it(\d+)__/.exec(d.img||"")||[])[1]||0;
const inD=(n,d)=>{const o={...d,n};if(d.img)o.img=key(n,d.img);return o};
const outD=d=>{const o={...d},n=numOf(d);if(o.img)o.img=o.img.replace(/^it\d+__/,"");o.n=n;return o};
const V={ok:{ru:"Подходит",c:"var(--ok)",hex:"#3fb950",tip:"почти ничего не менять"},fix:{ru:"Доработать",c:"var(--fix)",hex:"#e3a72f",tip:"хорошо, но стоит доработать"},no:{ru:"Не подходит",c:"var(--no)",hex:"#f85149",tip:"не подходит вообще"}};
const T={ok:"Работает",fix:"Доработать",no:"Не работает"};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls={g:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},s:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const rid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const toast=(t)=>{const e=$("#toast");if(!e)return;e.textContent=t;e.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove("on"),2600)};
const fmtT=t=>{const d=new Date(t);return d.toLocaleDateString("ru-RU",{day:"numeric",month:"short"})+" "+d.toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"})};

const AG=new URLSearchParams(location.search).has("agency"),MEK=AG?"rv.me.ag":"rv.me";
const PEOPLE=[["Дамир",["дамир","damir","mubinovs","дамирский"]],["Павел",["павел","паша","pavel","pasha","паша."]],["Агентство",["агентство","agency"]]];
const canon=n=>{const l=String(n||"").trim().toLowerCase();const p=PEOPLE.find(([c,a])=>c.toLowerCase()===l||a.includes(l));return p?p[0]:String(n||"").trim()};
let ME=ls.g(MEK,null);if(AG&&!(ME&&ME.name)){ME={uid:"ag-"+Math.random().toString(36).slice(2,10),name:"Агентство"};try{localStorage.setItem(MEK,JSON.stringify(ME))}catch(e){}}
let OPENR=new Set();
let ROWS={};           // id -> data
let PEND=ls.g("rvf.pend",{}); // id -> data not yet sent
{const old=ls.g("rv.pend",{});Object.entries(old).forEach(([id,d])=>{const x=FEED.find(f=>f.items.some(m=>m.raw===d.img));if(x&&!PEND[id])PEND[id]=inD(x.n,d)});if(Object.keys(old).length){ls.s("rvf.pend",PEND);ls.s("rv.pend",{})}}
Object.assign(ROWS,PEND);

async function load(){
  try{
    const r=await fetch(SB.u+"?project_id=in.("+FEED.map(x=>x.pid).join(",")+")&select=id,project_id,data&order=id&limit=10000",{headers:H,cache:"no-store"});
    if(!r.ok)throw 0;const j=await r.json();
    const n={};j.forEach(x=>{if(x.data&&String(x.data.kind||"").startsWith("rv-"))n[x.id]=inD(PIDN[x.project_id],x.data)});
    Object.assign(n,PEND);
    const changed=JSON.stringify(n)!==JSON.stringify(ROWS);ROWS=n;LOADED=true;
    if(changed||!load.done)paint();load.done=1;
  }catch(e){if(!load.done){paint();load.done=1}}
}
async function put(id,data){
  data.t=data.t||Date.now();data.u=Date.now();if(AG&&!data.role&&data.kind!=="rv-verdict")data.role="agency";if(AG&&data.kind==="rv-verdict")data.role="agency";
  ROWS[id]=data;PEND[id]=data;ls.s("rvf.pend",PEND);paint();
  flush();
}
async function flush(){
  const ids=Object.keys(PEND);if(!ids.length)return;
  try{
    const body=ids.filter(id=>ITB[numOf(PEND[id])]).map(id=>({id,project_id:ITB[numOf(PEND[id])].pid,data:outD(PEND[id])}));if(!body.length)return;
    const r=await fetch(SB.u+"?on_conflict=id",{method:"POST",headers:{...H,Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(body)});
    if(!r.ok)throw 0;
    body.forEach(({id,data})=>{if(PEND[id]&&PEND[id].u===data.u)delete PEND[id]});ls.s("rvf.pend",PEND);
  }catch(e){toast("Нет связи. Сохранил на устройстве, отправлю позже");clearTimeout(flush.h);flush.h=setTimeout(flush,15000)}
}

/* ---------- pictures ---------- */
const ST="https://ntlgjajvqegubmexstpk.supabase.co/storage/v1/object/";
const FDIR="mg-ai-review/files/";
const STAGE={}; // key -> [{id,url,local,busy,err}]
function shrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const M=2000,s=Math.min(1,M/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);
    c.getContext("2d").drawImage(im,0,0,c.width,c.height);c.toBlob(b=>{URL.revokeObjectURL(u);b?res(b):rej(0)},"image/jpeg",.86)};
  im.onerror=()=>{URL.revokeObjectURL(u);rej(0)};im.src=u})}
async function upOne(key,file){
  const it={id:rid(),local:URL.createObjectURL(file),busy:true};(STAGE[key]=STAGE[key]||[]).push(it);paintStage(key);
  try{const b=await shrink(file),path="mg-ai-review/"+Date.now().toString(36)+"-"+rid()+".jpg";
    let ok=false;for(let a=0;a<3&&!ok;a++){try{const r=await fetch(ST+"media/"+path,{method:"POST",headers:{apikey:SB.k,Authorization:"Bearer "+SB.k,"Content-Type":"image/jpeg","cache-control":"max-age=31536000"},body:b});ok=r.ok}catch(e){}}
    if(!ok)throw 0;it.url=ST+"public/media/"+path;it.busy=false}
  catch(e){it.busy=false;it.err=true;toast("Не удалось загрузить картинку")}
  paintStage(key);
}
const FMAX=50*1048576,fsz=n=>n<1048576?Math.max(1,Math.round(n/1024))+" КБ":(n/1048576).toFixed(n<10485760?1:0).replace(".",",")+" МБ";
/* files for download: original bytes, original name; always served as an attachment */
function upFile(key,file){
  if(!file.size)return toast("Файл пустой или это папка: "+file.name);
  if(file.size>FMAX)return toast(`«${file.name}» весит ${fsz(file.size)}, а можно до 50 МБ. Вставьте в комментарий ссылку на Drive`);
  const it={id:rid(),file:true,name:file.name,size:file.size,busy:true,p:0};(STAGE[key]=STAGE[key]||[]).push(it);paintStage(key);
  const ext=(file.name.match(/\.([a-z0-9]{1,8})$/i)||["","bin"])[1].toLowerCase(),path=FDIR+Date.now().toString(36)+"-"+rid()+"."+ext;
  const go=a=>{const x=new XMLHttpRequest();it.x=x;x.open("POST",ST+"media/"+path);x.setRequestHeader("apikey",SB.k);x.setRequestHeader("Authorization","Bearer "+SB.k);x.setRequestHeader("Content-Type","application/octet-stream");x.setRequestHeader("cache-control","max-age=31536000");
    x.upload.onprogress=e=>{if(e.lengthComputable){it.p=Math.round(100*e.loaded/e.total);$$(`[data-fp="${it.id}"]`).forEach(b=>b.textContent=it.p+"%")}};
    const bad=()=>{if(it.gone)return;if(a<2)return setTimeout(()=>{if(!it.gone)go(a+1)},1200);it.busy=false;it.err=true;paintStage(key);toast("Не удалось загрузить «"+file.name+"». Уберите его и попробуйте ещё раз")};
    x.onload=()=>{if(x.status>=200&&x.status<300){it.url=ST+"public/media/"+path;it.busy=false;paintStage(key)}else bad()};x.onerror=bad;x.send(file)};go(0)}
function addFiles(key,files){[...files].forEach(f=>/^image\/(jpeg|png|webp|gif|avif|bmp|heic|heif)$/.test(f.type)&&!/\.(psd|tiff?|exr|dng)$/i.test(f.name)?upOne(key,f):upFile(key,f))}
function stageBusy(key){return (STAGE[key]||[]).some(x=>x.busy)}
function stageUrls(key){return (STAGE[key]||[]).filter(x=>x.url&&!x.file).map(x=>x.url)}
function stageFiles(key){return (STAGE[key]||[]).filter(x=>x.url&&x.file).map(x=>({u:x.url,n:x.name,s:x.size}))}
const stageAny=key=>(STAGE[key]||[]).length>0;
function clearStage(key){delete STAGE[key];paintStage(key)}
function paintStage(key){$$(`[data-stage="${key}"]`).forEach(el=>{const a=STAGE[key]||[];
  el.innerHTML=a.map(x=>x.file?`<span class="fchip ${x.err?"err":""}">${FICO}<span class="fnm">${esc(x.name)}</span><span class="fsz">${x.busy?`<b data-fp="${x.id}">${x.p}%</b>`:x.err?"ошибка":fsz(x.size)}</span><button data-unstage="${key}|${x.id}" title="Убрать" aria-label="Убрать файл">×</button></span>`:`<span class="pv ${x.busy?"busy":""} ${x.err?"err":""}"><img src="${x.local}" alt="">${x.busy?"<b>…</b>":""}<button data-unstage="${key}|${x.id}" title="Убрать">×</button></span>`).join("")});
  const sv=$('#sheet [data-s="save"]');if(sv&&key==="sheet")sv.disabled=stageBusy("sheet");}
const FICO='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 20h16"/></svg>';
const safeU=u=>/^https:\/\//.test(u||"")?u:"#";
function filesHtml(f){return f&&f.length?`<div class="files">${f.map(x=>`<a class="fchip" href="${esc(safeU(x.u))}?download=${encodeURIComponent(x.n||"file")}" download title="Скачать ${esc(x.n)}">${FICO}<span class="fnm">${esc(x.n)}</span><span class="fsz">${fsz(+x.s||0)}</span></a>`).join("")}</div>`:""}
function unstage(k,id){const x=(STAGE[k]||[]).find(x=>x.id===id);if(x){x.gone=true;if(x.busy&&x.x)x.x.abort()}STAGE[k]=(STAGE[k]||[]).filter(x=>x.id!==id);paintStage(k)}
function pickAny(key){const i=document.createElement("input");i.type="file";i.multiple=true;i.onchange=()=>[...i.files].forEach(f=>upFile(key,f));i.click()}
function picsHtml(p,big){return p&&p.length?`<div class="pics ${big?"big":""}">${p.map(u=>`<a href="${esc(u)}" data-lb="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" loading="lazy" alt=""></a>`).join("")}</div>`:""}
function lightbox(u){let l=$("#lb");if(!l){l=document.createElement("div");l.id="lb";l.onclick=()=>l.classList.remove("on");document.body.appendChild(l)}l.innerHTML=`<img src="${esc(u)}" alt="">`;l.classList.add("on")}
function pickFiles(key){const i=document.createElement("input");i.type="file";i.accept="image/*";i.multiple=true;i.onchange=()=>addFiles(key,i.files);i.click()}

/* ---------- previous iteration ---------- */
const PREV=window.RV_PREV||[],PBY={};PREV.forEach(c=>PBY[c.src+"/"+c.id]=c);
let CMP=ls.g(RVK+"cmp",{}); // new img id -> catalog key (per viewer)
const csrc=(c,t)=>c.u?(t?c.ut||c.u:c.u):BASE+"../"+c.src+"/"+(t?"t/":"img/")+c.id+".jpg";
const IS=(m,t)=>m.u?(t?m.ut||m.u:m.u):BASE+(t?"t/":"img/")+m.id+".jpg";
const clbl=c=>`${c.g} · ${c.var} · итерация ${c.it}`;
let CP=ls.g(RVK+"cp",{}),PVO=ls.g(RVK+"pvo",{});
const PVC=window.RV_PV||[],PVB={};PVC.forEach(p=>PVB[p.key]=p);
const pvKey=m=>PVO[m.id]||m.pv;
function cpOf(m){const c=CP[m.id]||{};if(!c.src)c.src=pvKey(m)?"pv":m.prev?"prev":PBY[CMP[m.id]]?"cmp":"pv";if(!c.mode)c.mode="over";if(c.amt==null)c.amt=50;return c}
function cpSet(id,o){CP[id]={...cpOf(BYID[id]),...o};ls.s(RVK+"cp",CP)}
function srcs(m){const r=[],p=PVB[pvKey(m)];
  if(p){r.push(["pv","Превиз"]);r.push(["bg","3D-фон"])}
  if(m.prev)r.push(["prev","Прошлая"]);
  const c=PBY[CMP[m.id]];if(c)r.push(["cmp",c.var+" · ит. "+c.it]);return r}
function tgt(m){const c=CP[m.id];if(!c||!c.on)return null;const s=cpOf(m).src,p=PVB[pvKey(m)];
  if((s==="pv"||s==="bg")&&p)return{src:BASE+"../ai-review-pv/"+p.key+(s==="pv"?"_k":"_bg")+".jpg",lbl:(s==="pv"?"Превиз":"3D-фон")+" · "+p.name+" · "+(p.it===2?"обновлённый "+p.date:"первая итерация "+p.date)};
  if(s==="prev"&&m.prev)return{src:prevSrc(m),lbl:"Прошлая · "+prevLabel(m)};
  const cc=PBY[CMP[m.id]];if(s==="cmp"&&cc)return{src:csrc(cc),lbl:(cc.ok?"✓ ":"")+clbl(cc)};return null}
const MODES=[["over","Наложить"],["wipe","Шторка"],["diff","Разница"],["side","Рядом"]];
function modeOf(m){return tgt(m)?cpOf(m).mode:"side"}
function compBtn(m){const on=CP[m.id]&&CP[m.id].on;return`<button class="cmpb compb ${on?"on":""}" data-comp="${m.id}">Композит</button>`}
function compPanel(m){const c=CP[m.id];if(!c||!c.on)return"";const o=cpOf(m),t=tgt(m),ss=srcs(m);
  return`<div class="mbar"><div class="seg">${ss.map(([k,n])=>`<button data-csrc="${k}" data-mid="${m.id}" class="${o.src===k?"on":""}">${esc(n)}</button>`).join("")}<button data-cmp="${m.id}">Другой…</button></div>
  ${t?`<div class="seg">${MODES.map(([k,n])=>`<button data-mode="${k}" data-mid="${m.id}" class="${o.mode===k?"on":""}">${n}</button>`).join("")}</div>${o.mode==="over"||o.mode==="wipe"?`<input type="range" min="0" max="100" value="${o.amt}" data-amt="${m.id}" aria-label="${o.mode==="over"?"Прозрачность":"Положение шторки"}">`:""}<div class="mlbl">${esc(t.lbl)}</div>`:`<div class="mlbl">Выберите, с чем сравнить: «Другой…»</div>`}</div>`}
function ovStyle(id){const m=BYID[id],t=tgt(m);if(!t)return"display:none";const o=cpOf(m),fit=t.fill?"object-fit:fill;":"";
  if(o.mode==="over")return fit+`opacity:${o.amt/100}`;if(o.mode==="wipe")return fit+`clip-path:inset(0 ${100-o.amt}% 0 0)`;if(o.mode==="diff")return fit+"mix-blend-mode:difference";return"display:none"}
function applyOv(id){const st=ovStyle(id),m=BYID[id],a=cpOf(m).amt;$$(`.ovl[data-ov="${id}"]`).forEach(e=>{e.style.cssText=st});$$(`.wline[data-ov="${id}"]`).forEach(e=>{e.style.left=a+"%";e.style.display=modeOf(m)==="wipe"?"block":"none"})}
function ovImgs(m){const t=tgt(m);if(!t||modeOf(m)==="side")return"";return`<img class="ovl" data-ov="${m.id}" src="${t.src}" style="${ovStyle(m.id)}" alt=""><i class="wline" data-ov="${m.id}" style="left:${cpOf(m).amt}%;display:${modeOf(m)==="wipe"?"block":"none"}"></i>`}
function sideFig(m,t){return`<div class="fig cf" data-zoom="${esc(t.src)}" style="aspect-ratio:${m.w}/${m.h}"><img src="${t.src}" loading="lazy" alt="" style="${t.fill?"object-fit:fill":""}"></div>`}
function duo(m,fig){const t=tgt(m),row=`<div class="cmprow">${compBtn(m)}</div>`;
  if(!t)return fig+row+compPanel(m);
  if(modeOf(m)!=="side")return fig.replace('alt="">','alt="">'+ovImgs(m))+row+compPanel(m);
  return`<div class="duo"><div><div class="dl">Новый</div>${fig}</div><div><div class="dl">${esc(t.lbl)}</div>${sideFig(m,t)}</div></div>`+row+compPanel(m)}
function setCmp(id,key){if(key){CMP[id]=key;cpSet(id,{on:true,src:"cmp"})}else delete CMP[id];ls.s(RVK+"cmp",CMP);paint()}
let PICK=null;
function openPick(id){PICK=id;const b=$("#appr"),m=BYID[id],cur=CMP[id];
  const card=c=>{const k=c.src+"/"+c.id;return`<button class="ai ${cur===k?"on":""}" data-pk="${esc(k)}"><img src="${csrc(c,1)}" loading="lazy" alt=""><b>${esc(c.g)}</b><span>${esc(c.var)} · итерация ${c.it}</span>${c.ok?`<span class="okt">✓ Утвердил${c.ok.length>1?"и":""}: ${esc(c.ok.join(", "))}</span>`:""}</button>`};
  $(".hd h3",b).textContent="Сравнить: "+m.g+" · "+m.var;
  const pvc=p=>`<button class="ai ${pvKey(m)===p.key?"on":""}" data-pvk="${p.key}"><img src="${BASE}../ai-review-pv/${p.key}_k.jpg" loading="lazy" alt=""><b>${esc(p.name)}</b><span>${esc(p.loc)} · ${p.it===2?"обновлённый "+p.date:"первая итерация "+p.date}</span></button>`;
  $(".grid",b).innerHTML=`<div class="gh">Превиз (микроблокинг)</div>`+PVC.slice().sort((a,b)=>b.it-a.it).map(pvc).join("")+`<div class="gh">Утверждённые</div>`+PREV.filter(c=>c.ok).map(card).join("")+[...new Set(PREV.map(c=>c.it))].sort((a,b)=>b-a).map(n=>`<div class="gh">Итерация ${n}</div>`+PREV.filter(c=>c.it===n&&!c.ok).map(card).join("")).join("");
  b.classList.add("on")}
const prevSrc=m=>/^https?:/.test(m.prev)?m.prev:BASE+(m.prev.includes("/")?"../"+m.prev:"../ai-review/img/"+m.prev)+".jpg";
const prevLabel=m=>!m.prev?"":m.prevName?m.prevName:/ai-review-r(\d)/.test(m.prev)?"итерация "+m.prev.match(/ai-review-r(\d)/)[1]:"итерация 1";
const VER={};
function setVer(id,v,scope){VER[id]=v;const m=BYID[id],old=v==="old";
  (scope?[scope]:$$(`.card[data-img="${id}"] .fig`)).forEach(f=>{const im=$("img",f);im.src=old?prevSrc(m):IS(m);f.classList.toggle("old",old);const sv=$("svg",f);if(sv)sv.style.visibility=old?"hidden":""});
  $$(`[data-sw="${id}"] [data-ver]`).forEach(b=>b.classList.toggle("on",b.dataset.ver===v))}
const CHK={ok:["✓","var(--ok)","сделано"],part:["~","var(--fix)","частично"],no:["✗","var(--no)","не сделано"],q:["?","#8b949e","проверить"]};
const PREVN={};let PREVN_LOADED=false;
async function loadPrevNotes(){const refs=IMGS.filter(m=>m.prevRef).map(m=>m.prevRef);if(!refs.length)return;
  const pids=[...new Set(refs.map(r=>r.pid))];
  try{const r=await fetch(SB.u+"?project_id=in.("+pids.join(",")+")&select=id,project_id,data",{headers:H,cache:"no-store"});const j=await r.json();
    j.forEach(x=>{const d=x.data||{};if(d.del||!(d.kind==="rv-note"||d.kind==="rv-reply")||!d.img)return;(PREVN[x.project_id+"|"+d.img]=PREVN[x.project_id+"|"+d.img]||[]).push(d)});
    PREVN_LOADED=true;paint()}catch(e){}}
function prevNotesHtml(m,open){const r=m.prevRef;if(!r)return"";const ns=(PREVN[r.pid+"|"+r.img]||[]).sort((a,b)=>a.t-b.t);
  if(!PREVN_LOADED)return"";if(!ns.length)return`<div class="chk mut" style="font-size:13px;padding:6px 0">К прошлой версии комментариев не было</div>`;
  const nm=d=>esc(typeof canon==="function"?canon(d.name):d.name);
  return`<details class="chk"${open?" open":""}><summary>Комментарии к прошлой версии: ${ns.length}</summary><ul>${ns.map(d=>`<li><b style="color:${d.kind==="rv-reply"?"var(--mut)":(V[d.tone]?V[d.tone].hex:"var(--mut)")}">${d.kind==="rv-reply"?"↳":"•"}</b><span><span class="mut">${nm(d)}:</span> ${esc(d.text||"")}${filesHtml(d.files)}</span></li>`).join("")}</ul></details>`}
function chkHtml(m,open){const c=m.check||[];if(!c.length)return prevNotesHtml(m,open);const pn=prevNotesHtml(m,false);const n={};c.forEach(([s])=>n[s]=(n[s]||0)+1);
  const sum=["ok","part","no","q"].filter(k=>n[k]).map(k=>`<span style="color:${CHK[k][1]}">${CHK[k][0]} ${n[k]}</span>`).join(" · ");
  return `<details class="chk"${open?" open":""}><summary>Прошлые правки: ${sum}</summary><ul>${c.map(([s,t])=>`<li><b style="color:${CHK[s][1]}">${CHK[s][0]}</b><span>${esc(t)}</span></li>`).join("")}</ul></details>`+pn}

/* ---------- derived ---------- */
function votes(img){return Object.values(ROWS).filter(d=>d.kind==="rv-verdict"&&d.img===img&&d.v).sort((a,b)=>a.t-b.t)}
function myVoteRow(img){return ME?Object.entries(ROWS).find(([id,d])=>d.kind==="rv-verdict"&&d.img===img&&d.uid===ME.uid):null}
function myVote(img){const r=myVoteRow(img);return r&&r[1].v||null}
function overall(img){
  const vs=votes(img);if(!vs.length)return{k:"none",c:{ok:0,fix:0,no:0},n:0};
  const c={ok:0,fix:0,no:0};vs.forEach(v=>c[v.v]++);
  const mx=Math.max(c.ok,c.fix,c.no),top=Object.keys(c).filter(k=>c[k]===mx);
  return{k:top.length>1?"split":top[0],c,n:vs.length};
}
function notes(img){return Object.entries(ROWS).filter(([id,d])=>d.kind==="rv-note"&&d.img===img&&!d.del).map(([id,d])=>({...d,id})).sort((a,b)=>a.t-b.t)}
function numbered(img){let n=0;return notes(img).map(x=>({...x,no:x.shape||x.vm?++n:0}))}
function knownNames(){const s=new Set(["Дамир","Павел","Агентство"]);Object.values(ROWS).forEach(d=>{if(d.name)s.add(canon(d.name))});if(ME&&ME.name)s.add(ME.name);return[...s]}
function rich(t){let h=esc(t);const ns=knownNames().concat(...PEOPLE.map(p=>p[1].map(a=>a[0].toUpperCase()+a.slice(1)))).sort((a,b)=>b.length-a.length);
  ns.forEach(n=>{h=h.replace(new RegExp("@"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![\\p{L}\\d])","giu"),m=>`<b class="mn${ME&&canon(m.slice(1))===ME.name?" me":""}">${m}</b>`)});return h}
function who(d){return esc(canon(d.name))+(d.role==="agency"&&canon(d.name)!=="Агентство"?' <span class="agt">агентство</span>':"")}
function mentionsMe(d){if(!ME||!ME.name||d.uid===ME.uid||d.del)return false;const t=String(d.text||"").toLowerCase(),p=PEOPLE.find(x=>x[0]===ME.name),al=[ME.name.toLowerCase()].concat(p?p[1]:[]);return al.some(a=>t.includes("@"+a))}
function replies(nid){return Object.entries(ROWS).filter(([id,d])=>d.kind==="rv-reply"&&d.note===nid&&!d.del).map(([id,d])=>({...d,id})).sort((a,b)=>a.t-b.t)}

/* ---------- identity ---------- */
function needMe(then){
  if(ME&&ME.name)return then();
  const m=$("#who");m.classList.add("on");const inp=$("input",m);inp.value="";setTimeout(()=>inp.focus(),50);
  const go=v=>{v=canon(v!=null?v:inp.value);if(!v)return inp.focus();ME={uid:(ME&&ME.uid)||rid(),name:v};ls.s(MEK,ME);m.classList.remove("on");paintMe();paint();then&&then()};
  $(".qn",m).innerHTML=["Дамир","Павел"].map(n=>`<button class="pill" data-qn="${n}">${n}</button>`).join("");
  $$("[data-qn]",m).forEach(b=>b.onclick=()=>go(b.dataset.qn));
  $(".btn.pri",m).onclick=()=>go();inp.onkeydown=e=>{if(e.key==="Enter")go()};
}
function paintMe(){const b=$("#me");if(b)b.textContent=ME&&ME.name?ME.name:"Представиться"}

/* ---------- svg of annotations ---------- */
function shapeSvg(x,W,Hh,opt={}){
  const s=x.shape;if(!s)return"";const col=V[x.tone]?V[x.tone].hex:"#f2c230";
  const P=s.pts.map(p=>[p[0]*W,p[1]*Hh]);let g="";
  const sw=opt.sw||3;
  if(s.type==="pin"){}
  else if(s.type==="draw"){g+=`<path d="M${P.map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" L")}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`}
  else if(s.type==="box"&&P.length>1){const x0=Math.min(P[0][0],P[1][0]),y0=Math.min(P[0][1],P[1][1]);g+=`<rect x="${x0}" y="${y0}" width="${Math.abs(P[1][0]-P[0][0])}" height="${Math.abs(P[1][1]-P[0][1])}" fill="${col}" fill-opacity=".08" stroke="${col}" stroke-width="${sw}" vector-effect="non-scaling-stroke" rx="4"/>`}
  else if(s.type==="arrow"&&P.length>1){const[a,b]=[P[0],P[P.length-1]];const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),L=W*.022;
    const h1=[b[0]-L*Math.cos(ang-.45),b[1]-L*Math.sin(ang-.45)],h2=[b[0]-L*Math.cos(ang+.45),b[1]-L*Math.sin(ang+.45)];
    g+=`<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]} M${h1[0]} ${h1[1]} L${b[0]} ${b[1]} L${h2[0]} ${h2[1]}" fill="none" stroke="${col}" stroke-width="${sw+1}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`}
  const r=W*(opt.big?0.017:0.026),p0=P[0];
  g+=`<g data-n="${esc(x.id)}" style="cursor:pointer"><circle cx="${p0[0]}" cy="${p0[1]}" r="${r}" fill="${col}" stroke="#000" stroke-opacity=".5" stroke-width="1" vector-effect="non-scaling-stroke"/><text x="${p0[0]}" y="${p0[1]}" text-anchor="middle" dominant-baseline="central" font-size="${r*1.15}" font-weight="700" fill="#111" font-family="-apple-system,system-ui,sans-serif">${x.no||""}</text></g>`;
  return g;
}
function overlay(img,opt={}){
  const m=BYID[img],W=1000,Hh=1000*m.h/m.w;
  return `<svg viewBox="0 0 ${W} ${Hh.toFixed(1)}" preserveAspectRatio="none">${numbered(img).filter(x=>x.shape).map(x=>shapeSvg(x,W,Hh,opt)).join("")}</svg>`;
}

/* ---------- notes list ---------- */
function noteList(img,ro){
  const ns=numbered(img);if(!ns.length)return"";
  return `<ul class="notes">${ns.map(x=>{
    const reps=replies(x.id),op=OPENR.has(x.id);
    return `<li class="note" data-id="${esc(x.id)}"><span class="num ${x.no?"":"free"}" style="${V[x.tone]?"background:"+V[x.tone].hex:""}" title="${x.no?"":"Ко всему кадру"}">${x.no||"▢"}</span><div class="tx"><span class="tl" style="color:${V[x.tone]?V[x.tone].hex:"inherit"}">${x.tone?esc(T[x.tone])+" · ":""}</span><span class="tt">${rich(x.text||"")}</span>${vmHtml(x)}${picsHtml(x.pics,ro)}${filesHtml(x.files)}<div class="meta">${who(x)} · ${fmtT(x.t)}${!ro?`<button data-rbox="${esc(x.id)}">ответить</button>`:""}${!ro&&ME&&x.uid===ME.uid?`${x.vm?`<button data-vedit="${esc(x.id)}" data-img="${esc(x.img)}">изменить маску</button>`:""}<button data-del="${esc(x.id)}">удалить</button>`:""}</div>${reps.length?`<div class="reps">${reps.map(r=>`<div class="rep"><span class="rn">${who(r)}</span> ${rich(r.text)}${picsHtml(r.pics,ro)}${filesHtml(r.files)} <span class="meta">${fmtT(r.t)}${!ro?`<button data-rbox="${esc(x.id)}" data-at="${esc(canon(r.name))}">ответить</button>`:""}${!ro&&ME&&r.uid===ME.uid?`<button data-del="${esc(r.id)}">удалить</button>`:""}</span></div>`).join("")}</div>`:""}${!ro&&op?`<div class="rbox"><input data-rin="${esc(x.id)}" placeholder="Ответ. @ — отметить человека"><button data-rsend="${esc(x.id)}">Отправить</button></div>`:""}</div></li>`}).join("")}</ul>`;
}
function whoLine(img){
  const vs=votes(img);if(!vs.length)return`<div class="who">Пока никто не оценил</div>`;
  return `<div class="who">${vs.map(v=>`<span style="margin-right:10px"><i class="d" style="background:${V[v.v].hex}"></i>${esc(v.name)}</span>`).join("")}</div>`;
}
function ovText(o){
  if(o.k==="none")return"Нет оценок";
  if(o.k==="split")return`<b style="color:var(--split)">Мнения разделились</b>`;
  return`<b style="color:${V[o.k].c}">${V[o.k].ru}</b>`;
}

/* ================= REVIEW PAGE ================= */
let FILTER="all";
function cardHtml(m){
  const o=overall(m.id),my=myVote(m.id),past=startIx()===0&&CARRY.has(m.id);
  return `<article class="card v-${o.k}${past?" past":""}" id="c-${m.id}" data-img="${m.id}">
    ${duo(m,`<div class="fig" data-open="${m.id}" style="aspect-ratio:${m.w}/${m.h}"><img src="${IS(m)}" loading="lazy" width="${m.w}" height="${m.h}" alt="">${overlay(m.id)}${m.vid?`<button class="vplay" data-vid="${m.id}" aria-label="Смотреть видео"><i></i>Видео</button>`:""}${past?`<span class="oldb">${m.vid?"Видео":"Изображение"} из прошлой волны · итерация ${numOf(m)}</span>`:""}<span class="hint">${m.vid?"Отметить на видео":"Отметить на кадре"}</span><span class="vbadge">Прошлая версия · ${prevLabel(m)}</span></div>`)}
    <div class="body">
      ${false?`<div class="vsw" data-sw="${m.id}"><button data-ver="new" class="on">Новая</button><button data-ver="old">Прошлая · ${prevLabel(m)}</button></div>`:""}
      ${past?`<div class="pg">${esc(m.g)}</div>`:newBadge(m)}<div class="row"><span class="var">${esc(m.var)}</span><span class="sp"></span><span class="ov">${ovText(o)}${o.n?` · ${o.n}`:""}</span></div>
      <div class="vb">${["ok","fix","no"].map(k=>`<button class="${k} ${my===k?"me":""}" data-v="${k}" data-img="${m.id}">${V[k].ru}<span class="c">${o.c[k]||""}</span></button>`).join("")}</div>
      ${whoLine(m.id)}
      ${chkHtml(m)}
      ${noteList(m.id)}
      <div class="add"><input placeholder="Комментарий ко всему кадру" data-free="${m.id}"><button class="clip" data-pick="c:${m.id}" title="Добавить картинку" aria-label="Добавить картинку">${PICO}</button><button class="clip" data-pickf="c:${m.id}" title="Прикрепить файл для скачивания" aria-label="Прикрепить файл">${CLIP}</button><button data-send="${m.id}">Отправить</button></div><div class="pstage" data-stage="c:${m.id}"></div>
    </div></article>`;
}
function passes(m){
  if(FILTER==="all")return true;
  if(FILTER==="mine")return !myVote(m.id);
  if(FILTER==="added")return !!m.addT;
  return overall(m.id).k===FILTER;
}
let OPENN=1,START=window.RV_START,CUR=START;const SECH={};
const startIx=()=>Math.max(0,FEED.findIndex(x=>x.n===START)),shown=()=>FEED.slice(startIx(),startIx()+OPENN);
const plur=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
const kadr=n=>n+" "+plur(n,"кадр","кадра","кадров");
const itUrl=(n,ag)=>location.origin+location.pathname+"?n="+n+(ag||AG?"&agency":"");
function titleHtml(x,first){const c={ok:0,fix:0,no:0,split:0,none:0};x.items.forEach(m=>c[overall(m.id).k]++);const rated=x.items.length-c.none,sr=sentRows(x.n),la=Math.max(0,...x.items.map(m=>m.addT||0)),add=x.items.filter(m=>m.addT).length;
  return`<header class="slide ${first?"first":""}"><div class="sn">Итерация ${x.n}</div>${x.title?`<div class="st">${esc(x.title)}</div>`:""}
  <div class="sm">${x.date?esc(x.date)+" · ":""}${(v=>[x.items.length-v?kadr(x.items.length-v):"",v?v+" видео":""].filter(Boolean).join(" и "))(x.items.filter(m=>m.vid).length)}${add?` · добавлено позже: ${add}`:""} · оценено ${rated} из ${x.items.length}${first&&carried().length?` · и ещё ${carried().length} из прошлых`:""}</div>
  <div class="sc">${["ok","fix","no"].filter(k=>c[k]).map(k=>`<span><i style="background:${V[k].hex}"></i>${V[k].ru} ${c[k]}</span>`).join("")}${c.split?`<span><i style="background:var(--split)"></i>Разделились ${c.split}</span>`:""}</div>
  ${x.intro&&first?`<p class="si">${esc(x.intro)}</p>`:""}
  <div class="strip">${x.items.slice(0,14).map(m=>`<button data-feed="go" data-id="${m.id}" title="${esc(m.g+" · "+m.var)}"><img src="${IS(m,1)}" loading="lazy" alt="${esc(m.g)}"></button>`).join("")}</div>
  <div class="sb"><button class="pill" data-feed="copy" data-u="${esc(itUrl(x.n))}">${AG?"Скопировать ссылку":"Ссылка для нас"}</button>${AG?"":`<button class="pill" data-feed="copy" data-u="${esc(itUrl(x.n,1))}" ${x.n<6?"hidden":""}>Ссылка для агентства</button>`}<a class="pill" href="summary/?n=${x.n}${AG?"&agency":""}">Сводка</a></div>
  ${AG?"":`<div class="sentinfo"><span class="mut">Оставили комментарии:</span> ${sr.length?sr.map(d=>`<span class="sent ${la>d.t?"old":""}" title="${la>d.t?"После отметки в итерацию добавили кадры":""}">${la>d.t?"↻":"✓"} ${esc(canon(d.name))} <span class="mut">${fmtT(d.t)}${la>d.t?" · есть новые кадры":""}</span></span>`).join(""):`<span class="mut">пока никто</span>`}</div>`}</header>`}
/* carry-over: frames of earlier iterations this person has not commented on yet stay at the top, under the newest ones.
   A frame leaves the list when a newer one of the same shot exists (a still never replaces a video), or when this person
   rated or commented it. Statuses and ratings of other people do not remove it.
   The set only grows while the page is open, so a card does not jump away right after a click. */
const mineRow=d=>(d.kind==="rv-verdict"&&d.v||d.kind==="rv-note"||d.kind==="rv-reply")&&!d.del&&(!ME||d.uid===ME.uid);
let CARRY=new Set(),CARRYU=null,LOADED=false;
function carry(){if(!LOADED||PAGE==="summary"||!FEED.length)return;const u=ME?ME.uid:"";if(CARRYU!==u){CARRYU=u;CARRY=new Set()}
  const seen=new Set();Object.values(ROWS).forEach(d=>{if(!mineRow(d))return;seen.add(d.img)});
  const vid={},still={};
  FEED.forEach((x,i)=>{const by={};x.items.forEach(m=>{if(m.code)(by[(m.vid?"v:":"s:")+m.code]=by[(m.vid?"v:":"s:")+m.code]||[]).push(m)});
    Object.entries(by).forEach(([k,a])=>{const v=k[0]==="v",c=k.slice(2),old=v?vid[c]:vid[c]||still[c];if(!old&&i>0)a.forEach(m=>{if(!seen.has(m.id))CARRY.add(m.id)})});
    Object.keys(by).forEach(k=>{(k[0]==="v"?vid:still)[k.slice(2)]=1})})}
const carried=()=>startIx()===0?IMGS.filter(m=>CARRY.has(m.id)):[];
const mineOn=id=>Object.values(ROWS).some(d=>d.img===id&&mineRow(d));
function secHtml(x,first){const cr=carried(),up=new Set(cr.map(m=>m.id)),mv=x.items.filter(m=>up.has(m.id)),vis=x.items.filter(m=>passes(m)&&!up.has(m.id));let h=titleHtml(x,first);
  if(mv.length)h+=`<button class="newer moved" data-feed="go" data-id="${mv[0].id}">↑ ${mv.length===x.items.length?"Все кадры":kadr(mv.length)} этой итерации наверху: ждут оценки или комментария</button>`;
  const tail=()=>{const a=first&&startIx()===0?cr.filter(passes):[];if(!a.length)return"";const left=cr.filter(m=>!mineOn(m.id)).length;
    return`<div class="bh old">Из прошлых итераций · ${left?(ME?"ждут вашей оценки или комментария: ":"ещё без комментариев: ")+left:"всё отмечено ✓"}</div><section class="grp carry"><div class="cards">${a.map(cardHtml).join("")}</div></section>`};
  if(!vis.length&&mv.length)return h+tail();
  if(!vis.length)return h+(tail()||`<div class="empty">По этому фильтру здесь ничего нет</div>`);
  const batches=[];vis.forEach(m=>{const k=m.addT||0;let b=batches.find(b=>b.k===k);if(!b)batches.push(b={k,a:[]});b.a.push(m)});
  return h+batches.map((b,i)=>{const gs=[];b.a.forEach(m=>{let g=gs.find(g=>g.g===m.g);if(!g)gs.push(g={g:m.g,a:[]});g.a.push(m)});
    return(b.k?`<div class="bh new">Новое в этой итерации · ${fmtT(b.k)}</div>`:i?`<div class="bh">Было раньше</div>`:"")+gs.map(g=>{const p=g.g.split(" · ");return`<section class="grp"><h2>${esc(p[0])} <span>${esc(p.slice(1).join(" · "))}</span></h2><div class="cards">${g.a.map(cardHtml).join("")}</div></section>`}).join("")}).join("")+tail()}
function paintReview(){
  const main=$("#list");if(!main)return;
  if(!FEED.length){main.innerHTML=`<div class="empty">${window.RV_FAIL?"Нет связи с базой. Обновите страницу.":"Итераций пока нет"}</div>`;return}
  carry();
  const cnt={all:IMGS.length,mine:0,added:0,ok:0,fix:0,no:0,split:0,none:0};IMGS.forEach(m=>{cnt[overall(m.id).k]++;if(!myVote(m.id))cnt.mine++;if(m.addT)cnt.added++});
  $("#filters").innerHTML=`<select id="jump" class="pill" aria-label="Перейти к итерации">${FEED.map(x=>`<option value="${x.n}" ${x.n===CUR?"selected":""}>Итерация ${x.n}${x.title?" · "+esc(x.title):""}</option>`).join("")}</select>`+[["all","Все"],["mine","Без моей оценки"],...(cnt.added?[["added","Добавленные позже"]]:[]),["ok","Подходит"],["fix","Доработать"],["no","Не подходит"],["split","Разделились"]].map(([k,t])=>`<button class="pill ${FILTER===k?"on":""}" data-f="${k}">${t}<span class="n">${cnt[k]}</span></button>`).join("");
  const act=document.activeElement,keep={},rk={};$$("input[data-free]").forEach(i=>{if(i.value)keep[i.dataset.free]=i.value});$$("input[data-rin]").forEach(i=>{if(i.value)rk[i.dataset.rin]=i.value});const rfoc=act&&act.dataset&&act.dataset.rin,focusId=act&&act.dataset&&act.dataset.free;
  const six=startIx(),sh=shown(),miss=window.RV_MISS?`<div class="newer">Итерации ${window.RV_MISS} нет. Показываю последнюю.</div>`:"";
  let up=$("#newer");if(!up){main.innerHTML='<div id="newer"></div><div id="secs"></div><div id="more"></div>';up=$("#newer")}
  const uh=miss+(six>0?`<button class="newer" data-feed="top">↑ Есть новее: итерация ${FEED[0].n}${FEED[0].title?" · "+esc(FEED[0].title):""}</button>`:"");if(up.dataset.h!==uh){up.dataset.h=uh;up.innerHTML=uh}
  const box=$("#secs");[...box.children].forEach(e=>{if(!sh.some(x=>x.n===+e.dataset.n)){delete SECH[e.dataset.n];e.remove()}});
  sh.forEach((x,i)=>{let e=box.querySelector(`[data-n="${x.n}"]`);if(!e){e=document.createElement("div");e.className="itsec";e.id="i"+x.n;e.dataset.n=x.n;box.appendChild(e)}
    const h=secHtml(x,!i);if(SECH[x.n]!==h){SECH[x.n]=h;e.innerHTML=h}});
  const nx=FEED[six+OPENN],m=$("#more"),mh=nx?`<button class="newer" data-feed="more">Дальше: итерация ${nx.n}${nx.title?" · "+esc(nx.title):""} ↓</button>`:`<div class="empty">Это начало истории: ${AG?"более ранних итераций нет":"итерация "+FEED[FEED.length-1].n}</div>`;if(m.dataset.h!==mh){m.dataset.h=mh;m.innerHTML=mh}
  Object.entries(keep).forEach(([k,v])=>{const i=$(`input[data-free="${k}"]`);if(i&&!i.value&&!i.dataset.sent)i.value=v});Object.keys(STAGE).forEach(paintStage);
  if(focusId&&document.activeElement!==act){const i=$(`input[data-free="${focusId}"]`);if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
  restoreR(rk,rfoc);paintSocial();requestAnimationFrame(onFeedScroll);
}
function openMore(){if(startIx()+OPENN<FEED.length){OPENN++;paint();return true}}
/* open the feed far enough to have this iteration on the page */
function reveal(n){const k=FEED.findIndex(x=>x.n===n);if(k<0)return;if(k<startIx())START=n,OPENN=1;else OPENN=Math.max(OPENN,k-startIx()+1);paint()}
function goIt(n){reveal(n);const e=$("#i"+n);if(e)scrollTo({top:n===START?0:e.getBoundingClientRect().top+scrollY-($("header.top")||{offsetHeight:0}).offsetHeight})}
function feedAct(b){const k=b.dataset.feed;
  if(k==="more"){const nx=FEED[startIx()+OPENN];if(nx)goIt(nx.n)}
  if(k==="top"){START=FEED[0].n;OPENN=1;window.RV_MISS=0;history.replaceState(null,"",location.pathname+(AG?"?agency":""));paint();scrollTo({top:0})}
  if(k==="go"){const c=document.getElementById("c-"+b.dataset.id);if(c){c.scrollIntoView({behavior:"smooth",block:"center"});c.classList.add("flash");setTimeout(()=>c.classList.remove("flash"),1600)}else toast("Кадр скрыт фильтром")}
  if(k==="copy")navigator.clipboard.writeText(b.dataset.u).then(()=>toast("Ссылка скопирована")).catch(()=>prompt("Скопируйте ссылку",b.dataset.u))}
let FSB=false;
function onFeedScroll(){if(FSB)return;FSB=true;requestAnimationFrame(()=>{FSB=false;
  const m=$("#more");if(m&&!$("#ed.on")&&m.getBoundingClientRect().top<innerHeight*1.6)openMore();
  let c=START;$$(".itsec").forEach(e=>{if(e.getBoundingClientRect().top<innerHeight*.5)c=+e.dataset.n});
  if(c!==CUR){CUR=c;const j=$("#jump");if(j)j.value=c;paintSocial()}
  const x=ITB[CUR],sm=$("h1 small");if(sm&&x)sm.textContent="итерация "+x.n+(x.title?" · "+x.title:"")})}
const rinEl=n=>$(`#vr.on input[data-rin="${n}"]`)||$(`#ed.on input[data-rin="${n}"]`)||$(`input[data-rin="${n}"]`);
function restoreR(rk,rfoc){Object.entries(rk).forEach(([k,v])=>$$(`input[data-rin="${k}"]`).forEach(i=>i.value=v));if(rfoc){const i=rinEl(rfoc);if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}}
function vote(img,v){needMe(()=>{const r=myVoteRow(img),id=r?r[0]:"rv:v:"+img+":"+ME.uid,cur=r&&r[1];
  put(id,{kind:"rv-verdict",img,uid:ME.uid,name:ME.name,v:cur&&cur.v===v?null:v,t:cur&&cur.t||Date.now()})})}
function addNote(img,text,shape,tone,pics,files){needMe(()=>{const d={kind:"rv-note",img,uid:ME.uid,name:ME.name,text,shape:shape||null,tone:tone||null};if(pics&&pics.length)d.pics=pics;if(files&&files.length)d.files=files;put("rv:n:"+rid(),d)})}
function del(id){const d=ROWS[id];if(!d)return;if(!confirm("Удалить комментарий?"))return;put(id,{...d,del:true})}
function reply(nid){needMe(()=>{const n=ROWS[nid];if(!n)return;if(ED.img!==n.img)openEd(n.img);openReply(nid)})}

document.addEventListener("input",e=>{const id=e.target.dataset&&e.target.dataset.amt;if(!id)return;cpSet(id,{amt:+e.target.value});$$(`[data-amt="${id}"]`).forEach(x=>{if(x!==e.target)x.value=e.target.value});applyOv(id)});
function sendReply(nid){const i=rinEl(nid);const v=i&&i.value.trim();if(!v){i&&i.focus();return}
  const n=ROWS[nid];if(!n)return;needMe(()=>{$$(`input[data-rin="${nid}"]`).forEach(x=>x.value="");OPENR.delete(nid);put("rv:r:"+rid(),{kind:"rv-reply",note:nid,img:n.img,uid:ME.uid,name:ME.name,text:v});toast("Ответ отправлен")})}
document.addEventListener("keydown",e=>{const t=e.target;if(t.dataset&&t.dataset.rin&&e.key==="Enter"&&!MNL.on){e.preventDefault();sendReply(t.dataset.rin)}});
/* ---- @mentions autocomplete ---- */
const MNL={on:false,el:null,t:null,q:""};
function mnBox(){if(!MNL.el){MNL.el=document.createElement("div");MNL.el.id="mnl";document.body.appendChild(MNL.el);MNL.el.addEventListener("mousedown",e=>{const b=e.target.closest("[data-mn]");if(b){e.preventDefault();pickMn(b.dataset.mn)}})}return MNL.el}
function pickMn(n){const t=MNL.t;if(!t)return;const p=t.selectionStart,v=t.value,a=v.slice(0,p).replace(/@[\p{L}\w.-]*$/u,"@"+n+" ");t.value=a+v.slice(p);t.setSelectionRange(a.length,a.length);t.focus();hideMn()}
function hideMn(){MNL.on=false;if(MNL.el)MNL.el.style.display="none"}
document.addEventListener("input",e=>{const t=e.target;if(!(t.matches&&t.matches("textarea,input[type=text],input:not([type])")))return;
  const m=t.value.slice(0,t.selectionStart).match(/(?:^|\s)@([\p{L}\w.-]*)$/u);if(!m){hideMn();return}
  const q=m[1].toLowerCase(),ns=knownNames().filter(n=>n!==(ME&&ME.name)&&(n.toLowerCase().startsWith(q)||(PEOPLE.find(p=>p[0]===n)||[0,[]])[1].some(a=>a.startsWith(q))));if(!ns.length){hideMn();return}
  const b=mnBox(),r=t.getBoundingClientRect();b.innerHTML=ns.map((n,k)=>`<button data-mn="${esc(n)}" class="${k?"":"on"}">@${esc(n)}</button>`).join("");
  b.style.display="block";b.style.left=Math.min(r.left,innerWidth-200)+"px";const up=r.bottom+180>innerHeight;b.style.top=(up?r.top-b.offsetHeight-4:r.bottom+4)+"px";MNL.on=true;MNL.t=t});
document.addEventListener("keydown",e=>{if(!MNL.on)return;if(e.key==="Escape"){hideMn();return}if(e.key==="Enter"||e.key==="Tab"){const f=MNL.el.querySelector("button");if(f){e.preventDefault();e.stopPropagation();pickMn(f.dataset.mn)}}},true);
document.addEventListener("focusout",()=>setTimeout(()=>{if(!document.activeElement||!document.activeElement.matches("textarea,input"))hideMn()},150));
/* ---- who has finished commenting ---- */
// frames added to an iteration after it was published: addT = epoch ms
function mySent(n){return ME?Object.entries(ROWS).filter(([id,d])=>d.kind==="rv-sent"&&!d.del&&d.uid===ME.uid&&numOf(d)===n).sort((a,b)=>b[1].t-a[1].t)[0]:null}
function newBadge(m){if(!m.addT)return m.nw?`<div class="nwb">${esc(m.nw)}</div>`:"";
  const ms=mySent(m.n),st=ms?ms[1].t:0,after=st&&m.addT>st;return`<div class="nwb ${after?"hot":""}">${after?"Новый — добавлен после вашей отметки":"Добавлен позже"} · ${fmtT(m.addT)}</div>`}
function sentRows(n){return Object.values(ROWS).filter(d=>d.kind==="rv-sent"&&!d.del&&numOf(d)===n).sort((a,b)=>b.t-a.t)}
function markSent(){needMe(()=>{const n=CUR,r=mySent(n),id=r?r[0]:"rv:sent:it"+n+":"+ME.uid,cur=r&&r[1];if(cur&&!confirm("Отметка уже стоит ("+fmtT(cur.u||cur.t)+"). Обновить время — вы дописали ещё?"))return;
  put(id,{kind:"rv-sent",n,uid:ME.uid,name:ME.name,t:Date.now()});toast("Отмечено: комментарии к итерации "+n+" оставлены")})}
let MNI=0;
function myMentions(){return Object.entries(ROWS).filter(([id,d])=>(d.kind==="rv-note"||d.kind==="rv-reply")&&mentionsMe(d)).map(([id,d])=>({id,...d})).sort((a,b)=>b.t-a.t)}
function nextMention(){const a=myMentions();if(!a.length)return;const d=a[MNI++%a.length];if(FILTER!=="all")FILTER="all";if(d.img)reveal(numOf(d));const c=document.getElementById("c-"+d.img);if(c){c.scrollIntoView({behavior:"smooth",block:"center"});c.classList.add("flash");setTimeout(()=>c.classList.remove("flash"),1600)}}
function paintSocial(){
  const x=ITB[CUR];if(!x)return;const r=mySent(CUR),mine=r&&r[1],fresh=mine?x.items.filter(m=>m.addT>mine.t).length:0;
  const bar=$("#sentbar"),h=fresh?`<button class="sbtn" data-sent>Итерация ${CUR}: добавили ${kadr(fresh)} — я посмотрел<small>Отметьте, когда оставите комментарии к новым</small></button>`:mine?`<button class="sbtn done" data-sent>✓ Итерация ${CUR}: комментарии оставлены · ${fmtT(mine.t)}<small>Дописали ещё — нажмите снова</small></button>`:`<button class="sbtn" data-sent>${AG?"Комментарии отправлены":"Я оставил комментарии"} · итерация ${CUR}<small>Нажмите, когда закончите с этой итерацией</small></button>`;
  if(bar&&bar.dataset.h!==h){bar.dataset.h=h;bar.innerHTML=h}
  const mb=$("#mnb");if(mb){const n=myMentions().length;mb.hidden=!n;mb.textContent="@ "+n;mb.title="Вас отметили: "+n}
}
function bindReview(){
  document.addEventListener("click",e=>{const b=e.target.closest("[data-pickf]");if(b)pickAny(b.dataset.pickf)});
  addEventListener("beforeunload",e=>{if(Object.keys(STAGE).some(stageBusy)){e.preventDefault();e.returnValue=""}});
  document.addEventListener("click",e=>{
    const vb=e.target.closest("[data-vid]");if(vb){openVid(vb.dataset.vid);return}
    const vg=e.target.closest("[data-vgo]");if(vg&&PAGE!=="summary"){if(VR.id===vg.dataset.img){const n=vnotes().find(n=>n.id===vg.dataset.vgo);if(n)vrShow(n)}else openVid(vg.dataset.img,vg.dataset.vgo);return}
    const ve=e.target.closest("[data-vedit]");if(ve){if(VR.id!==ve.dataset.img)openVid(ve.dataset.img);ve.dataset.nid=ve.dataset.vedit;const v=vel(),go=()=>vrAct("edit",ve);v.readyState>0?go():v.addEventListener("loadedmetadata",()=>setTimeout(go,0),{once:true});return}
    const ff=e.target.closest("[data-feed]");if(ff){feedAct(ff);return}
    const sv=e.target.closest("[data-sw] [data-ver]");if(sv){const id=sv.closest("[data-sw]").dataset.sw;if(e.target.closest("#ed")){ED.old=sv.dataset.ver==="old";paintEd();}else setVer(id,sv.dataset.ver);return}
    const rb=e.target.closest("[data-rbox]");if(rb){const nid=rb.dataset.rbox;needMe(()=>{OPENR.add(nid);paint();const i=rinEl(nid);if(i){if(rb.dataset.at&&rb.dataset.at!==ME.name&&!i.value)i.value="@"+rb.dataset.at+" ";i.focus();i.setSelectionRange(i.value.length,i.value.length)}});return}
    const rs=e.target.closest("[data-rsend]");if(rs){sendReply(rs.dataset.rsend);return}
    const mnb=e.target.closest("#mnb");if(mnb){nextMention();return}
    const sb=e.target.closest("[data-sent]");if(sb){markSent();return}
    const cpb=e.target.closest("[data-comp]");if(cpb){const id=cpb.dataset.comp;cpSet(id,{on:!(CP[id]&&CP[id].on)});ED.old=false;paint();return}
    const csb=e.target.closest("[data-csrc]");if(csb){cpSet(csb.dataset.mid,{src:csb.dataset.csrc});paint();return}
    const pvb=e.target.closest("[data-pvk]");if(pvb){PVO[PICK]=pvb.dataset.pvk;ls.s(RVK+"pvo",PVO);cpSet(PICK,{on:true,src:"pv"});$("#appr").classList.remove("on");paint();return}
    const mb=e.target.closest("[data-mode]");if(mb){cpSet(mb.dataset.mid,{mode:mb.dataset.mode});ED.old=false;paint();return}
    const cb=e.target.closest("[data-cmp]");if(cb){openPick(cb.dataset.cmp);return}
    const ub=e.target.closest("[data-uncmp]");if(ub){setCmp(ub.dataset.uncmp,null);return}
    const pk=e.target.closest("[data-pk]");if(pk){$("#appr").classList.remove("on");setCmp(PICK,pk.dataset.pk);return}
    if(e.target.closest("#appr .x")||e.target.id==="appr"){$("#appr").classList.remove("on");return}
    const zm=e.target.closest("[data-zoom]");if(zm){const z=$("#zoom");$("img",z).src=zm.dataset.zoom;z.classList.add("on");return}
    if(e.target.closest("#zoom")){$("#zoom").classList.remove("on");return}
    const t=e.target.closest("[data-f],[data-v],[data-open],[data-send],[data-del],[data-rep],[data-pick],[data-unstage],[data-lb],#me");if(!t)return;
    if(t.id==="me"){if(AG)return;ME=ME||{uid:rid()};const n=prompt("Ваше имя (Дамир, Павел или своё)",ME.name||"");if(n&&n.trim()){ME.name=canon(n);ls.s(MEK,ME);paintMe();paint()}return}
    if(t.dataset.f){FILTER=t.dataset.f;paint();goIt(CUR);return}
    if(t.dataset.v){if(e.target.closest("#ed"))return;vote(t.dataset.img,t.dataset.v);return}
    if(t.dataset.open){openEd(t.dataset.open);return}
    if(t.dataset.send){const k="c:"+t.dataset.send,i=$(`input[data-free="${t.dataset.send}"]`);const v=i.value.trim(),p=stageUrls(k),fl=stageFiles(k);if(stageBusy(k))return toast("Ещё загружается, секунду");if(!v&&!p.length&&!fl.length)return i.focus();i.value="";clearStage(k);addNote(t.dataset.send,v,null,null,p,fl);return}
    if(t.dataset.pick){pickFiles(t.dataset.pick);return}
    if(t.dataset.unstage){const[k,id]=t.dataset.unstage.split("|");unstage(k,id);return}
    if(t.dataset.lb){e.preventDefault();lightbox(t.dataset.lb);return}
    if(t.dataset.del){del(t.dataset.del);return}
    if(t.dataset.rep){reply(t.dataset.rep);return}
  });
  document.addEventListener("paste",e=>{const fs=[...(e.clipboardData&&e.clipboardData.files||[])];if(!fs.length)return;
    const t=e.target;let k=null;if(t.closest&&t.closest("#sheet"))k="sheet";else if(t.closest&&t.closest("#edside"))k="side";else if(t.closest&&t.closest("#vr"))k="vr";else if(t.dataset&&t.dataset.free)k="c:"+t.dataset.free;if(!k)return;e.preventDefault();addFiles(k,fs)});
  document.addEventListener("dragover",e=>{if(e.target.closest&&e.target.closest("#sheet,.card .body,#edside,#vr"))e.preventDefault()});
  document.addEventListener("drop",e=>{const z=e.target.closest&&e.target.closest("#sheet,.card,#edside,#vr");if(!z)return;e.preventDefault();const k=z.id==="sheet"?"sheet":z.id==="edside"?"side":z.id==="vr"?"vr":"c:"+z.dataset.img;addFiles(k,e.dataTransfer.files)});
  document.addEventListener("keydown",e=>{const i=e.target;if(i.dataset&&i.dataset.free&&e.key==="Enter"){e.preventDefault();$(`button[data-send="${i.dataset.free}"]`).click()}});
  bindEd();
}

/* ---------- editor ---------- */
/* the stylesheet can come from a cache one release behind this script (buttons then turn white): load it again */
const CSSV="1798112000";function cssOk(){return getComputedStyle(document.documentElement).getPropertyValue("--rvv").includes(CSSV)}
(function fresh(n){if(cssOk()||n>5)return;const o=document.querySelector('link[href*="rv.css"]');if(!o)return;const l=document.createElement("link");l.rel="stylesheet";l.href=o.href.split("?")[0]+"?v="+CSSV+"&t="+Date.now();l.onload=()=>{if(!cssOk())setTimeout(()=>fresh(n+1),15000);if(ED.img)fitEd();if(VR.id)vrFit()};document.head.appendChild(l)})(0);
/* ---- moving between frames and videos inside the viewer: same order as the cards on the page ---- */
const COARSE=matchMedia("(pointer:coarse)").matches;
const seqIds=()=>$$("#secs .card").map(e=>e.dataset.img);
function posOf(id){const c=document.getElementById("c-"+id),L=c&&c.closest(".itsec")?$$(".card",c.closest(".itsec")).map(e=>e.dataset.img):ITB[BYID[id].n].items.map(m=>m.id);return`${L.indexOf(id)+1} из ${L.length}`}
function nav(d){const cur=VR.id||ED.img;if(!cur)return;let L=seqIds();if(!L.includes(cur))L=ITB[BYID[cur].n].items.map(m=>m.id);let n=L[L.indexOf(cur)+d];
  if(!n&&d>0&&openMore()){L=seqIds();n=L[L.indexOf(cur)+1]}
  if(!n)return toast(d>0?"Это последний кадр":"Это первый кадр");
  if(!(VR.id?vrLeave("Перейти к другому кадру"):edLeave("Перейти к другому кадру")))return;
  if(BYID[n].vid){$("#ed").classList.remove("on");ED.img=null;openVid(n)}else{if(VR.id||$("#vr.on")){$("#vr").classList.remove("on");VR.id=null}openEd(n)}
  const f=$(BYID[n].vid?"#vr .vfr":"#ed .frame");f.style.transform="";f.classList.remove("inl","inr");void f.offsetWidth;f.classList.add(d>0?"inr":"inl")}
const navRow=k=>`<div class="nrow"><button data-${k}="prev"><b>‹</b> Назад</button><button class="mk" data-${k}="mark"></button><button data-${k}="next">Дальше <b>›</b></button></div>`;
/* swipe left or right = next or previous; works only while nothing is being marked, so a swipe never draws */
function swipe(st,fr,busy,tap){let g=null;
  /* while marking, the browser must not treat a quick stroke as a scroll: it would swallow the next tap */
  ["touchstart","touchmove"].forEach(n=>fr.addEventListener(n,e=>{if(fr.classList.contains("mk")&&e.cancelable)e.preventDefault()},{passive:false}));
  st.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"||!e.isPrimary||busy()||e.target.closest("button,.pop"))return;g={x:e.clientX,y:e.clientY,id:e.pointerId,e};fr.classList.remove("inl","inr")});
  st.addEventListener("pointermove",e=>{if(!g||e.pointerId!==g.id)return;const x=e.clientX-g.x,y=e.clientY-g.y;if(!g.on&&Math.abs(x)>8&&Math.abs(x)>Math.abs(y))g.on=1;if(g.on)fr.style.transform=`translateX(${x}px)`});
  st.addEventListener("pointerup",e=>{if(!g||e.pointerId!==g.id)return;const x=e.clientX-g.x,y=e.clientY-g.y;g=null;fr.style.transform="";if(Math.abs(x)>45&&Math.abs(x)>1.2*Math.abs(y))nav(x<0?1:-1);else if(Math.hypot(x,y)<9)tap(e)});
  st.addEventListener("pointercancel",()=>{g=null;fr.style.transform=""});
  let acc=0,lock=0,tm=0;st.addEventListener("wheel",e=>{if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();clearTimeout(tm);tm=setTimeout(()=>{acc=0;lock=0},180);if(lock||busy())return;acc+=e.deltaX;if(Math.abs(acc)>90){lock=1;nav(acc>0?1:-1)}},{passive:false})}
const ED={mark:false,img:null,tool:ls.g("rv.tool","pin"),tone:ls.g(RVK+"tone","fix"),draft:null,drawing:false};
const PICO='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5L6 20"/></svg>';
const CLIP='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5l-8.6 8.6a5.5 5.5 0 01-7.8-7.8l9.2-9.2a3.7 3.7 0 015.2 5.2l-9.2 9.2a1.8 1.8 0 01-2.6-2.6l8.5-8.5"/></svg>';
const ICON={pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="4"/><path d="M12 14v7"/></svg>',
 draw:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 17c3-6 6 2 9-4s5-6 9-3"/></svg>',
 box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="6" width="16" height="12" rx="2"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L19 5M10 5h9v9"/></svg>'};
const TOOLN={pin:"Точка",draw:"Кисть",box:"Рамка",arrow:"Стрелка"};
function openEd(img){if(BYID[img].vid)return openVid(img);ED.img=img;ED.old=false;ED.mark=false;const fr0=$("#ed .frame");if(fr0)fr0.classList.remove("old");$("#ed").classList.add("on");document.body.style.overflow="hidden";paintEd();history.replaceState(null,"","#"+img)}
function edLeave(w){const ta=$("#edtxt");if(ta&&(ta.value.trim()||stageAny("side"))&&!confirm("Общий комментарий не отправлен. "+w+" без него?"))return false;if(ta)ta.value="";clearStage("side");ED.mark=false;cancelDraft();return true}
function closeEd(){if(!edLeave("Закрыть"))return;$("#ed").classList.remove("on");document.body.style.overflow="";cancelDraft();history.replaceState(null,"",location.pathname+location.search);const c=document.getElementById("c-"+ED.img);ED.img=null;if(c)c.scrollIntoView({block:"center"})}
const stepEd=nav;
function paintEd(){
  if(!ED.img)return;const m=BYID[ED.img],o=overall(m.id),my=myVote(m.id);
  $("#ed .t").innerHTML=`${esc(m.g)} <span>· ${esc(m.var)} · итерация ${m.n} · ${posOf(m.id)}</span>`;
  $("#ed .frame").classList.toggle("mk",ED.mark);const mb=$("#ed .nrow .mk");if(mb){mb.textContent=ED.mark?"Не отмечать":"Отметить место";mb.classList.toggle("on",ED.mark)}
  $("#tools").innerHTML=Object.keys(ICON).map(k=>`<button class="tool ${ED.tool===k&&(!COARSE||ED.mark)?"on":""}" data-tool="${k}" title="${TOOLN[k]}">${ICON[k]}<span class="tn">${TOOLN[k]}</span></button>`).join("")+
   `<span class="sep"></span>`+Object.keys(V).map(k=>`<button class="tone ${ED.tone===k?"on":""}" data-tone="${k}" title="${T[k]}"><i style="background:${V[k].hex}"></i></button>`).join("")+`<span class="ntxt" style="color:${V[ED.tone].hex};font-size:13px;margin-left:4px">${T[ED.tone]}</span>`;
  const fr=$("#ed .frame"),img=$("img",fr);
  const want=ED.old&&m.prev?prevSrc(m):IS(m);
  if(img.dataset.src!==want){img.dataset.src=want;img.dataset.id=m.id;img.src=want;img.onload=fitEd}
  let ov=$(".ovl",fr);if(!ov){ov=document.createElement("img");ov.className="ovl";ov.alt="";img.after(ov);const wl=document.createElement("i");wl.className="wline";ov.after(wl)}
  const tg=tgt(m),useOv=tg&&modeOf(m)!=="side";ov.dataset.ov=m.id;$(".wline",fr).dataset.ov=m.id;
  if(useOv){if(ov.dataset.src!==tg.src){ov.dataset.src=tg.src;ov.src=tg.src}}else{ov.removeAttribute("src");ov.dataset.src=""}
  applyOv(m.id);if(!useOv){ov.style.display="none";$(".wline",fr).style.display="none"}
  fr.classList.toggle("old",!!(ED.old&&m.prev));const vb2=$("#edvb2");if(vb2&&m.prev)vb2.textContent="Прошлая версия · "+prevLabel(m);$("svg",fr).style.visibility=ED.old?"hidden":"";
  const W=1000,Hh=1000*m.h/m.w;
  let s=numbered(m.id).filter(x=>x.shape).map(x=>shapeSvg(x,W,Hh,{big:1})).join("");
  if(ED.draft)s+=shapeSvg({shape:ED.draft,tone:ED.tone,no:"+",id:"draft"},W,Hh,{big:1});
  const svg=$("svg",fr);svg.setAttribute("viewBox",`0 0 ${W} ${Hh.toFixed(1)}`);svg.innerHTML=s;
  $("#edvb").innerHTML=["ok","fix","no"].map(k=>`<button class="${k} ${my===k?"me":""}" data-ev="${k}">${V[k].ru}<span class="c">${o.c[k]||""}</span></button>`).join("");
  const cc=PBY[CMP[m.id]];
  const tt=tgt(m);
  const ck=$("#edchk");if(ck)ck.innerHTML=(tt&&modeOf(m)==="side"?`<div class="edcmp"><div class="dl">${esc(tt.lbl)}</div>${sideFig(m,tt)}</div>`:"")+`<div class="cmprow" style="margin:0 0 4px">${compBtn(m)}</div>`+compPanel(m)+'<div style="height:12px"></div>'+chkHtml(m,true);
  ED.ftone=ED.ftone||ls.g("rv.ftone","fix");
  $("#edtone").innerHTML=Object.keys(V).map(k=>`<button class="ft ${ED.ftone===k?"on":""}" data-ftone="${k}" style="--c:${V[k].hex}">${T[k]}</button>`).join("");
  const ns=numbered(m.id);$("#edn").textContent=ns.length?`Комментарии · ${ns.length}`:"Комментариев пока нет";
  if(!$("#edlist").contains(document.activeElement))$("#edlist").innerHTML=noteList(m.id)||`<div class="who" style="margin-top:6px">Точку, кисть, рамку или стрелку ставьте прямо на картинке.${COARSE?" Сначала нажмите «Отметить место».":""}</div>`;
  fitEd();
}
function fitEd(){const st=$("#ed .stage"),fr=$("#ed .frame"),img=$("img",fr),m=BYID[ED.img];if(!m)return;
  const mob=innerWidth<=820,aw=st.clientWidth-(mob?16:20),ah=mob?innerHeight*.5:st.clientHeight-20,ar=m.w/m.h;let w=aw,h=w/ar;if(h>ah){h=ah;w=h*ar}
  fr.style.width=w+"px";fr.style.height=h+"px";img.style.width=w+"px";img.style.height=h+"px"}
function sendSide(){const ta=$("#edtxt"),v=ta.value.trim(),p=stageUrls("side"),fl=stageFiles("side");if(stageBusy("side"))return toast("Ещё загружается, секунду");if(!v&&!p.length&&!fl.length)return ta.focus();
  addNote(ED.img,v,null,ED.ftone,p,fl);ta.value="";clearStage("side");toast("Комментарий сохранён")}
function openWhole(){if(ED.drawing)return;ED.draft=null;ED.whole=true;$("#pop").style.display="none";$("#sheet").classList.add("on");sheetTitle();const ta=$("#sheet textarea");ta.value="";setTimeout(()=>ta.focus(),30)}
function openReply(nid){if(ED.drawing)return;const x=numbered(ED.img).find(n=>n.id===nid);if(!x)return;ED.draft=null;ED.whole=false;ED.replyTo=nid;$("#pop").style.display="none";
  $("#sheet").classList.add("on");sheetTitle();const ta=$("#sheet textarea");ta.value="";setTimeout(()=>ta.focus(),30)}
function sheetTitle(){if(ED.replyTo){const x=numbered(ED.img).find(n=>n.id===ED.replyTo)||{};$("#sheet .tl").innerHTML=`<b>Дополнение к ${x.no?"№"+x.no:"комментарию"}</b> <span style="color:var(--mut)">· ${esc((x.text||"").slice(0,90))}</span>`;return}
  $("#sheet .tl").innerHTML=ED.whole?`<b>Весь кадр</b> · ${Object.keys(V).map(k=>`<button class="tone sm ${ED.tone===k?"on":""}" data-stone="${k}" title="${T[k]}"><i style="background:${V[k].hex}"></i></button>`).join("")} <b style="color:${V[ED.tone].hex}">${T[ED.tone]}</b> — что и почему`:`<b style="color:${V[ED.tone].hex}">${T[ED.tone]}</b> — что здесь и почему`}
function cancelDraft(){ED.draft=null;ED.whole=false;ED.replyTo=null;ED.drawing=false;$("#sheet").classList.remove("on");$("#pop").style.display="none";if(ED.img)paintEd()}
function bindEd(){
  const fr=$("#ed .frame");
  const pt=e=>{const r=fr.getBoundingClientRect();return[Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))]};
  $("#ed .stage").insertAdjacentHTML("afterend",navRow("x"));
  swipe($("#ed .stage"),fr,()=>ED.mark||ED.drawing||$("#sheet").classList.contains("on"),e=>{const hit=e.target.closest("g[data-n]");if(hit&&hit.dataset.n!=="draft")showPop(hit.dataset.n,e);else $("#pop").style.display="none"});
  fr.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"&&!ED.mark)return;
    const hit=e.target.closest("g[data-n]");
    if(hit&&hit.dataset.n!=="draft"){showPop(hit.dataset.n,e);return}
    if($("#pop").style.display==="block"){$("#pop").style.display="none";return}
    if($("#sheet").classList.contains("on"))return;
    e.preventDefault();fr.setPointerCapture(e.pointerId);$("#pop").style.display="none";
    if(ED.old){toast("Отметки ставятся на новой версии — переключитесь на «Новая»");return}
    const p=pt(e);ED.replyTo=null;ED.drawing=true;ED.draft={type:ED.tool,pts:[p,p]};if(ED.tool==="pin"||ED.tool==="draw")ED.draft.pts=[p];paintEd();
  });
  fr.addEventListener("pointermove",e=>{if(!ED.drawing)return;const p=pt(e),d=ED.draft;
    if(d.type==="draw"){const l=d.pts[d.pts.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])>.004)d.pts.push(p)}
    else if(d.type!=="pin")d.pts[1]=p;paintEd()});
  const up=()=>{if(!ED.drawing)return;ED.drawing=false;ED.mark=false;const d=ED.draft;
    if((d.type==="box"||d.type==="arrow")&&Math.hypot(d.pts[1][0]-d.pts[0][0],d.pts[1][1]-d.pts[0][1])<.01){d.type="pin";d.pts=[d.pts[0]]}
    if(d.type==="draw"&&d.pts.length<3){d.type="pin";d.pts=[d.pts[0]]}
    d.pts=d.pts.map(p=>[+p[0].toFixed(4),+p[1].toFixed(4)]);paintEd();
    ED.whole=false;$("#sheet").classList.add("on");sheetTitle();const ta=$("#sheet textarea");ta.value="";setTimeout(()=>ta.focus(),30)};
  fr.addEventListener("pointerup",up);fr.addEventListener("pointercancel",up);
  $("#ed").addEventListener("click",e=>{const lb=e.target.closest("[data-lb]");if(lb){e.preventDefault();lightbox(lb.dataset.lb);return}
    const ad=e.target.closest("[data-add]");if(ad){reply(ad.dataset.add);return}
    const ft=e.target.closest("[data-ftone]");if(ft){ED.ftone=ft.dataset.ftone;ls.s("rv.ftone",ED.ftone);paintEd();return}
    const sd=e.target.closest("[data-side]");if(sd){if(sd.dataset.side==="pick")return pickFiles("side");sendSide();return}
    const t=e.target.closest("[data-tool],[data-tone],[data-ev],[data-x]");if(!t)return;
    if(t.dataset.x==="mark"){ED.mark=!ED.mark;paintEd();if(ED.mark)toast(({pin:"Коснитесь нужного места",draw:"Обведите место пальцем",box:"Растяните рамку",arrow:"Проведите стрелку"})[ED.tool]);return}
    if(t.dataset.tool){ED.tool=t.dataset.tool;if(COARSE)ED.mark=true;ls.s("rv.tool",ED.tool);paintEd()}
    if(t.dataset.tone){ED.tone=t.dataset.tone;ls.s(RVK+"tone",ED.tone);paintEd()}
    if(t.dataset.ev)vote(ED.img,t.dataset.ev);
    if(t.dataset.x==="close")closeEd();if(t.dataset.x==="prev")stepEd(-1);if(t.dataset.x==="next")stepEd(1);
  });
  $("#sheet").addEventListener("click",e=>{const us=e.target.closest("[data-unstage]");if(us){const[k,id]=us.dataset.unstage.split("|");unstage(k,id);return}
    const st=e.target.closest("[data-stone]");if(st){ED.tone=st.dataset.stone;ls.s(RVK+"tone",ED.tone);sheetTitle();paintEd();$("#sheet textarea").focus();return}
    const t=e.target.closest("[data-s]");if(!t)return;
    if(t.dataset.s==="pick")return pickFiles("sheet");
    if(t.dataset.s==="cancel"){clearStage("sheet");return cancelDraft()}
    if(stageBusy("sheet"))return toast("Ещё загружается, секунду");
    const txt=$("#sheet textarea").value.trim(),pics=stageUrls("sheet"),fl=stageFiles("sheet");if(!txt&&!pics.length&&!fl.length){$("#sheet textarea").focus();return}
    if(ED.replyTo){const nid=ED.replyTo;ED.replyTo=null;$("#sheet").classList.remove("on");needMe(()=>{const d={kind:"rv-reply",note:nid,img:ED.img,uid:ME.uid,name:ME.name,text:txt};if(pics.length)d.pics=pics;if(fl.length)d.files=fl;put("rv:r:"+rid(),d)});clearStage("sheet");paintEd();toast("Дополнение сохранено");return}
    const d=ED.whole?null:ED.draft;ED.draft=null;ED.whole=false;$("#sheet").classList.remove("on");addNote(ED.img,txt,d,ED.tone,pics,fl);clearStage("sheet");paintEd();toast("Комментарий сохранён")});
  $("#edtxt").addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.metaKey||e.ctrlKey)){e.preventDefault();sendSide()}});
  $("#sheet textarea").addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.metaKey||e.ctrlKey))$('#sheet [data-s="save"]').click()});
  document.addEventListener("keydown",e=>{if(!ED.img||/INPUT|TEXTAREA/.test(e.target.tagName))return;
    if(e.key==="Escape")closeEd();if(e.key==="ArrowLeft")stepEd(-1);if(e.key==="ArrowRight")stepEd(1);
    if(e.key==="c"||e.key==="с"){e.preventDefault();$("#edtxt").focus();return}
    const k={p:"pin",b:"draw",r:"box",a:"arrow","1":"ok","2":"fix","3":"no"}[e.key];if(k){if(V[k]){ED.tone=k;ls.s(RVK+"tone",k)}else{ED.tool=k;ls.s("rv.tool",k)}paintEd()}});
  addEventListener("resize",fitEd);
  // swipe between images (two fingers would conflict; only when not drawing: use nav buttons on touch)
}
function showPop(nid,e){const x=numbered(ED.img).find(n=>n.id===nid);if(!x)return;const p=$("#pop"),st=$("#ed .stage").getBoundingClientRect();
  p.innerHTML=`<b style="color:${V[x.tone].hex}">${x.no}. ${T[x.tone]}</b> — ${esc(x.text)}${picsHtml(x.pics)}${filesHtml(x.files)}<div style="color:var(--mut);font-size:12px;margin-top:3px">${esc(x.name)}</div>`+replies(x.id).map(r=>`<div style="font-size:12.5px;margin-top:3px">↳ ${esc(r.text)}${picsHtml(r.pics)}${filesHtml(r.files)} <span style="color:var(--mut)">— ${esc(r.name)}</span></div>`).join("")+`<button class="addb" data-add="${esc(x.id)}">Дополнить</button>`;
  p.style.display="block";const l=Math.min(e.clientX-st.left+12,st.width-290);p.style.left=Math.max(6,l)+"px";p.style.top=Math.min(e.clientY-st.top+12,st.height-120)+"px";
  const r=p.getBoundingClientRect();if(r.bottom>st.bottom-4)p.style.top=Math.max(6,st.height-r.height-6)+"px"}

/* ---------- video review: masks with keyframes ----------
   note.vm = {type:lasso|box|oval|pin, q:[[dx,dy]…] offsets from the mask centre, k:[{t,x,y,sx,sy}…], a:in, b:out}
   all coordinates are fractions of the frame, times are seconds; between keys the mask moves linearly */
const VR={mark:false,id:null,d:null,tool:ls.g("rvf.vtool","lasso"),tone:"fix",edit:null,drag:null,rate:1,sel:null,raf:0};
const VTOOL={lasso:["Обвести",'<path d="M7 17c-3-1-4-4-3-7 2-5 12-6 15-2 3 5-3 9-9 9-2 0-3 1-2 3"/>'],box:["Рамка",'<rect x="4" y="6" width="16" height="12" rx="2"/>'],oval:["Овал",'<ellipse cx="12" cy="12" rx="9" ry="6.5"/>'],pin:["Точка",'<circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r="8.5" stroke-dasharray="2 4"/>']};
const vsvg=p=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const vm=()=>BYID[VR.id],vfps=()=>(vm()&&vm().fps)||25,vel=()=>$("#vr video"),vdur=()=>{const v=vel();return v&&isFinite(v.duration)&&v.duration||(vm()&&vm().dur)||1};
const vlast=()=>Math.max(0,vdur()-1/vfps());                                   // time of the last frame
const vsnap=t=>clamp(Math.round(t*vfps()),0,Math.round(vlast()*vfps()))/vfps(); // to a whole frame
const vnow=()=>{const v=vel();return v?clamp(Math.floor(v.currentTime*vfps()+.01)/vfps(),0,vlast()):0};
const vfmt=t=>t.toFixed(2).replace(".",",")+" с";
const vspan=(x,D)=>D&&x.a<=.001&&x.b>=D-1/25-.021?"всё видео":Math.abs(x.b-x.a)<.021?vfmt(x.a):`${x.a.toFixed(2).replace(".",",")}–${vfmt(x.b)}`;
function vat(x,t){const k=x.k;if(t<=k[0].t)return k[0];const l=k[k.length-1];if(t>=l.t)return l;let i=1;while(k[i].t<t)i++;const A=k[i-1],B=k[i],f=(t-A.t)/(B.t-A.t||1),m=n=>A[n]+(B[n]-A[n])*f;return{t,x:m("x"),y:m("y"),sx:m("sx"),sy:m("sy")}}
function vsize(x){if(x.type==="pin")return[.03,.03];const X=x.q.map(p=>Math.abs(p[0])),Y=x.q.map(p=>Math.abs(p[1]));return[Math.max(...X),Math.max(...Y)]}
function vshape(x,t,W,H,col,o={}){const s=vat(x,t),P=(p)=>[(s.x+p[0]*s.sx)*W,(s.y+p[1]*s.sy)*H],sw=o.sw||3,at=`fill="${col}" fill-opacity="${o.f==null?.16:o.f}" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round" vector-effect="non-scaling-stroke"${o.dash?' stroke-dasharray="7 6"':""}`;
  if(x.type==="pin")return`<circle cx="${s.x*W}" cy="${s.y*H}" r="${W*.022}" ${at}/><circle cx="${s.x*W}" cy="${s.y*H}" r="${W*.004}" fill="${col}"/>`;
  if(x.type==="lasso")return`<path d="M${x.q.map(p=>P(p).map(v=>v.toFixed(1)).join(" ")).join(" L")} Z" ${at}/>`;
  const[a,b]=[P(x.q[0]),P(x.q[1])],x0=Math.min(a[0],b[0]),y0=Math.min(a[1],b[1]),w=Math.abs(a[0]-b[0]),h=Math.abs(a[1]-b[1]);
  return x.type==="oval"?`<ellipse cx="${x0+w/2}" cy="${y0+h/2}" rx="${w/2}" ry="${h/2}" ${at}/>`:`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="5" ${at}/>`}
function vbox(x,t){const s=vat(x,t),[w,h]=vsize(x);return{x0:s.x-w*s.sx,x1:s.x+w*s.sx,y0:s.y-h*s.sy,y1:s.y+h*s.sy}}
function vnotes(){return numbered(VR.id).filter(x=>x.vm&&x.id!==VR.edit)}
function vkey(t){return VR.d&&VR.d.k.find(k=>Math.abs(k.t-t)<.5/vfps())}
function vput(t,o){const d=VR.d,k=vkey(t);if(k)Object.assign(k,o);else{d.k.push({...vat(d,t),...o,t});d.k.sort((a,b)=>a.t-b.t)}if(t<d.a)d.a=t;if(t>d.b)d.b=t}
function vrBox(){let b=$("#vr");if(b)return b;b=document.createElement("div");b.id="vr";
  b.innerHTML=`<div class="bar"><button class="tool" data-vr="close" title="Закрыть (Esc)" aria-label="Закрыть">✕</button><span class="t"></span><span class="sp"></span><span class="npos"></span></div>
  <div class="vbody"><div class="vmain"><div class="vst"><div class="vfr"><video playsinline muted loop preload="auto" crossorigin="anonymous"></video><svg preserveAspectRatio="none"></svg><div class="vhint"></div></div></div>
   <div class="vct"><button class="tool" data-vr="back" title="На один кадр назад (←)" aria-label="На один кадр назад">−1</button><button class="tool pl" data-vr="play" title="Играть / пауза (пробел)" aria-label="Играть или пауза"></button><button class="tool" data-vr="fwd" title="На один кадр вперёд (→)" aria-label="На один кадр вперёд">+1</button><button class="tool" data-vr="rate" title="Скорость">1×</button><button class="tool" data-vr="mute" title="Звук" hidden>Звук</button><span class="vtc"></span></div>
   <div class="vtl"><div class="vtr"></div></div>${navRow("vr")}</div>
  <aside class="vside2"><div class="vform"></div><div class="sh">Оценка</div><div class="vb vvb"></div><div class="vck"></div><div class="sh vn"></div><div class="vlist"></div></aside></div>`;
  document.body.appendChild(b);const v=$("video",b),st=$(".vst",b),fr=$(".vfr",b),tl=$(".vtl",b);
  v.addEventListener("loadedmetadata",()=>{vrFit();vrDraw(1);vrForm();vrTl()});["play","pause"].forEach(n=>v.addEventListener(n,()=>{vrCt();vrLoop()}));v.addEventListener("seeked",()=>vrDraw(1));
  b.addEventListener("click",e=>{const x=e.target.closest("[data-vr]");if(x){vrAct(x.dataset.vr,x);return}
    const vt=e.target.closest("[data-vv]");if(vt){vote(VR.id,vt.dataset.vv);return}
    const li=e.target.closest(".vlist .note");if(li&&!e.target.closest("button,a,input")){const n=vnotes().find(n=>n.id===li.dataset.id);if(n)vrShow(n)}});
  const pt=e=>{const r=fr.getBoundingClientRect();return[clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1)]};
  swipe(st,fr,()=>VR.mark||!!VR.d,e=>{const hit=e.target.closest("[data-vn]"),n=hit&&vnotes().find(n=>n.id===hit.dataset.vn);if(n)vrShow(n);else vrAct("play")});
  fr.addEventListener("pointerdown",e=>{if(e.button||!e.isPrimary)return;if(e.pointerType!=="mouse"&&!VR.mark&&!VR.d)return;const p=pt(e),r=fr.getBoundingClientRect();
    if(!VR.d&&!VR.mark){const hit=e.target.closest("[data-vn]");if(hit){const n=vnotes().find(n=>n.id===hit.dataset.vn);if(n){vrShow(n);return}}}
    e.preventDefault();fr.setPointerCapture(e.pointerId);const wasPlaying=!v.paused;v.pause();const t=vnow();if(wasPlaying)v.currentTime=t+.001;
    if(VR.d){const B=vbox(VR.d,t),tx=26/r.width,ty=26/r.height;let h=null;
      if(VR.d.type!=="pin")[["x0","y0"],["x1","y0"],["x0","y1"],["x1","y1"]].forEach(([a,c])=>{if(!h&&Math.abs(p[0]-B[a])<tx&&Math.abs(p[1]-B[c])<ty)h=[a,c]});
      const s=vat(VR.d,t);if(h)VR.drag={m:"scale",h,t,B,p};else if(p[0]>B.x0-tx/2&&p[0]<B.x1+tx/2&&p[1]>B.y0-ty/2&&p[1]<B.y1+ty/2)VR.drag={m:"move",t,o:[p[0]-s.x,p[1]-s.y]};else VR.drag=null;return}
    VR.sel=null;VR.drag={m:"draw",t,pts:[p]};vrDraw(1)});
  fr.addEventListener("pointermove",e=>{const g=VR.drag;if(!g)return;const p=pt(e);
    if(g.m==="draw"){const l=g.pts[g.pts.length-1];if(VR.tool==="lasso"){if(Math.hypot(p[0]-l[0],p[1]-l[1])>.004)g.pts.push(p)}else if(VR.tool==="pin")g.pts=[p];else g.pts[1]=p}
    else if(g.m==="move")vput(g.t,{x:clamp(p[0]-g.o[0],0,1),y:clamp(p[1]-g.o[1],0,1)});
    else{const B={...g.B};B[g.h[0]]=p[0];B[g.h[1]]=p[1];const[w,h]=vsize(VR.d),hw=Math.max(.008,Math.abs(B.x1-B.x0)/2),hh=Math.max(.008,Math.abs(B.y1-B.y0)/2);vput(g.t,{x:(B.x0+B.x1)/2,y:(B.y0+B.y1)/2,sx:hw/w,sy:hh/h})}
    vrDraw(1);if(g.m!=="draw")vrTl()});
  const up=()=>{const g=VR.drag;if(!g)return;VR.drag=null;
    if(g.m==="draw"){let P=g.pts,ty=VR.tool;const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);
      if(ty!=="pin"&&(P.length<2||Math.max(x1-x0,y1-y0)<.015)){if(ty==="lasso"&&P.length>3)ty="lasso";else ty="pin"}
      const c=ty==="pin"?P[0]:[(x0+x1)/2,(y0+y1)/2],f=n=>+n.toFixed(4);
      VR.d={type:ty,q:ty==="pin"?[[0,0]]:(ty==="lasso"?P:[[x0,y0],[x1,y1]]).map(p=>[f(p[0]-c[0]),f(p[1]-c[1])]),k:[{t:g.t,x:c[0],y:c[1],sx:1,sy:1}],a:g.t,b:vlast()};
      if(ty==="pin")VR.d.b=clamp(g.t+.4,g.t,vlast());VR.mark=false}
    vrDraw(1);vrForm();vrTl()};
  fr.addEventListener("pointerup",up);fr.addEventListener("pointercancel",up);
  const tt=e=>{const r=$(".vtr",b).getBoundingClientRect();return vsnap(clamp((e.clientX-r.left)/r.width,0,1)*vdur())};
  tl.addEventListener("pointerdown",e=>{e.preventDefault();tl.setPointerCapture(e.pointerId);const h=e.target.closest("[data-h]");VR.tg=h&&VR.d?h.dataset.h:"seek";VR.wp=!v.paused;v.pause();const kk=e.target.closest("[data-k]");if(kk&&VR.d){VR.tg=null;vrSeek(VR.d.k[+kk.dataset.k].t);return}const nb=e.target.closest("[data-nb]");if(nb&&!VR.d)VR.sel=nb.dataset.nb;move(e)});
  const move=e=>{if(!VR.tg)return;const t=tt(e),d=VR.d;if(VR.tg==="a")d.a=Math.min(t,d.b);if(VR.tg==="b")d.b=Math.max(t,d.a);vrSeek(t);vrTl()};
  tl.addEventListener("pointermove",move);["pointerup","pointercancel"].forEach(n=>tl.addEventListener(n,()=>{if(VR.tg==="a"||VR.tg==="b"){const d=VR.d,l=d.k.filter(k=>k.t>=d.a-.001&&k.t<=d.b+.001);if(l.length)d.k=l;else d.k=[{...vat(d,d.a),t:d.a}]}VR.tg=null;if(VR.d)vrForm();vrTl()}));
  addEventListener("resize",()=>{if(VR.id){vrFit();vrTl()}});return b}
function vrSeek(t){const v=vel();v.currentTime=vsnap(t)+.001;vrDraw(1,vsnap(t));vrCt(vsnap(t));vrMark(vsnap(t))}
function vrFit(){const st=$("#vr .vst"),fr=$("#vr .vfr"),m=vm();if(!m)return;const mob=innerWidth<=900,ar=m.w/m.h,aw=st.clientWidth,ah=mob?innerHeight*.46:st.clientHeight;let w=aw,h=w/ar;if(h>ah){h=ah;w=h*ar}fr.style.width=w+"px";fr.style.height=h+"px"}
function vrDraw(f,t0){const m=vm();if(!m)return;const t=t0==null?vnow():t0,W=1000,H=1000*m.h/m.w,svg=$("#vr .vfr svg");svg.setAttribute("viewBox",`0 0 ${W} ${H.toFixed(1)}`);let s="";const e=.5/vfps();
  if(!VR.d)vnotes().forEach(n=>{const x=n.vm;if(t<x.a-e||t>x.b+e)return;const col=V[n.tone]?V[n.tone].hex:"#f2c230",B=vbox(x,t),r=17,on=VR.sel===n.id;
    s+=`<g data-vn="${esc(n.id)}" style="cursor:pointer">${vshape(x,t,W,H,col,{f:on?.26:.12,sw:on?4:2.5})}<circle cx="${clamp(B.x0*W,r,W-r)}" cy="${clamp(B.y0*H,r,H-r)}" r="${r}" fill="${col}"/><text x="${clamp(B.x0*W,r,W-r)}" y="${clamp(B.y0*H,r,H-r)}" text-anchor="middle" dominant-baseline="central" font-size="19" font-weight="600" fill="#111">${n.no}</text></g>`});
  else{const x=VR.d,col=V[VR.tone].hex,on=t>=x.a-e&&t<=x.b+e,B=vbox(x,t);s+=`<g opacity="${on?1:.4}">${vshape(x,t,W,H,col,{f:.18,dash:!on})}</g>`;
    if(v0())  s+=x.type==="pin"?"":[["x0","y0"],["x1","y0"],["x0","y1"],["x1","y1"]].map(([a,c])=>`<rect x="${B[a]*W-9}" y="${B[c]*H-9}" width="18" height="18" rx="4" fill="#fff" stroke="#111" stroke-width="1.5" style="cursor:nwse-resize"/>`).join("")}
  const g=VR.drag;if(g&&g.m==="draw"){const P=g.pts,col=V[VR.tone].hex;if(VR.tool==="lasso"||P.length<2)s+=P.length<2?`<circle cx="${P[0][0]*W}" cy="${P[0][1]*H}" r="8" fill="${col}"/>`:`<path d="M${P.map(p=>(p[0]*W).toFixed(1)+" "+(p[1]*H).toFixed(1)).join(" L")}" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-width="3"/>`;else{const x={type:VR.tool,q:[P[0],P[1]],k:[{t:0,x:0,y:0,sx:1,sy:1}]};s+=vshape(x,0,W,H,col)}}
  svg.innerHTML=s}
const v0=()=>{const v=vel();return v&&v.paused};
function vrLoop(){cancelAnimationFrame(VR.raf);const f=()=>{if(!VR.id)return;const t=vnow();vrDraw(0,t);vrCt(t);vrMark(t);if(!vel().paused)VR.raf=requestAnimationFrame(f)};f()}
function vrCt(t){const m=vm();if(!m)return;t=t==null?vnow():t;const n=Math.round(t*vfps())+1,N=Math.round(vdur()*vfps()),p=vel().paused;const pb=$("#vr .pl");if(pb.dataset.p!==String(p)){pb.dataset.p=p;pb.innerHTML=p?'<svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>'}
  $("#vr .vtc").textContent=`${vfmt(t)} · кадр ${n} из ${N}`}
function vrMark(t){const m=$("#vr .vph");if(m)m.style.left=100*t/vdur()+"%";if(VR.d){const k=!!vkey(t),b=$("#vr [data-vr=delkey]");if(b)b.disabled=!k||VR.d.k.length<2}}
function vrTl(){const D=vdur(),pc=t=>100*t/D+"%",w=(a,b)=>100*Math.max(1/vfps(),b-a+1/vfps())/D+"%",d=VR.d;let h="";
  if(d){h+=`<div class="vrow dr"><div class="vbar dft" style="left:${pc(d.a)};width:${w(d.a,d.b)};--c:${V[VR.tone].hex}"><i class="vh a" data-h="a"></i><i class="vh b" data-h="b"></i></div>${d.k.map((k,i)=>`<i class="vk" data-k="${i}" style="left:${pc(k.t)}" title="Ключ ${vfmt(k.t)}"></i>`).join("")}</div>`}
  else{const rows=[];vnotes().forEach(n=>{let r=rows.find(r=>r.every(o=>n.vm.a>o.vm.b||n.vm.b<o.vm.a));if(!r)rows.push(r=[]);r.push(n)});h+=(rows.length?rows:[[]]).map(r=>`<div class="vrow">${r.map(n=>`<div class="vbar ${VR.sel===n.id?"on":""}" data-nb="${esc(n.id)}" style="left:${pc(n.vm.a)};width:${w(n.vm.a,n.vm.b)};--c:${V[n.tone]?V[n.tone].hex:"#f2c230"}">${n.no}</div>`).join("")}</div>`).join("")}
  $("#vr .vtr").innerHTML=h+`<i class="vph"></i>`;vrMark(vnow())}
function vrMk(){const fr=$("#vr .vfr"),b=$("#vr .nrow .mk");fr.classList.toggle("mk",VR.mark||!!VR.d);b.textContent=VR.d?(VR.edit?"Отменить правку":"Стереть маску"):VR.mark?"Не отмечать":"Отметить место";b.classList.toggle("on",VR.mark);$("#vr .vhint").textContent=VR.mark?({lasso:"Обведите место",box:"Растяните рамку",oval:"Растяните овал",pin:"Коснитесь места"})[VR.tool]:""}
function vrForm(){vrMk();const f=$("#vr .vform"),old=$("textarea",f),txt=old?old.value:"",foc=old&&document.activeElement===old,d=VR.d,D=vdur();
  const pr=d?(d.a<=.001&&d.b>=vlast()-.001?"all":d.b-d.a<.021?"one":d.b>=vlast()-.001?"end":""):"";
  f.innerHTML=`<div class="sh">${VR.edit?"Правка маски":d?"Маска":"Отметить место на видео"}</div>`+
  (d?`<div class="vseg">${[["one","Этот кадр"],["end","Отсюда до конца"],["all","Всё видео"]].map(([k,n])=>`<button data-vr="r-${k}" class="${pr===k?"on":""}">${n}</button>`).join("")}</div>
   <div class="vtip">Перемотайте и подвиньте маску или потяните за угол: она сама поедет от точки к точке. Концы полоски под видео задают начало и конец. Сейчас: ${vspan(d,D)}, ключей: ${d.k.length}.</div>
   <div class="row"><button class="btn sm" data-vr="delkey">Убрать ключ</button><button class="btn sm" data-vr="redraw">${VR.edit?"Отменить правку":"Стереть маску"}</button></div>`
   :`<div class="vtools">${Object.entries(VTOOL).map(([k,[n,p]])=>`<button class="tool ${VR.tool===k&&(VR.mark||!COARSE)?"on":""}" data-vr="t-${k}">${vsvg(p)}${n}</button>`).join("")}</div><div class="vtip">${COARSE?"Остановите ролик, выберите инструмент и рисуйте на видео.":"Остановите ролик на нужном месте и рисуйте."} Без маски комментарий будет ко всему видео.</div>`)+
  `<div class="fts" style="margin-top:10px">${Object.keys(V).map(k=>`<button class="ft ${VR.tone===k?"on":""}" data-vr="c-${k}" style="--c:${V[k].hex}">${T[k]}</button>`).join("")}</div>
  <textarea placeholder="${d?"Что здесь не так":"Комментарий ко всему видео"}"></textarea><div class="pstage" data-stage="vr"></div>
  <div class="row" style="margin-top:6px"><button class="btn pk" data-pick="vr" aria-label="Добавить картинку">${PICO}</button><button class="btn pk" data-pickf="vr" aria-label="Прикрепить файл">${CLIP}</button><span class="sp"></span><button class="btn pri" data-vr="send">${VR.edit?"Сохранить":"Отправить"}</button></div>`;
  const ta=$("textarea",f);ta.value=txt;if(foc){ta.focus();ta.setSelectionRange(txt.length,txt.length)}ta.onkeydown=e=>{if(e.key==="Enter"&&(e.metaKey||e.ctrlKey)){e.preventDefault();vrAct("send")}};paintStage("vr");vrMark(vnow())}
function paintVr(){if(!VR.id)return;const m=vm(),o=overall(m.id),my=myVote(m.id);$("#vr .bar .t").innerHTML=`${esc(m.g)} <span>· ${esc(m.var)} · итерация ${m.n}</span>`;$("#vr .npos").textContent=posOf(m.id);
  $("#vr .vvb").innerHTML=["ok","fix","no"].map(k=>`<button class="${k} ${my===k?"me":""}" data-vv="${k}">${V[k].ru}<span class="c">${o.c[k]||""}</span></button>`).join("");$("#vr .vck").innerHTML=chkHtml(m,false);
  const ns=numbered(m.id);$("#vr .vn").textContent=ns.length?"Комментарии · "+ns.length:"Комментариев пока нет";const l=$("#vr .vlist");if(!l.contains(document.activeElement)||!/INPUT/.test(document.activeElement.tagName)||l.dataset.o!==[...OPENR].join()){l.innerHTML=noteList(m.id);l.dataset.o=[...OPENR].join()}
  if(!VR.drag&&!VR.tg){vrTl();vrDraw()}}
function openVid(id,nid){const m=BYID[id];if(!m||!m.vid)return;const b=vrBox(),v=$("video",b);cancelAnimationFrame(VR.raf);Object.assign(VR,{id,mark:false,d:null,edit:null,sel:null,drag:null,tg:null});v.poster=IS(m);$("[data-vr=mute]",b).hidden=!m.aud;
  if(v.dataset.src!==m.vid){v.dataset.src=m.vid;v.src=m.vid}b.classList.add("on");document.body.style.overflow="hidden";vrFit();vrForm();paintVr();vrCt();history.replaceState(null,"","#"+id);
  const n=nid&&vnotes().find(n=>n.id===nid);if(n)vrShow(n);else{const go=()=>{v.currentTime=.001;v.play().catch(()=>{})};v.readyState>0?go():v.addEventListener("loadedmetadata",go,{once:true})}}
function vrShow(n){if(VR.d)return;VR.sel=n.id;const v=vel(),go=()=>{v.pause();vrSeek(n.vm.a);vrTl();const li=$(`#vr .vlist [data-id="${CSS.escape(n.id)}"]`);$$("#vr .note.hl").forEach(e=>e.classList.remove("hl"));if(li){li.classList.add("hl");if(innerWidth>900)li.scrollIntoView({block:"nearest"})}};v.readyState>0?go():v.addEventListener("loadedmetadata",go,{once:true})}
function vrLeave(w){const ta=$("#vr textarea");if((VR.d||(ta&&ta.value.trim())||stageAny("vr"))&&!confirm("Комментарий к видео не отправлен. "+w+" без него?"))return false;if(ta)ta.value="";clearStage("vr");vel().pause();cancelAnimationFrame(VR.raf);VR.d=null;VR.edit=null;VR.mark=false;return true}
function closeVid(){const id=VR.id;if(!vrLeave("Закрыть"))return;$("#vr").classList.remove("on");document.body.style.overflow="";VR.id=null;VR.d=null;VR.edit=null;history.replaceState(null,"",location.pathname+location.search);const c=document.getElementById("c-"+id);if(c)c.scrollIntoView({block:"center"})}
/* still with the mask burnt in: preview in lists, summary and PDF */
async function vrStill(){const m=vm(),d=VR.d,v=vel(),col=V[VR.tone].hex,t=vkey(vnow())&&vnow()>=d.a&&vnow()<=d.b?vnow():d.k[0].t;
  try{if(Math.abs(vnow()-t)>.01)await new Promise(r=>{const f=()=>{v.removeEventListener("seeked",f);r()};v.addEventListener("seeked",f);v.currentTime=t+.001;setTimeout(f,1500)});
    const W=Math.min(1280,v.videoWidth),H=Math.round(W*v.videoHeight/v.videoWidth),c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.drawImage(v,0,0,W,H);
    const im=new Image(),svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${vshape(d,t,W,H,col,{sw:4})}</svg>`;await new Promise((r,j)=>{im.onload=r;im.onerror=j;im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)});g.drawImage(im,0,0);
    const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.85)),path="mg-ai-review/v-"+Date.now().toString(36)+"-"+rid()+".jpg";
    const r=await fetch(ST+"media/"+path,{method:"POST",headers:{apikey:SB.k,Authorization:"Bearer "+SB.k,"Content-Type":"image/jpeg","cache-control":"max-age=31536000"},body:b});return r.ok?ST+"public/media/"+path:""}catch(e){return""}}
function vrAct(k,el){const v=vel(),d=VR.d;
  if(k==="close")return closeVid();if(k==="prev"||k==="next")return nav(k==="next"?1:-1);
  if(k==="mark"){if(d){if(VR.edit)$("#vr textarea").value="";VR.d=null;VR.edit=null;VR.mark=false}else{VR.mark=!VR.mark;if(VR.mark)v.pause()}vrForm();vrTl();vrDraw();return}
  if(k==="play"){v.paused?v.play().catch(()=>{}):v.pause();return}
  if(k==="back"||k==="fwd"){v.pause();vrSeek(vnow()+(k==="fwd"?1:-1)/vfps());return}
  if(k==="rate"){VR.rate=VR.rate===1?.5:VR.rate===.5?.25:1;v.playbackRate=VR.rate;el.textContent=String(VR.rate).replace(".",",")+"×";return}
  if(k==="mute"){v.muted=!v.muted;el.classList.toggle("on",!v.muted);return}
  if(k.startsWith("t-")){VR.tool=k.slice(2);ls.s("rvf.vtool",VR.tool);if(COARSE){VR.mark=true;v.pause();$("#vr .vbody").scrollTo({top:0,behavior:"smooth"})}vrForm();return}
  if(k.startsWith("c-")){VR.tone=k.slice(2);vrForm();vrTl();vrDraw();return}
  if(k==="redraw"){VR.mark=false;VR.d=null;VR.edit=null;if($("#vr textarea")&&el.textContent==="Отменить правку")$("#vr textarea").value="";vrForm();vrTl();vrDraw();return}
  if(k==="delkey"&&d){const x=vkey(vnow());if(x&&d.k.length>1){d.k=d.k.filter(q=>q!==x);vrForm();vrTl();vrDraw()}return}
  if(k.startsWith("r-")&&d){const t=vnow();if(k==="r-all"){d.a=0;d.b=vlast()}if(k==="r-end"){const s={...vat(d,t),t};d.a=t;d.b=vlast();d.k=[s].concat(d.k.filter(q=>q.t>t+.5/vfps()))}if(k==="r-one"){const s={...vat(d,t),t};d.k=[s];d.a=d.b=t}vrForm();vrTl();vrDraw();return}
  if(k==="edit"){const n=ROWS[el.dataset.nid];if(!n||!n.vm)return;if(d&&!confirm("Начатая маска не отправлена. Заменить её?"))return;VR.edit=el.dataset.nid;VR.d=JSON.parse(JSON.stringify(n.vm));VR.tone=n.tone||"fix";v.pause();vrForm();$("#vr textarea").value=n.text||"";vrSeek(VR.d.a);vrTl();$("#vr .vside2").scrollTop=0;return}
  if(k==="send"){const ta=$("#vr textarea"),tx=ta.value.trim(),p=stageUrls("vr"),fl=stageFiles("vr");if(stageBusy("vr"))return toast("Ещё загружается, секунду");if(!tx&&!p.length&&!fl.length){ta.focus();return toast(d?"Напишите, что не так в этом месте":"Напишите комментарий")}if(VR.busy)return;
    needMe(async()=>{VR.busy=true;const b=$("#vr [data-vr=send]");if(b)b.disabled=true;const id=VR.id,ed=VR.edit;let o={kind:"rv-note",img:id,uid:ME.uid,name:ME.name,text:tx,shape:null,tone:VR.tone};if(ed)o={...ROWS[ed],text:tx,tone:VR.tone};if(p.length)o.pics=(ed&&ROWS[ed].pics||[]).concat(p);if(fl.length)o.files=(ed&&ROWS[ed].files||[]).concat(fl);
      if(d){const r=n=>+n.toFixed(4);o.vm={type:d.type,q:d.q,a:r(d.a),b:r(d.b),k:d.k.map(q=>({t:r(q.t),x:r(q.x),y:r(q.y),sx:r(q.sx),sy:r(q.sy)}))};const s=await vrStill();if(s)o.vs=s}
      VR.busy=false;VR.d=null;VR.edit=null;const ta2=$("#vr textarea");if(ta2)ta2.value="";clearStage("vr");put(ed||"rv:n:"+rid(),o);if(VR.id){vrForm();vrTl();vrDraw()}toast(ed?"Маска обновлена":"Комментарий сохранён")})}}
function vmHtml(x){if(!x.vm)return"";const m=BYID[x.img];return`<div class="vchip"><button data-vgo="${esc(x.id)}" data-img="${esc(x.img)}">${x.vs?`<img src="${esc(x.vs)}" loading="lazy" alt="">`:""}<span>▶ ${vspan(x.vm,m&&m.dur)}${x.vm.k.length>1?" · маска движется":""}</span></button></div>`}
document.addEventListener("keydown",e=>{if(!VR.id||!$("#vr.on"))return;const ty=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);if(e.key==="Escape"){if(MNL.on||$("#lb.on"))return;e.preventDefault();e.stopImmediatePropagation();closeVid();return}if(ty)return;
  if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();e.stopImmediatePropagation();nav(e.key==="ArrowDown"?1:-1)}else if(e.key===" "){e.preventDefault();vrAct("play")}else if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();e.stopImmediatePropagation();vrAct(e.key==="ArrowLeft"?"back":"fwd")}else if((e.key==="Delete"||e.key==="Backspace")&&VR.d){e.preventDefault();vrAct("delkey")}},true);

/* ================= SUMMARY PAGE ================= */
function paintSummary(){
  const main=$("#sum");if(!main)return;
  const by={ok:[],fix:[],no:[],split:[],none:[]};IMGS.forEach(m=>by[overall(m.id).k].push(m));
  const people=[...new Set(Object.values(ROWS).filter(d=>!d.del&&d.name&&(d.kind!=="rv-verdict"||d.v)).map(d=>d.name))];
  const nN=Object.values(ROWS).filter(d=>d.kind==="rv-note"&&!d.del).length;
  $("#totals").innerHTML=[["ok","Подходит"],["fix","Доработать"],["no","Не подходит"],["split","Разделились"],["none","Без оценки"]].map(([k,t])=>`<div class="tot ${k}"><b>${by[k].length}</b><span>${t}</span></div>`).join("")+
    `<div class="tot"><b>${nN}</b><span>комментариев</span></div>`;
  $("#people").textContent=people.length?"Оценивали: "+people.join(", "):"Пока никто не оценивал";
  $("#stamp").textContent="Состояние на "+new Date().toLocaleString("ru-RU",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
  const CAT=[["ok","Подходит","почти ничего менять не надо"],["fix","Доработать","уже хорошо, но стоит доработать"],["no","Не подходит","не подходит вообще"],["split","Мнения разделились","голоса поровну, нужно решить"],["none","Без оценки","никто ещё не оценил"]];
  main.innerHTML=CAT.filter(([k])=>by[k].length).map(([k,t,d])=>`<div class="cat"><h2><i style="background:${k==="split"?"var(--split)":k==="none"?"#555":V[k].hex}"></i>${t} <span style="color:var(--mut);font-weight:400;font-size:16px">${by[k].length}</span></h2><p>${d}</p>
    ${by[k].map(m=>{const o=overall(m.id);return`<div class="item"><div class="fig" style="aspect-ratio:${m.w}/${m.h}"><img src="${IS(m)}" width="${m.w}" height="${m.h}" alt="">${overlay(m.id)}</div>
      <div><h3>${esc(m.g)} <span>· ${esc(m.var)}</span></h3>
      <div class="tags">${["ok","fix","no"].filter(v=>o.c[v]).map(v=>`<span class="tg" style="color:${V[v].hex};border-color:${V[v].hex}">${V[v].ru} ${o.c[v]}</span>`).join("")}</div>
      ${whoLine(m.id)}${noteList(m.id,true)||`<div class="who">Комментариев нет</div>`}
      <div class="who" style="margin-top:8px;font-size:12px">${esc(m.raw)}</div></div></div>`}).join("")}</div>`).join("");
}

function paint(){paintMe();if(PAGE==="summary")paintSummary();else{paintReview();paintEd();paintVr()}}

/* ---------- boot ---------- */
paintMe();
if(PAGE==="summary"){
  document.addEventListener("click",e=>{if(e.target.closest("#pdf")){
    const imgs=$$("#sum img");Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r}))).then(()=>window.print())}});
}else bindReview();
loadPrevNotes();
load().then(()=>{if(PAGE==="summary")return;const h=decodeURIComponent(location.hash.slice(1)),id=BYID[h]?h:BYID[key(START,h)]?key(START,h):"";if(id){reveal(BYID[id].n);openEd(id)}});
if(PAGE!=="summary"){addEventListener("scroll",onFeedScroll,{passive:true});document.addEventListener("change",e=>{if(e.target.id==="jump")goIt(+e.target.value)})}
setInterval(()=>{if(!document.hidden&&!ED.drawing&&!$("#sheet.on")&&!VR.drag&&!VR.tg)load()},8000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden){load();flush()}});
addEventListener("online",flush);flush();
})();
