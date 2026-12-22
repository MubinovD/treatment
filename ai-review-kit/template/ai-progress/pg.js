(()=>{
"use strict";
const AIR=window.AIR,SB={u:AIR.sb+"/rest/v1/shots",k:AIR.key},PID=AIR.prefix+"-progress";
const H={apikey:SB.k,Authorization:"Bearer "+SB.k,"Content-Type":"application/json"};
const MODE=document.body.dataset.mode,BASE=MODE==="edit"?"../":"";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls={g:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},s:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const rid=()=>Math.random().toString(36).slice(2,10);
const toast=t=>{const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove("on"),2400)};
const fmtT=t=>{const d=new Date(t);return d.toLocaleDateString("ru-RU",{day:"numeric",month:"short"})+", "+d.toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"})};

const ST=[["done","Сдали"],["fix","Вносятся правки"],["wip","В процессе"],["todo","Не начинали"]];
const STL=Object.fromEntries(ST);
const [L1,L2]=AIR.stages||["Кадр","Видео"],STG=!!AIR.stages;
const VS=[["done","Сдали"],["fix","Вносятся правки"],["wip",STG?"В процессе":"Генерится"],["todo","Не начинали"]];
const VSL=Object.fromEntries(VS);
const FB=[["ok","Утверждено"],["fix","Правки"],["no","Не подходит"],["wait","Ждём ответа"]];
const FBL=Object.fromEntries(FB);
const POST=[["comp","Ждёт докомпоза"],["fx","Ждёт эффекта"]];
const SIT=Object.fromEntries(AIR.groups);

const DEF=AIR.shots.map(x=>({...x})),ITS=[];let DYNI=[];
const PEOPLE=AIR.people;
const canon=n=>{const l=String(n||"").trim().toLowerCase();const p=PEOPLE.find(([c,a])=>c.toLowerCase()===l||a.includes(l));return p?p[0]:String(n||"").trim()};
let RV={}; // pid -> rows of review pages
const rounds=c=>ITS.filter(i=>i.shots.includes(c)).map(i=>i.n);
let ROWS={},ME=ls.g("rv.me",null),FILTER="all",PEND=ls.g(AIR.prefix+".pg.pend",{}),HIDE=ls.g(AIR.prefix+".pg.hide","both"),OPEN=new Set();
const theme=t=>{document.documentElement.dataset.theme=t;ls.s("pg.theme",t)};theme(ls.g("pg.theme","dark"));
const shot=d=>{const r=ROWS["pg:"+d.c]||{};const x={...d,...r,post:{...(r.post||{})}};if(x.bg&&!x.st)x.st="todo";if(x.bg&&!x.vst)x.vst="todo";return x};
const all=()=>DEF.map(shot);

async function loadDynIters(){try{const r=await fetch(SB.u+"?project_id=eq."+AIR.prefix+"-iters&select=id,data",{headers:H,cache:"no-store"});if(!r.ok)return;
  const rows=(await r.json()).map(x=>x.data).filter(d=>d&&!d.del);DYNI=rows.filter(d=>d.kind==="it-img");
  rows.filter(d=>d.kind==="it-meta").sort((a,b)=>a.n-b.n).forEach(m=>{const imgs=DYNI.filter(d=>d.n===m.n),shots=[...new Set(imgs.map(d=>d.code).filter(Boolean))];
    let it=ITS.find(i=>i.n===m.n);
    if(!it){it={n:m.n,url:"ai-review-n/?n="+m.n,pid:AIR.prefix+"-review-r"+m.n,date:m.date||"",frames:0,shots:[],title:m.title||""};ITS.push(it)}
    if(it.static0==null)it.static0=it.url.startsWith("ai-review-n")?0:it.frames;it.frames=it.static0+imgs.length;
    shots.forEach(c=>{if(!it.shots.includes(c))it.shots.push(c)});if(m.lastAdd)it.lastAdd=m.lastAdd;if(m.title)it.title=m.title});
  ITS.sort((a,b)=>a.n-b.n);const lk=document.getElementById("last");if(lk&&ITS.length){lk.hidden=false;lk.href=BASE+"../"+ITS[ITS.length-1].url}
  // newest AI frame per shot
  DEF.forEach(x=>{const l=DYNI.filter(d=>d.code===x.c).sort((a,b)=>b.n-a.n||(b.t||0)-(a.t||0))[0];if(l){x.ai=l.ut;x.aipg=(ITS.find(i=>i.n===l.n)||{url:"ai-review-n/?n="+l.n}).url+"#"+l.id}});
  paint();loadRV()}catch(e){}}
async function loadRV(){if(!ITS.length)return;try{const r=await fetch(SB.u+"?project_id=in.("+ITS.map(i=>i.pid).join(",")+")&select=id,project_id,data",{headers:H,cache:"no-store"});if(!r.ok)return;
  const j=await r.json(),n={};j.forEach(x=>{(n[x.project_id]=n[x.project_id]||[]).push({id:x.id,...x.data})});const ch=JSON.stringify(n)!==JSON.stringify(RV);RV=n;if(ch)paint()}catch(e){}}
function roundInfo(it){const rows=(RV[it.pid]||[]).filter(d=>!d.del),ppl={};
  rows.forEach(d=>{if(!d.name)return;const k=d.role==="agency"?AIR.agency:canon(d.name);const p=ppl[k]=ppl[k]||{n:0,sent:null,last:0};
    if(d.kind==="rv-sent")p.sent=Math.max(p.sent||0,d.t);else if(d.kind==="rv-note"||d.kind==="rv-reply"||d.kind==="rv-verdict"){p.n++;p.last=Math.max(p.last,d.u||d.t||0)}});
  AIR.people.map(p=>p[0]).forEach(k=>ppl[k]=ppl[k]||{n:0,sent:null,last:0});return ppl}
function roundsHtml(){if(!ITS.length)return"";const cur=ITS[ITS.length-1],first=c=>rounds(c)[0];
  const nm=c=>{const d=DEF.find(x=>x.c===c);return d?(d.short||d.l):c};
  const resp=it=>{const p=roundInfo(it);return Object.entries(p).map(([k,v])=>`<span class="rp ${v.sent&&!(it.lastAdd>v.sent)?"ok":v.n||v.sent?"part":"no"}" title="${v.sent?(it.lastAdd>v.sent?"Отметил до того, как добавили новые кадры ("+fmtT(v.sent)+")":"Отметил «оставил комментарии» "+fmtT(v.sent)):v.n?"Есть оценки и комментарии, но без отметки «готово»":"Ничего не оставил"}">${v.sent?(it.lastAdd>v.sent?"↻":"✓"):v.n?"•":"—"} ${esc(k)}${v.n?` <span class="mut">${v.n}</span>`:""}</span>`).join("")};
  const neu=cur.shots.filter(c=>first(c)===cur.n),old=cur.shots.filter(c=>first(c)!==cur.n);
  const base=location.href.replace(/ai-progress\/.*$/,"");
  return`<section class="rounds"><h2>Круги правок</h2>
  <div class="rcur"><div class="row"><b>Сейчас: итерация ${cur.n}${cur.title?" · «"+esc(cur.title)+"»":""}</b><button class="pill ren" data-ren="${cur.n}" title="Подписать итерацию">✎</button><span class="mut">${cur.date} · ${cur.frames} кадров · ${cur.shots.length} шотов</span><span class="sp"></span>
  <a class="pill" href="${BASE}../${cur.url}">Открыть</a><button class="pill" data-copy="${base+cur.url}">Ссылка для нас</button><button class="pill" data-copy="${base+cur.url+(cur.url.includes("?")?"&":"?")}agency">Ссылка для агентства</button></div>
  <div class="resp">${resp(cur)}</div>
  ${neu.length?`<div class="sh"><span class="mut">Новые шоты:</span> ${neu.map(nm).join(", ")}</div>`:""}${old.length?`<div class="sh"><span class="mut">Хвост с прошлых кругов:</span> ${old.map(c=>nm(c)+` <span class="mut">с ${first(c)}-й</span>`).join(", ")}</div>`:""}</div>
  <details><summary>Прошлые итерации</summary>${ITS.slice(0,-1).reverse().map(it=>`<div class="rold"><a href="${BASE}../${it.url}">Итерация ${it.n}${it.title?" · «"+esc(it.title)+"»":""}</a> <button class="pill ren" data-ren="${it.n}" title="Подписать итерацию">✎</button> <span class="mut">${it.date} · ${it.frames} кадров</span><div class="resp">${resp(it)}</div></div>`).join("")}</details></section>`}
async function load(){
  try{const r=await fetch(SB.u+"?project_id=eq."+PID+"&select=id,data",{headers:H,cache:"no-store"});if(!r.ok)throw 0;
    const j=await r.json(),n={};j.forEach(x=>{if(x.data&&x.data.kind==="pg")n[x.id]=x.data});Object.assign(n,PEND);
    const ch=JSON.stringify(n)!==JSON.stringify(ROWS);ROWS=n;if(ch||!load.d)paint();load.d=1}
  catch(e){if(!load.d){paint();load.d=1}}
}
async function flush(){const ids=Object.keys(PEND);if(!ids.length)return;
  try{const r=await fetch(SB.u+"?on_conflict=id",{method:"POST",headers:{...H,Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(ids.map(id=>({id,project_id:PID,data:PEND[id]})))});
    if(!r.ok)throw 0;ids.forEach(i=>delete PEND[i]);ls.s(AIR.prefix+".pg.pend",PEND)}
  catch(e){toast("Нет связи — сохраню, когда появится")}}
function save(c,patch){
  if(!ME||!ME.name){const n=prompt("Как вас зовут? Имя видно рядом с изменением.");if(!n||!n.trim())return false;ME={uid:(ME&&ME.uid)||rid(),name:n.trim()};ls.s("rv.me",ME)}
  const cur=ROWS["pg:"+c]||{};const d={...cur,...patch,kind:"pg",c,by:ME.name,u:Date.now()};
  ROWS["pg:"+c]=d;PEND["pg:"+c]=d;ls.s(AIR.prefix+".pg.pend",PEND);flush();return true}

function vstats(){const b=all().filter(x=>x.bg),n=b.length,cnt={};VS.forEach(([k])=>cnt[k]=b.filter(x=>x.vst===k).length);return{n,cnt,pct:n?Math.round(100*cnt.done/n):0}}
function stats(){const b=all().filter(x=>x.bg),n=b.length,cnt={};ST.forEach(([k])=>cnt[k]=b.filter(x=>x.st===k).length);return{n,cnt,pct:n?Math.round(100*cnt.done/n):0}}
function bar(){const s=stats();return`<div class="pbar">${ST.map(([k])=>`<i class="s-${k}" style="width:${s.n?100*s.cnt[k]/s.n:0}%"></i>`).join("")}</div>`}
function progress(){const s=stats();
  return`<div class="phead"><div class="big">${STG?L1+": ":""}<b>${s.cnt.done}</b> из ${s.n} кадров сдали<span class="pct">${s.pct}%</span></div>${bar()}
  <div class="legend">${ST.map(([k,n])=>`<button class="lg ${FILTER===k?"on":""}" data-f="${k}"><i class="dot s-${k}"></i>${n} <span>${s.cnt[k]}</span></button>`).join("")}${FILTER!=="all"?`<button class="lg" data-f="all">Показать все</button>`:""}<span class="sp"></span><label class="sw">Скрыть <select class="sel hsel" id="hide"><option value="" ${!HIDE?"selected":""}>ничего</option><option value="frame" ${HIDE==="frame"?"selected":""}>${STG?"где сдан этап «"+L1+"»":"со сданным кадром"}</option><option value="both" ${HIDE==="both"?"selected":""}>${STG?"где сданы оба этапа":"где сданы кадр и видео"}</option></select></label></div>
  <div class="vrow"><div class="big sm">${L2}: <b>${vstats().cnt.done}</b> из ${vstats().n} сдали<span class="pct">${vstats().pct}%</span></div><div class="pbar thin">${VS.map(([k])=>`<i class="s-${k}" style="width:${vstats().n?100*vstats().cnt[k]/vstats().n:0}%"></i>`).join("")}</div>
  <div class="legend sm">${VS.map(([k,n])=>`<span class="lgv"><i class="dot s-${k}"></i>${n} <span>${vstats().cnt[k]}</span></span>`).join("")}</div></div>
  <p class="note">${STG?`Сначала утверждаем этап «${esc(L1)}», потом переходим к этапу «${esc(L2)}». В прогрессе только кадры, где меняем фон: ${s.n}.`:`Видео генерируют после того, как утвердили кадр. Считаются только ${s.n} кадров, где меняем фон. «Сдали» — замену ИИ-фона утвердили.`}</p></div>`}

const img=(src,cls,alt)=>src?`<img class="${cls||""}" src="${src}" onerror="this.remove()" loading="lazy" alt="${esc(alt||"")}">`:"";
function thumbs(x){const ai=x.ai?(/^https?:/.test(x.ai)?x.ai:BASE+"../"+x.ai):x.pv&&!AIR.pvLabel?BASE+"../ai-review-pv/"+x.pv+"_k.jpg":"";
  return`<div class="th"><figure><figcaption>Съёмка</figcaption>${img(BASE+"st/"+x.c+".jpg")}</figure>${x.bg?`<figure><figcaption>${x.ai?"ИИ-фон, последняя версия":x.pv&&!AIR.pvLabel?"Превиз":"ИИ-фон"}</figcaption>${ai?(x.aipg?`<a href="${BASE}../${x.aipg}">${img(ai)}</a>`:img(ai)):`<div class="empty">Нет версии</div>`}</figure>`:""}</div>`}
function fbView(lbl,v,t){return`<div class="fb"><span class="who">${lbl}</span>${v?`<span class="chip f-${v}">${FBL[v]}</span>`:`<span class="chip f-none">—</span>`}${t?`<span class="ft">${esc(t)}</span>`:""}</div>`}
function cardView(x){
  return`<article class="card st-${x.st}" id="s-${x.c}">${thumbs(x)}<div class="bd">
  <div class="row"><h3>${esc(x.l)}</h3>${x.n?`<span class="mut">шот ${x.n}</span>`:""}${rounds(x.c).length?`<span class="mut">итерации ${rounds(x.c).join(", ")}</span>`:""}<span class="sp"></span>${x.bg?`<span class="chip s-${x.st}" title="${L1}">${L1}: ${STL[x.st]}</span><span class="chip s-${x.vst}" title="${L2}">${L2}: ${VSL[x.vst]}</span>`:""}</div>
  ${x.bg?fbView(AIR.teamLabel,x.dr,x.drt)+fbView("Агентство / клиент",x.ag,x.agt):""}
  ${POST.filter(([k])=>x.post[k]).length?`<div class="tags">${POST.filter(([k])=>x.post[k]).map(([k,n])=>`<span class="tag">${n}</span>`).join("")}</div>`:""}
  ${x.note?`<p class="nt">${esc(x.note)}</p>`:""}
  <div class="row foot">${x.aipg?`<a href="${BASE}../${x.aipg}">Открыть в отборе</a>`:""}<span class="sp"></span>${x.by?`<span class="mut">${esc(x.by)} · ${fmtT(x.u)}</span>`:""}</div>
  </div></article>`}
const seg=(name,c,opts,cur,clear)=>`<div class="seg">${opts.map(([k,n])=>`<button data-set="${name}" data-c="${c}" data-v="${k}" class="${cur===k?"on v-"+k:""}">${n}</button>`).join("")}${clear&&cur?`<button data-set="${name}" data-c="${c}" data-v="" class="clr" title="Сбросить">✕</button>`:""}</div>`;
const sel=(name,c,opts,cur,empty)=>`<select class="sel v-${cur||"none"}" data-sel="${name}" data-c="${c}">${empty?`<option value="" ${cur?"":"selected"}>—</option>`:""}${opts.map(([k,n])=>`<option value="${k}" ${cur===k?"selected":""}>${n}</option>`).join("")}</select>`;
function cardEdit(x){const op=OPEN.has(x.c),ai=x.ai?(/^https?:/.test(x.ai)?x.ai:BASE+"../"+x.ai):x.pv&&!AIR.pvLabel?BASE+"../ai-review-pv/"+x.pv+"_k.jpg":"";
  const hasTx=x.drt||x.agt||x.note||POST.some(([k])=>x.post[k]);
  return`<div class="er st-${x.st||"none"} ${op?"op":""}" id="s-${x.c}">
  <div class="erm"><div class="eth">${img(BASE+"st/"+x.c+".jpg")}${x.bg&&ai?img(ai):""}</div>
  <div class="enm"><b>${esc(x.short||x.l)}</b><span class="mut">${rounds(x.c).length?"итер. "+rounds(x.c).join(", "):x.bg?"":"фон не меняем"}</span></div>
  ${x.bg?`<label class="ef"><span>${L1}</span>${sel("st",x.c,ST,x.st)}</label><label class="ef"><span>${L2}</span>${sel("vst",x.c,VS,x.vst)}</label>
  <label class="ef"><span>${esc(AIR.teamLabel)}</span>${sel("dr",x.c,FB,x.dr,1)}</label><label class="ef"><span>Агентство</span>${sel("ag",x.c,FB,x.ag,1)}</label>`:`<span class="sp"></span>`}
  <button class="emore" data-open="${x.c}" title="Комментарии и детали">${hasTx?'<i class="hd"></i>':""}${op?"Свернуть":"Ещё"}</button></div>
  ${op?`<div class="erx">
   ${x.bg?`<input class="tx" data-tx="drt" data-c="${x.c}" value="${esc(x.drt||"")}" placeholder="${esc(AIR.teamLabel)}: что сказали">
   <input class="tx" data-tx="agt" data-c="${x.c}" value="${esc(x.agt||"")}" placeholder="Агентство: что сказали">`:""}
   <textarea class="tx" data-tx="note" data-c="${x.c}" rows="2" placeholder="Комментарий к кадру">${esc(x.note||"")}</textarea>
   <div class="row">${POST.map(([k,n])=>`<label class="sw"><input type="checkbox" data-post="${k}" data-c="${x.c}" ${x.post[k]?"checked":""}> ${n}</label>`).join("")}<label class="sw"><input type="checkbox" data-bg="${x.c}" ${x.bg?"checked":""}> Меняем фон</label><span class="sp"></span>${x.aipg?`<a href="${BASE}../${x.aipg}">Открыть в отборе</a>`:""}${x.by?`<span class="mut">${esc(x.by)} · ${fmtT(x.u)}</span>`:""}</div>
  </div>`:""}</div>`}
function paint(){
  if($("input.tx:focus,textarea.tx:focus,select:focus"))return; // don't wipe typing
  const xs=all(),card=MODE==="edit"?cardEdit:cardView;
  $("#prog").innerHTML=progress()+(MODE==="edit"?"":roundsHtml());
  const vis=x=>(FILTER==="all"||x.st===FILTER)&&!(FILTER==="all"&&((HIDE==="frame"&&x.st==="done")||(HIDE==="both"&&x.st==="done"&&(x.vst||"todo")==="done")));
  let h="";
  Object.keys(SIT).forEach(s=>{const g=xs.filter(x=>x.s===s&&x.bg&&vis(x));if(!g.length)return;
    h+=`<section class="grp"><h2>${SIT[s]} <span>${g.length}</span></h2><div class="${MODE==="edit"?"elist":"cards"}">${g.map(card).join("")}</div></section>`});
  const nb=xs.filter(x=>!x.bg);
  if(nb.length&&FILTER==="all")h+=`<details class="grp nobg"><summary>Без замены фона — в прогресс не входят <span>${nb.length}</span></summary><div class="${MODE==="edit"?"elist":"cards small"}">${nb.map(card).join("")}</div></details>`;
  const hidden=xs.filter(x=>x.bg&&x.st==="done"&&(x.vst||"todo")==="done").length;
  $("#list").innerHTML=h||`<p class="mut">Нет кадров с этим статусом.</p>`;
  const me=$("#me");if(me)me.textContent=ME&&ME.name?ME.name:"Представиться";
}
document.addEventListener("click",e=>{
  const rn=e.target.closest("[data-ren]");if(rn){const n=+rn.dataset.ren,it=ITS.find(i=>i.n===n)||{};const t=prompt("Подпись итерации "+n,it.title||"");if(t===null)return;
    fetch(SB.u+"?project_id=eq."+AIR.prefix+"-iters&id=eq.itm:"+n+"&select=data",{headers:H,cache:"no-store"}).then(r=>r.json()).then(j=>{const old=(j[0]&&j[0].data)||{kind:"it-meta",n,static:!String(it.url||"").startsWith("ai-review-n"),created:Date.now()};
      return fetch(SB.u+"?on_conflict=id",{method:"POST",headers:{...H,Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify([{id:"itm:"+n,project_id:AIR.prefix+"-iters",data:{...old,title:t.trim()}}])})}).then(r=>{if(!r.ok)throw 0;it.title=t.trim();paint();toast("Подпись сохранена")}).catch(()=>toast("Не сохранилось, попробуйте ещё раз"));return}
  const cp=e.target.closest("[data-copy]");if(cp){const u=cp.dataset.copy;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast("Ссылка скопирована")).catch(()=>prompt("Скопируйте ссылку",u));return}
  const ob=e.target.closest("[data-open]");if(ob){const c=ob.dataset.open;OPEN.has(c)?OPEN.delete(c):OPEN.add(c);paint();return}
  if(e.target.closest("#theme")){theme(document.documentElement.dataset.theme==="light"?"dark":"light");return}
  const f=e.target.closest("[data-f]");if(f){FILTER=f.dataset.f;paint();return}
  const s=e.target.closest("[data-set]");if(s){const p={};p[s.dataset.set]=s.dataset.v;if(save(s.dataset.c,p)){paint();toast("Сохранено")}return}
  if(e.target.id==="me"){const n=prompt("Ваше имя",(ME&&ME.name)||"");if(n&&n.trim()){ME={uid:(ME&&ME.uid)||rid(),name:n.trim()};ls.s("rv.me",ME);paint()}}
});
document.addEventListener("change",e=>{const t=e.target;
  if(t.id==="hide"){HIDE=t.value;ls.s(AIR.prefix+".pg.hide",HIDE);t.blur();paint();return}
  if(t.dataset.sel){const p={};p[t.dataset.sel]=t.value;t.blur();if(save(t.dataset.c,p)){toast("Сохранено");paint()}return}
  if(t.dataset.bg){const x=shot(DEF.find(d=>d.c===t.dataset.bg));if(save(x.c,{bg:t.checked,st:x.st||"todo"})){paint();toast(t.checked?"Кадр учитывается в прогрессе":"Кадр убран из прогресса")}else t.checked=!t.checked;return}
  if(t.dataset.post){const x=shot(DEF.find(d=>d.c===t.dataset.c));const post={...x.post,[t.dataset.post]:t.checked};if(save(x.c,{post}))toast("Сохранено");else t.checked=!t.checked;return}
  if(t.dataset.tx){const p={};p[t.dataset.tx]=t.value.trim();if(save(t.dataset.c,p))toast("Сохранено");setTimeout(paint,50)}
});
paint();load();loadDynIters();loadRV();flush();setInterval(()=>{load();loadRV()},20000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)load()});
})();
