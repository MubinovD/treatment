const AIR=window.AIR;
const RVK=(window.RV_KEY||AIR.prefix+".rv")+".";
(()=>{
"use strict";
const SB={u:AIR.sb+"/rest/v1/shots",k:AIR.key},PID=window.RV_PID;
const H={apikey:SB.k,Authorization:"Bearer "+SB.k,"Content-Type":"application/json"};
const PAGE=document.body.dataset.page, BASE=PAGE==="summary"?"../":"";
const IMGS=window.RV_IMGS||[], BYID={};IMGS.forEach((m,i)=>{m.i=i;BYID[m.id]=m});
const V={ok:{ru:"Подходит",c:"var(--ok)",hex:"#3fb950",tip:"почти ничего не менять"},fix:{ru:"Доработать",c:"var(--fix)",hex:"#e3a72f",tip:"хорошо, но стоит доработать"},no:{ru:"Не подходит",c:"var(--no)",hex:"#f85149",tip:"не подходит вообще"}};
const T={ok:"Работает",fix:"Доработать",no:"Не работает"};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls={g:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},s:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const rid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const toast=(t)=>{const e=$("#toast");if(!e)return;e.textContent=t;e.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove("on"),2600)};
const fmtT=t=>{const d=new Date(t);return d.toLocaleDateString("ru-RU",{day:"numeric",month:"short"})+" "+d.toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"})};

const AG=new URLSearchParams(location.search).has("agency"),MEK=AG?"rv.me.ag":"rv.me";
const PEOPLE=AIR.people;
const canon=n=>{const l=String(n||"").trim().toLowerCase();const p=PEOPLE.find(([c,a])=>c.toLowerCase()===l||a.includes(l));return p?p[0]:String(n||"").trim()};
let ME=ls.g(MEK,null);if(AG&&!(ME&&ME.name)){ME={uid:"ag-"+Math.random().toString(36).slice(2,10),name:AIR.agency};try{localStorage.setItem(MEK,JSON.stringify(ME))}catch(e){}}
let OPENR=new Set();
let ROWS={};           // id -> data
let PEND=ls.g(RVK+"pend",{}); // id -> data not yet sent
Object.assign(ROWS,PEND);

async function load(){
  try{
    const r=await fetch(SB.u+"?project_id=eq."+PID+"&select=id,data",{headers:H,cache:"no-store"});
    if(!r.ok)throw 0;const j=await r.json();
    const n={};j.forEach(x=>{if(x.data&&String(x.data.kind||"").startsWith("rv-"))n[x.id]=x.data});
    Object.assign(n,PEND);
    const changed=JSON.stringify(n)!==JSON.stringify(ROWS);ROWS=n;
    if(changed||!load.done)paint();load.done=1;
  }catch(e){if(!load.done){paint();load.done=1}}
}
async function put(id,data){
  data.t=data.t||Date.now();data.u=Date.now();if(AG&&!data.role&&data.kind!=="rv-verdict")data.role="agency";if(AG&&data.kind==="rv-verdict")data.role="agency";
  ROWS[id]=data;PEND[id]=data;ls.s(RVK+"pend",PEND);paint();
  flush();
}
async function flush(){
  const ids=Object.keys(PEND);if(!ids.length)return;
  try{
    const body=ids.map(id=>({id,project_id:PID,data:PEND[id]}));
    const r=await fetch(SB.u+"?on_conflict=id",{method:"POST",headers:{...H,Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(body)});
    if(!r.ok)throw 0;
    ids.forEach(id=>{if(PEND[id]&&PEND[id].u===body.find(b=>b.id===id).data.u)delete PEND[id]});ls.s(RVK+"pend",PEND);
  }catch(e){toast("Нет связи. Сохранил на устройстве, отправлю позже");clearTimeout(flush.h);flush.h=setTimeout(flush,15000)}
}

/* ---------- pictures ---------- */
const ST=AIR.sb+"/storage/v1/object/";
const FDIR=AIR.prefix+"-review/files/";
const STAGE={}; // key -> [{id,url,local,busy,err}]
function shrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const M=2000,s=Math.min(1,M/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);
    c.getContext("2d").drawImage(im,0,0,c.width,c.height);c.toBlob(b=>{URL.revokeObjectURL(u);b?res(b):rej(0)},"image/jpeg",.86)};
  im.onerror=()=>{URL.revokeObjectURL(u);rej(0)};im.src=u})}
async function upOne(key,file){
  const it={id:rid(),local:URL.createObjectURL(file),busy:true};(STAGE[key]=STAGE[key]||[]).push(it);paintStage(key);
  try{const b=await shrink(file),path=AIR.prefix+"-review/"+Date.now().toString(36)+"-"+rid()+".jpg";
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
  if(p){r.push(["pv",AIR.pvLabel||"Превиз"]);if(p.bg!==false)r.push(["bg","3D-фон"])}
  if(m.prev)r.push(["prev","Прошлая"]);
  const c=PBY[CMP[m.id]];if(c)r.push(["cmp",c.var+" · ит. "+c.it]);return r}
function tgt(m){const c=CP[m.id];if(!c||!c.on)return null;const s=cpOf(m).src,p=PVB[pvKey(m)];
  if((s==="pv"||s==="bg")&&p)return{src:BASE+"../ai-review-pv/"+p.key+(s==="pv"?"_k":"_bg")+".jpg",lbl:(s==="pv"?AIR.pvLabel||"Превиз":"3D-фон")+" · "+p.name+(p.date?" · "+p.date:"")};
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
  const pvc=p=>`<button class="ai ${pvKey(m)===p.key?"on":""}" data-pvk="${p.key}"><img src="${BASE}../ai-review-pv/${p.key}_k.jpg" loading="lazy" alt=""><b>${esc(p.name)}</b><span>${esc([p.loc,p.date].filter(Boolean).join(" · "))}</span></button>`;
  $(".grid",b).innerHTML=(PVC.length?`<div class="gh">${esc(AIR.pvLabel||"Превиз")}</div>`:"")+PVC.slice().sort((a,b)=>b.it-a.it).map(pvc).join("")+(PREV.some(c=>c.ok)?`<div class="gh">Утверждённые</div>`:"")+PREV.filter(c=>c.ok).map(card).join("")+[...new Set(PREV.map(c=>c.it))].sort((a,b)=>b-a).map(n=>`<div class="gh">Итерация ${n}</div>`+PREV.filter(c=>c.it===n&&!c.ok).map(card).join("")).join("");
  b.classList.add("on")}
const prevSrc=m=>/^https?:/.test(m.prev)?m.prev:m.prev.includes("/")?"../"+m.prev+".jpg":"../ai-review/img/"+m.prev+".jpg";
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
function myVote(img){if(!ME)return null;const d=ROWS["rv:v:"+img+":"+ME.uid];return d&&d.v||null}
function overall(img){
  const vs=votes(img);if(!vs.length)return{k:"none",c:{ok:0,fix:0,no:0},n:0};
  const c={ok:0,fix:0,no:0};vs.forEach(v=>c[v.v]++);
  const mx=Math.max(c.ok,c.fix,c.no),top=Object.keys(c).filter(k=>c[k]===mx);
  return{k:top.length>1?"split":top[0],c,n:vs.length};
}
function notes(img){return Object.entries(ROWS).filter(([id,d])=>d.kind==="rv-note"&&d.img===img&&!d.del).map(([id,d])=>({...d,id})).sort((a,b)=>a.t-b.t)}
function numbered(img){let n=0;return notes(img).map(x=>({...x,no:x.shape?++n:0}))}
function knownNames(){const s=new Set(AIR.people.map(p=>p[0]));Object.values(ROWS).forEach(d=>{if(d.name)s.add(canon(d.name))});if(ME&&ME.name)s.add(ME.name);return[...s]}
function rich(t){let h=esc(t);const ns=knownNames().concat(...PEOPLE.map(p=>p[1].map(a=>a[0].toUpperCase()+a.slice(1)))).sort((a,b)=>b.length-a.length);
  ns.forEach(n=>{h=h.replace(new RegExp("@"+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![\\p{L}\\d])","giu"),m=>`<b class="mn${ME&&canon(m.slice(1))===ME.name?" me":""}">${m}</b>`)});return h}
function who(d){return esc(canon(d.name))+(d.role==="agency"&&canon(d.name)!==AIR.agency?' <span class="agt">агентство</span>':"")}
function mentionsMe(d){if(!ME||!ME.name||d.uid===ME.uid||d.del)return false;const t=String(d.text||"").toLowerCase(),p=PEOPLE.find(x=>x[0]===ME.name),al=[ME.name.toLowerCase()].concat(p?p[1]:[]);return al.some(a=>t.includes("@"+a))}
function replies(nid){return Object.entries(ROWS).filter(([id,d])=>d.kind==="rv-reply"&&d.note===nid&&!d.del).map(([id,d])=>({...d,id})).sort((a,b)=>a.t-b.t)}

/* ---------- identity ---------- */
function needMe(then){
  if(ME&&ME.name)return then();
  const m=$("#who");m.classList.add("on");const inp=$("input",m);inp.value="";setTimeout(()=>inp.focus(),50);
  const go=v=>{v=canon(v!=null?v:inp.value);if(!v)return inp.focus();ME={uid:(ME&&ME.uid)||rid(),name:v};ls.s(MEK,ME);m.classList.remove("on");paintMe();paint();then&&then()};
  $(".qn",m).innerHTML=AIR.quick.map(n=>`<button class="pill" data-qn="${n}">${n}</button>`).join("");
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
    return `<li class="note" data-id="${esc(x.id)}"><span class="num ${x.no?"":"free"}" style="${V[x.tone]?"background:"+V[x.tone].hex:""}" title="${x.no?"":"Ко всему кадру"}">${x.no||"▢"}</span><div class="tx"><span class="tl" style="color:${V[x.tone]?V[x.tone].hex:"inherit"}">${x.tone?esc(T[x.tone])+" · ":""}</span><span class="tt">${rich(x.text||"")}</span>${picsHtml(x.pics,ro)}${filesHtml(x.files)}<div class="meta">${who(x)} · ${fmtT(x.t)}${!ro?`<button data-rbox="${esc(x.id)}">ответить</button>`:""}${!ro&&ME&&x.uid===ME.uid?`<button data-del="${esc(x.id)}">удалить</button>`:""}</div>${reps.length?`<div class="reps">${reps.map(r=>`<div class="rep"><span class="rn">${who(r)}</span> ${rich(r.text)}${picsHtml(r.pics,ro)}${filesHtml(r.files)} <span class="meta">${fmtT(r.t)}${!ro?`<button data-rbox="${esc(x.id)}" data-at="${esc(canon(r.name))}">ответить</button>`:""}${!ro&&ME&&r.uid===ME.uid?`<button data-del="${esc(r.id)}">удалить</button>`:""}</span></div>`).join("")}</div>`:""}${!ro&&op?`<div class="rbox"><input data-rin="${esc(x.id)}" placeholder="Ответ. @ — отметить человека"><button data-rsend="${esc(x.id)}">Отправить</button></div>`:""}</div></li>`}).join("")}</ul>`;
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
let FILTER=ls.g("rv.filter","all");
function cardHtml(m){
  const o=overall(m.id),my=myVote(m.id);
  return `<article class="card v-${o.k}" id="c-${m.id}" data-img="${m.id}">
    ${duo(m,`<div class="fig" data-open="${m.id}" style="aspect-ratio:${m.w}/${m.h}"><img src="${IS(m)}" loading="lazy" width="${m.w}" height="${m.h}" alt="">${overlay(m.id)}${m.vid?`<button class="vplay" data-vid="${m.id}" aria-label="Смотреть видео"><i></i>Видео</button>`:""}<span class="hint">Отметить на кадре</span><span class="vbadge">Прошлая версия · ${prevLabel(m)}</span></div>`)}
    <div class="body">
      ${false?`<div class="vsw" data-sw="${m.id}"><button data-ver="new" class="on">Новая</button><button data-ver="old">Прошлая · ${prevLabel(m)}</button></div>`:""}
      ${newBadge(m)}<div class="row"><span class="var">${esc(m.var)}</span><span class="sp"></span><span class="ov">${ovText(o)}${o.n?` · ${o.n}`:""}</span></div>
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
function paintReview(){
  const main=$("#list");if(!main)return;
  const cnt={all:IMGS.length,mine:IMGS.filter(m=>!myVote(m.id)).length,added:IMGS.filter(m=>m.addT).length,ok:0,fix:0,no:0,split:0,none:0};
  IMGS.forEach(m=>cnt[overall(m.id).k]++);
  $("#filters").innerHTML=[["all","Все"],["mine","Без моей оценки"],...(IMGS.some(m=>m.addT)?[["added","Добавленные позже"]]:[]),["ok","Подходит"],["fix","Доработать"],["no","Не подходит"],["split","Разделились"]].map(([k,t])=>`<button class="pill ${FILTER===k?"on":""}" data-f="${k}">${t}<span class="n">${cnt[k]}</span></button>`).join("");
  const rated=IMGS.length-cnt.none;$("#prog i").style.width=(rated/IMGS.length*100)+"%";
  $("#progt").textContent=`Оценено ${rated} из ${IMGS.length}`;
  // keep focus / typed text
  const act=document.activeElement,keep={},rk={};$$("input[data-free]").forEach(i=>{if(i.value)keep[i.dataset.free]=i.value});$$("input[data-rin]").forEach(i=>{if(i.value)rk[i.dataset.rin]=i.value});const rfoc=act&&act.dataset&&act.dataset.rin;
  const focusId=act&&act.dataset&&act.dataset.free;
  const groups=[];IMGS.filter(passes).forEach(m=>{let g=groups.find(x=>x.g===m.g);if(!g)groups.push(g={g:m.g,a:[]});g.a.push(m)});
  main.innerHTML=groups.length?groups.map(g=>{const p=g.g.split(" · ");return`<section class="grp"><h2>${esc(p[0])} <span>${esc(p.slice(1).join(" · "))}</span></h2><div class="cards">${g.a.map(cardHtml).join("")}</div></section>`}).join(""):`<div class="empty">Здесь пусто</div>`;
  Object.entries(keep).forEach(([k,v])=>{const i=$(`input[data-free="${k}"]`);if(i)i.value=v});Object.keys(STAGE).forEach(paintStage);
  if(focusId){const i=$(`input[data-free="${focusId}"]`);if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
  restoreR(rk,rfoc);paintSocial();
}
function restoreR(rk,rfoc){Object.entries(rk).forEach(([k,v])=>$$(`input[data-rin="${k}"]`).forEach(i=>i.value=v));if(rfoc){const i=$(`#list input[data-rin="${rfoc}"]`)||$(`input[data-rin="${rfoc}"]`);if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}}
function vote(img,v){needMe(()=>{const id="rv:v:"+img+":"+ME.uid,cur=ROWS[id];
  put(id,{kind:"rv-verdict",img,uid:ME.uid,name:ME.name,v:cur&&cur.v===v?null:v,t:cur&&cur.t||Date.now()})})}
function addNote(img,text,shape,tone,pics,files){needMe(()=>{const d={kind:"rv-note",img,uid:ME.uid,name:ME.name,text,shape:shape||null,tone:tone||null};if(pics&&pics.length)d.pics=pics;if(files&&files.length)d.files=files;put("rv:n:"+rid(),d)})}
function del(id){const d=ROWS[id];if(!d)return;if(!confirm("Удалить комментарий?"))return;put(id,{...d,del:true})}
function reply(nid){needMe(()=>{const n=ROWS[nid];if(!n)return;if(ED.img!==n.img)openEd(n.img);openReply(nid)})}

document.addEventListener("input",e=>{const id=e.target.dataset&&e.target.dataset.amt;if(!id)return;cpSet(id,{amt:+e.target.value});$$(`[data-amt="${id}"]`).forEach(x=>{if(x!==e.target)x.value=e.target.value});applyOv(id)});
function sendReply(nid){const i=$(`#ed.on input[data-rin="${nid}"]`)||$(`input[data-rin="${nid}"]`);const v=i&&i.value.trim();if(!v){i&&i.focus();return}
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
function mySentT(){const d=ME&&ROWS["rv:sent:"+ME.uid];return d&&!d.del?d.t:0}
function newBadge(m){if(!m.addT)return m.nw?`<div class="nwb">${esc(m.nw)}</div>`:"";
  const st=mySentT(),after=st&&m.addT>st;return`<div class="nwb ${after?"hot":""}">${after?"Новый — добавлен после вашей отметки":"Добавлен позже"} · ${fmtT(m.addT)}</div>`}
function sentRows(){return Object.values(ROWS).filter(d=>d.kind==="rv-sent"&&!d.del).sort((a,b)=>b.t-a.t)}
function markSent(){needMe(()=>{const id="rv:sent:"+ME.uid,cur=ROWS[id];if(cur&&!cur.del&&!confirm("Отметка уже стоит ("+fmtT(cur.u||cur.t)+"). Обновить время — вы дописали ещё?"))return;
  put(id,{kind:"rv-sent",uid:ME.uid,name:ME.name,t:Date.now()});toast("Отмечено: комментарии оставлены")})}
let MNI=0;
function myMentions(){return Object.entries(ROWS).filter(([id,d])=>(d.kind==="rv-note"||d.kind==="rv-reply")&&mentionsMe(d)).map(([id,d])=>({id,...d})).sort((a,b)=>b.t-a.t)}
function nextMention(){const a=myMentions();if(!a.length)return;const d=a[MNI++%a.length];const c=$("#c-"+CSS.escape(d.img));if(c){c.scrollIntoView({behavior:"smooth",block:"center"});c.classList.add("flash");setTimeout(()=>c.classList.remove("flash"),1600)}}
function paintSocial(){
  const sr=sentRows(),mine=ME&&ROWS["rv:sent:"+ME.uid];
  const lastAdd=Math.max(0,...IMGS.map(m=>m.addT||0));
  const box=$("#sentinfo");if(box)box.innerHTML=`<span class="mut">Оставили комментарии:</span> ${sr.length?sr.map(d=>`<span class="sent ${lastAdd>d.t?"old":""}" title="${lastAdd>d.t?"После отметки в итерацию добавили кадры":""}">${lastAdd>d.t?"↻":"✓"} ${esc(canon(d.name))} <span class="mut">${fmtT(d.t)}${lastAdd>d.t?" · есть новые кадры":""}</span></span>`).join(""):`<span class="mut">пока никто</span>`}`;
  const fresh=mine&&!mine.del?IMGS.filter(m=>m.addT>mine.t).length:0;
  const bar=$("#sentbar");if(bar)bar.innerHTML=fresh?`<button class="sbtn" data-sent>В итерацию добавили ${fresh} кадр${fresh===1?"":fresh<5?"а":"ов"} — я посмотрел<small>Отметьте, когда оставите комментарии к новым</small></button>`:mine&&!mine.del?`<button class="sbtn done" data-sent>✓ Комментарии оставлены · ${fmtT(mine.t)}<small>Дописали ещё — нажмите снова</small></button>`:`<button class="sbtn" data-sent>${AG?"Комментарии отправлены":"Я оставил комментарии"}<small>Нажмите, когда закончите с этой итерацией</small></button>`;
  const mb=$("#mnb");if(mb){const n=myMentions().length;mb.hidden=!n;mb.textContent="@ "+n;mb.title="Вас отметили: "+n}
}
function bindReview(){
  document.addEventListener("click",e=>{const b=e.target.closest("[data-pickf]");if(b)pickAny(b.dataset.pickf)});
  addEventListener("beforeunload",e=>{if(Object.keys(STAGE).some(stageBusy)){e.preventDefault();e.returnValue=""}});
  document.addEventListener("click",e=>{
    const vb=e.target.closest("[data-vid]");if(vb){openVid(vb.dataset.vid);return}
    const sv=e.target.closest("[data-sw] [data-ver]");if(sv){const id=sv.closest("[data-sw]").dataset.sw;if(e.target.closest("#ed")){ED.old=sv.dataset.ver==="old";paintEd();}else setVer(id,sv.dataset.ver);return}
    const rb=e.target.closest("[data-rbox]");if(rb){const nid=rb.dataset.rbox;needMe(()=>{OPENR.add(nid);paint();const i=$(`#ed.on input[data-rin="${nid}"]`)||$(`input[data-rin="${nid}"]`);if(i){if(rb.dataset.at&&rb.dataset.at!==ME.name&&!i.value)i.value="@"+rb.dataset.at+" ";i.focus();i.setSelectionRange(i.value.length,i.value.length)}});return}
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
    if(t.id==="me"){if(AG)return;ME=ME||{uid:rid()};const n=prompt("Ваше имя ("+AIR.quick.join(", ")+" или своё)",ME.name||"");if(n&&n.trim()){ME.name=canon(n);ls.s(MEK,ME);paintMe();paint()}return}
    if(t.dataset.f){FILTER=t.dataset.f;ls.s("rv.filter",FILTER);paint();window.scrollTo({top:0});return}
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
    const t=e.target;let k=null;if(t.closest&&t.closest("#sheet"))k="sheet";else if(t.closest&&t.closest("#edside"))k="side";else if(t.dataset&&t.dataset.free)k="c:"+t.dataset.free;if(!k)return;e.preventDefault();addFiles(k,fs)});
  document.addEventListener("dragover",e=>{if(e.target.closest&&e.target.closest("#sheet,.card .body,#edside"))e.preventDefault()});
  document.addEventListener("drop",e=>{const z=e.target.closest&&e.target.closest("#sheet,.card,#edside");if(!z)return;e.preventDefault();const k=z.id==="sheet"?"sheet":z.id==="edside"?"side":"c:"+z.dataset.img;addFiles(k,e.dataTransfer.files)});
  document.addEventListener("keydown",e=>{const i=e.target;if(i.dataset&&i.dataset.free&&e.key==="Enter"){e.preventDefault();$(`button[data-send="${i.dataset.free}"]`).click()}});
  bindEd();
}

/* ---------- video: player over the page, comment with timecode and the paused frame ---------- */
let VID=null;
const tcode=t=>Math.floor(t/60)+":"+(t%60<10?"0":"")+(Math.floor(t%60*10)/10).toFixed(1);
function vidBox(){let b=$("#vp");if(b)return b;b=document.createElement("div");b.id="vp";
  b.innerHTML=`<div class="vh"><b></b><span class="sp"></span><button class="tool" data-vx="close" title="Закрыть (Esc)">✕</button></div><video controls loop playsinline crossorigin="anonymous"></video><div class="vf"><button class="btn" data-vx="back" title="Кадр назад">‹ кадр</button><button class="btn" data-vx="fwd" title="Кадр вперёд">кадр ›</button><button class="btn pri" data-vx="note">Комментарий к <span class="tc">0:00.0</span></button></div>`;
  document.body.appendChild(b);const v=$("video",b);
  const tick=()=>{$(".tc",b).textContent=tcode(v.currentTime);if(VID)requestAnimationFrame(tick)};b.tick=tick;
  b.addEventListener("click",e=>{if(e.target===b)return closeVid();const x=e.target.closest("[data-vx]");if(!x)return;const k=x.dataset.vx;
    if(k==="close")closeVid();if(k==="back"||k==="fwd"){v.pause();v.currentTime=Math.min(v.duration||0,Math.max(0,v.currentTime+(k==="fwd"?.04:-.04)))}if(k==="note")vidNote()});
  return b}
function openVid(id){const m=BYID[id];if(!m||!m.vid)return;const b=vidBox(),v=$("video",b);VID=id;$(".vh b",b).textContent=m.g+" · "+m.var;v.poster=IS(m);if(v.dataset.src!==m.vid){v.dataset.src=m.vid;v.src=m.vid}else v.currentTime=0;b.classList.add("on");v.play().catch(()=>{});b.tick()}
function closeVid(){const b=$("#vp");if(!b)return;$("video",b).pause();b.classList.remove("on");VID=null}
function vidNote(){const id=VID,v=$("#vp video"),t=tcode(v.currentTime),ed=ED.img===id;v.pause();
  const key=ed?"side":"c:"+id,inp=ed?$("#edtxt"):$(`input[data-free="${id}"]`);
  const c=document.createElement("canvas");c.width=v.videoWidth;c.height=v.videoHeight;
  try{c.getContext("2d").drawImage(v,0,0);c.toBlob(b=>{if(b)upOne(key,b)},"image/jpeg",.9)}catch(e){toast("Стоп-кадр не прикрепился, таймкод поставил")}
  closeVid();if(inp){inp.value=(inp.value.trim()?inp.value.trim()+" ":"")+t+" — ";inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);inp.scrollIntoView({block:"center"})}}
document.addEventListener("keydown",e=>{if(!VID)return;if(e.key==="Escape"){closeVid();e.preventDefault();e.stopImmediatePropagation()}else if(/^Arrow(Left|Right)$/.test(e.key)){const v=$("#vp video");v.pause();v.currentTime=Math.max(0,v.currentTime+(e.key==="ArrowRight"?.04:-.04));e.preventDefault();e.stopImmediatePropagation()}},true);

/* ---------- editor ---------- */
const ED={img:null,tool:ls.g("rv.tool","pin"),tone:ls.g(RVK+"tone","fix"),draft:null,drawing:false};
const PICO='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5L6 20"/></svg>';
const CLIP='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5l-8.6 8.6a5.5 5.5 0 01-7.8-7.8l9.2-9.2a3.7 3.7 0 015.2 5.2l-9.2 9.2a1.8 1.8 0 01-2.6-2.6l8.5-8.5"/></svg>';
const ICON={pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="4"/><path d="M12 14v7"/></svg>',
 draw:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 17c3-6 6 2 9-4s5-6 9-3"/></svg>',
 box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="6" width="16" height="12" rx="2"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L19 5M10 5h9v9"/></svg>'};
const TOOLN={pin:"Точка",draw:"Кисть",box:"Рамка",arrow:"Стрелка"};
function openEd(img){ED.img=img;ED.old=false;const fr0=$("#ed .frame");if(fr0)fr0.classList.remove("old");$("#ed").classList.add("on");document.body.style.overflow="hidden";paintEd();history.replaceState(null,"","#"+img)}
function closeEd(){const ta=$("#edtxt");if(ta&&(ta.value.trim()||stageAny("side"))&&!confirm("Общий комментарий не отправлен. Закрыть без него?"))return;if(ta)ta.value="";clearStage("side");$("#ed").classList.remove("on");document.body.style.overflow="";cancelDraft();history.replaceState(null,"",location.pathname+location.search);const c=$("#c-"+ED.img);ED.img=null;if(c)c.scrollIntoView({block:"center"})}
function stepEd(d){const ta=$("#edtxt");if((ta.value.trim()||stageAny("side"))&&!confirm("Общий комментарий не отправлен. Перейти к другому кадру без него?"))return;ta.value="";clearStage("side");const i=BYID[ED.img].i,n=IMGS[(i+d+IMGS.length)%IMGS.length];cancelDraft();openEd(n.id)}
function paintEd(){
  if(!ED.img)return;const m=BYID[ED.img],o=overall(m.id),my=myVote(m.id);
  $("#ed .t").innerHTML=`${esc(m.g)} <span>· ${esc(m.var)} · ${m.i+1}/${IMGS.length}</span>`;
  $("#tools").innerHTML=Object.keys(ICON).map(k=>`<button class="tool ${ED.tool===k?"on":""}" data-tool="${k}" title="${TOOLN[k]}">${ICON[k]}<span class="tn">${TOOLN[k]}</span></button>`).join("")+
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
  const ck=$("#edchk");if(ck)ck.innerHTML=(tt&&modeOf(m)==="side"?`<div class="edcmp"><div class="dl">${esc(tt.lbl)}</div>${sideFig(m,tt)}</div>`:"")+(m.vid?`<button class="btn vside" data-vid="${m.id}">▶ Смотреть видео</button>`:"")+`<div class="cmprow" style="margin:0 0 4px">${compBtn(m)}</div>`+compPanel(m)+'<div style="height:12px"></div>'+chkHtml(m,true);
  ED.ftone=ED.ftone||ls.g("rv.ftone","fix");
  $("#edtone").innerHTML=Object.keys(V).map(k=>`<button class="ft ${ED.ftone===k?"on":""}" data-ftone="${k}" style="--c:${V[k].hex}">${T[k]}</button>`).join("");
  const ns=numbered(m.id);$("#edn").textContent=ns.length?`Комментарии · ${ns.length}`:"Комментариев пока нет";
  if(!$("#edlist").contains(document.activeElement))$("#edlist").innerHTML=noteList(m.id)||`<div class="who" style="margin-top:6px">Точку, кисть, рамку или стрелку ставьте прямо на картинке.</div>`;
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
  fr.addEventListener("pointerdown",e=>{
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
  const up=()=>{if(!ED.drawing)return;ED.drawing=false;const d=ED.draft;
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
    if(t.dataset.tool){ED.tool=t.dataset.tool;ls.s("rv.tool",ED.tool);paintEd()}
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
      <div class="who" style="margin-top:8px;font-size:12px">${esc(m.id)}</div></div></div>`}).join("")}</div>`).join("");
}

function paint(){paintMe();if(PAGE==="summary")paintSummary();else{paintReview();paintEd()}}

/* ---------- boot ---------- */
paintMe();
if(PAGE==="summary"){
  document.addEventListener("click",e=>{if(e.target.closest("#pdf")){
    const imgs=$$("#sum img");Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r}))).then(()=>window.print())}});
}else bindReview();
if(AG)$$('a[href^="summary"]').forEach(a=>{const h=a.getAttribute("href");if(!h.includes("agency"))a.setAttribute("href",h+(h.includes("?")?"&":"?")+"agency")});
loadPrevNotes();
load().then(()=>{if(PAGE!=="summary"&&location.hash.length>1&&BYID[location.hash.slice(1)])openEd(location.hash.slice(1))});
setInterval(()=>{if(!document.hidden&&!ED.drawing&&!$("#sheet.on"))load()},8000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden){load();flush()}});
addEventListener("online",flush);flush();
})();
