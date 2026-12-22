(()=>{
"use strict";
const AIR=window.AIR,SBU=AIR.sb,K=AIR.key;
const REST=SBU+"/rest/v1/shots",ST=SBU+"/storage/v1/object/",H={apikey:K,Authorization:"Bearer "+K};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls={g:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},s:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const toast=t=>{const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove("on"),2600)};
const rid=()=>Math.random().toString(36).slice(2,8);
const S=window.RV_STATIC;
const PVB={};S.pv.forEach(p=>PVB[p.key]=p);
const theme=t=>{document.documentElement.dataset.theme=t;ls.s("pg.theme",t)};
$("#theme").onclick=()=>theme(document.documentElement.dataset.theme==="light"?"dark":"light");

const codeOf=n=>(AIR.match(n)||{}).c||"";
const varOf=(n)=>AIR.variant(n);
const idOf=n=>n.replace(/\.[a-z0-9]+$/i,"").replace(/\s*\(\d+\)$/,"").replace(/[^\w.-]+/g,"_");
const pidOf=src=>/^dyn-(\d+)$/.test(src)?AIR.prefix+"-review-r"+src.slice(4):"";
const thumbOf=c=>c.u?(c.ut||c.u):"../"+c.src+"/t/"+c.id+".jpg";

let DYN=[],FILES=[],MODE="new",TARGET=0;
/* ---- visual check: compare each new frame with every earlier frame ---- */
const FW=48,FH=32,FEAT={};
function featFrom(src){const cv=document.createElement("canvas");cv.width=FW;cv.height=FH;const cx=cv.getContext("2d",{willReadFrequently:true});cx.drawImage(src,0,0,FW,FH);
  const d=cx.getImageData(0,0,FW,FH).data,g=new Float32Array(FW*FH),c=new Float32Array(FW*FH*3);
  for(let i=0;i<FW*FH;i++){const r=d[i*4],gg=d[i*4+1],b=d[i*4+2];g[i]=.3*r+.59*gg+.11*b;c[i*3]=r;c[i*3+1]=gg;c[i*3+2]=b}
  const e=new Float32Array(FW*FH);for(let y=1;y<FH-1;y++)for(let x=1;x<FW-1;x++){const i=y*FW+x,gx=g[i+1]-g[i-1]+.5*(g[i+1-FW]-g[i-1-FW]+g[i+1+FW]-g[i-1+FW]),gy=g[i+FW]-g[i-FW]+.5*(g[i+FW+1]-g[i-FW+1]+g[i+FW-1]-g[i-FW-1]);e[i]=Math.hypot(gx,gy)}
  return{e:nz(e),c:nz(c),g:nz(g)}}
function nz(a){let m=0;for(const v of a)m+=v;m/=a.length;let s=0;for(let i=0;i<a.length;i++){a[i]-=m;s+=a[i]*a[i]}s=Math.sqrt(s)||1;for(let i=0;i<a.length;i++)a[i]/=s;return a}
const dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
const sim=(a,b)=>!a||!b?0:.45*dot(a.e,b.e)+.3*dot(a.c,b.c)+.25*dot(a.g,b.g);
function loadFeat(c){const k=c.src+"/"+c.id;if(FEAT[k])return FEAT[k];
  return FEAT[k]=new Promise(res=>{const im=new Image();im.crossOrigin="anonymous";im.onload=()=>{try{res(featFrom(im))}catch(e){res(null)}};im.onerror=()=>res(null);im.src=thumbOf(c)})}
async function analyse(){const cat=catalog();
  for(const f of FILES){if(!f.feat){try{const bm=await createImageBitmap(f.file,{resizeWidth:FW*2,resizeHeight:FH*2,resizeQuality:"medium"});f.feat=featFrom(bm);bm.close&&bm.close()}catch(e){f.feat=null}}}
  const fs=await Promise.all(cat.map(loadFeat));const N=targetN();
  FILES.forEach(f=>{if(!f.feat)return;const sc=cat.map((c,i)=>({c,s:sim(f.feat,fs[i])})).sort((a,b)=>b.s-a.s);
    f.best=sc[0];f.bestSame=sc.find(x=>x.c.code===f.code&&x.c.it<N);const pc=cat.find(c=>c.src+"/"+c.id===f.prevKey);f.prevS=pc?(sc.find(x=>x.c===pc)||{}).s:null;f.ana=1});
  paint()}
function verdict(f){if(!f.ana)return{lvl:"wait",txt:"сверяю…"};const pct=x=>Math.round(Math.max(0,x)*100)+"%";
  const b=f.best;if(b&&b.s>.985)return{lvl:"bad",txt:`похоже, этот кадр уже был: ит. ${b.c.it} · ${b.c.var} (${pct(b.s)})`,dup:1};
  if(!f.code)return b&&b.c.code?{lvl:"bad",txt:`шот не узнан по имени — по картинке похоже на ${shortCode(b.c.code)} (${pct(b.s)})`,sug:b.c}:{lvl:"bad",txt:"шот не узнан — выберите вручную"};
  if(b&&b.c.code&&b.c.code!==f.code&&b.s-((f.bestSame||{}).s||0)>.15&&b.s>.35)return{lvl:"bad",txt:`по картинке больше похоже на ${shortCode(b.c.code)} (${pct(b.s)}), а не на ${shortCode(f.code)}`,sug:b.c};
  if(f.prevKey&&f.prevS!=null&&f.bestSame&&f.bestSame.c.src+"/"+f.bestSame.c.id!==f.prevKey&&f.bestSame.s-f.prevS>.15)return{lvl:"warn",txt:`лучше совпадает с ит. ${f.bestSame.c.it} · ${f.bestSame.c.var} (${pct(f.bestSame.s)})`,sug:f.bestSame.c,keepCode:1};
  if(!f.prevKey)return{lvl:"warn",txt:"нет прошлой версии этого шота — встанет как новый"};
  if(f.prevS!=null&&f.prevS<.45)return{lvl:"warn",txt:`слабое совпадение с прошлой версией (${pct(f.prevS)}) — проверьте`};
  return{lvl:"ok",txt:`совпадает с прошлой версией на ${pct(f.prevS||0)}`}}
function applySug(f,c){f.code=c.code||f.code;const cs=prevCands(f.code);f.prevKey=c.src+"/"+c.id;if(!cs.some(x=>x.src+"/"+x.id===f.prevKey))f.prevKey=cs[0]?cs[0].src+"/"+cs[0].id:"";f.pv=(S.byCode[f.code]||{}).pv||f.pv;f.g=c.g||f.g;
  const pc=catalog().find(x=>x.src+"/"+x.id===f.prevKey);f.ana=0;analyse()}
const ME=ls.g("rv.me",null);
async function loadDyn(){try{const r=await fetch(REST+"?project_id=eq."+AIR.prefix+"-iters&select=id,data",{headers:H,cache:"no-store"});DYN=(await r.json()).map(x=>x.data).filter(d=>d&&!d.del)}catch(e){DYN=[]}}
const dynMetas=()=>DYN.filter(d=>d.kind==="it-meta").sort((a,b)=>a.n-b.n);
const nextN=()=>Math.max(S.lastStatic,...dynMetas().map(m=>m.n))+1;
function catalog(){ // every earlier frame, newest first
  const dyn=DYN.filter(d=>d.kind==="it-img").map(d=>({id:d.id,g:d.g,var:d.var,w:d.w,h:d.h,u:d.u,ut:d.ut,src:"dyn-"+d.n,it:d.n,code:d.code}));
  return dyn.concat(S.prev).sort((a,b)=>b.it-a.it)}
const targetN=()=>MODE==="new"?nextN():TARGET;
function prevCands(code){const N=targetN();return catalog().filter(c=>c.code===code&&c.it<N)}

function paintMode(){const n=nextN(),ex=[...new Set([S.lastStatic,...dynMetas().map(m=>m.n)])].filter(Boolean);
  if(MODE!=="new"&&!ex.includes(TARGET))TARGET=ex[ex.length-1];
  $("#mode").innerHTML=`<label><input type="radio" name="m" value="new" ${MODE==="new"?"checked":""}> Новая итерация №${n}</label>
  ${ex.length?`<label><input type="radio" name="m" value="add" ${MODE==="add"?"checked":""}> Добавить в итерацию <select class="sel hsel" id="tgt">${ex.slice().reverse().map(k=>`<option value="${k}" ${k===TARGET?"selected":""}>№${k}</option>`).join("")}</select></label>`:""}`;
  const ti=$("#title");if(!ti.dataset.touched||ti.dataset.for!==String(targetN())){ti.value=suggestTitle();ti.dataset.for=String(targetN());delete ti.dataset.touched}
  $("#tlbl").textContent=MODE==="new"?"Подпись итерации":"Подпись итерации №"+TARGET+" (можно переименовать)"}
function curMeta(n){return dynMetas().find(m=>m.n===n)}
function shortCode(c){const x=AIR.shots.find(s=>s.c===c);return x?(x.short||x.l):c}
function suggestTitle(){const N=targetN(),m=curMeta(N);if(MODE!=="new"&&m&&m.title)return m.title;
  const cs=[...new Set(FILES.map(f=>f.code).filter(Boolean))];const d=new Date().toLocaleDateString("ru-RU",{day:"2-digit",month:"2-digit"});
  return cs.length?`${d} · ${cs.map(shortCode).join(", ")}`:""}
document.addEventListener("input",e=>{if(e.target.id==="title")e.target.dataset.touched=1});
document.addEventListener("change",e=>{const t=e.target;
  if(t.name==="m"){MODE=t.value;if(MODE==="add"&&!TARGET)TARGET=+($("#tgt")||{}).value||S.lastStatic;FILES.forEach(autoFill);paint();analyse();return}
  if(t.id==="tgt"){TARGET=+t.value;MODE="add";FILES.forEach(autoFill);paint();return}
  if(t.dataset.k!=null){const f=FILES[+t.dataset.i];f[t.dataset.k]=t.value;if(t.dataset.k==="code"){autoFill(f,true)}paint();analyse()}
  if(t.id==="title"){t.dataset.touched=1}
});

function autoFill(f,force){if(!f.code&&!force)f.code=codeOf(f.name);
  const cs=prevCands(f.code);if(force||f.prevKey==null||!cs.some(c=>c.src+"/"+c.id===f.prevKey))f.prevKey=cs[0]?cs[0].src+"/"+cs[0].id:"";
  if(force||f.pv==null)f.pv=(S.byCode[f.code]||{}).pv||"";
  const p=cs[0];f.g=p?p.g:((S.byCode[f.code]||{}).l||AIR.name);}
function poster(file){return new Promise((res,rej)=>{const v=document.createElement("video"),u=URL.createObjectURL(file),end=()=>URL.revokeObjectURL(u);v.muted=true;v.playsInline=true;v.preload="auto";
  v.onloadeddata=()=>{v.currentTime=v.duration/2};v.onerror=()=>{end();rej(0)};
  v.onseeked=()=>{const c=document.createElement("canvas");c.width=v.videoWidth;c.height=v.videoHeight;c.getContext("2d").drawImage(v,0,0);end();c.toBlob(b=>b?res(b):rej(0),"image/jpeg",.92)};v.src=u})}
async function addVideo(file){const name=file.name;if(FILES.some(f=>f.name===name&&f.size===file.size)){toast("Дубликат пропущен: "+name);return}
  if(file.size>50*1048576){toast("Видео больше 50 МБ: "+name);return}
  try{const p=await poster(file),f={file:p,vfile:file,name,size:file.size,url:URL.createObjectURL(p),code:"",var:varOf(name,""),st:""};autoFill(f);FILES.push(f);paint();analyse()}catch(e){toast("Браузер не открыл видео: "+name)}}
function addFiles(list){[...list].filter(f=>/\.mp4$/i.test(f.name)).forEach(addVideo);[...list].filter(f=>/^image\//.test(f.type)||/\.(png|jpe?g|webp)$/i.test(f.name)).forEach(file=>{
  const name=file.name;if(FILES.some(f=>f.name.replace(/\s*\(\d+\)(\.\w+)$/,"$1")===name.replace(/\s*\(\d+\)(\.\w+)$/,"$1")&&f.size===file.size)){toast("Дубликат пропущен: "+name);return}
  const f={file,name,size:file.size,url:URL.createObjectURL(file),code:"",var:varOf(name,""),st:""};autoFill(f);FILES.push(f)});paint();analyse()}
const dz=$("#drop");dz.onclick=()=>$("#file").click();$("#file").onchange=e=>{addFiles(e.target.files);e.target.value=""};
["dragenter","dragover"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add("on")}));
["dragleave","drop"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove("on")}));
dz.addEventListener("drop",e=>addFiles(e.dataTransfer.files));
document.addEventListener("click",e=>{const x=e.target.closest("[data-rm]");if(x){FILES.splice(+x.dataset.rm,1);paint();return}
  const a=e.target.closest("[data-sug]");if(a){const f=FILES[+a.dataset.sug],v=verdict(f);if(v.sug)applySug(f,v.sug);return}
  const o=e.target.closest("[data-onlybad]");if(o){ONLYBAD=!ONLYBAD;paint()}});
let ONLYBAD=false;

const codes=()=>AIR.shots.map(x=>x.c);
function paint(){paintMode();
  $("#fl").innerHTML=FILES.map((f,i)=>{const cs=prevCands(f.code),pc=cs.find(c=>c.src+"/"+c.id===f.prevKey),pv=PVB[f.pv];
    const v=verdict(f);if(ONLYBAD&&v.lvl==="ok")return"";
    return`<div class="fr lv-${v.lvl}"><div class="pic"><img src="${f.url}" alt=""><span class="pp">${(f.size/1048576).toFixed(1)} МБ</span></div><div>
    <div class="row"><div class="fn">${esc(f.name)}${f.code?"":`<span class="st err">шот не узнан — выберите</span>`}</div><span class="sp"></span>${f.st?`<span class="st ${f.st==="готово"?"ok":/ошибка/.test(f.st)?"err":""}">${esc(f.st)}</span>`:`<button class="x" data-rm="${i}" title="Убрать">✕</button>`}</div>
    <div class="fg"><label>Шот<select class="sel" data-i="${i}" data-k="code"><option value="">—</option>${codes().map(c=>`<option value="${c}" ${c===f.code?"selected":""}>${esc((S.byCode[c]||{}).l||c)}</option>`).join("")}</select></label>
    <label>Вариант<input class="tx" data-i="${i}" data-k="var" value="${esc(f.var)}"></label>
    <label>Прошлая версия<select class="sel" data-i="${i}" data-k="prevKey"><option value="">— нет —</option>${cs.map(c=>`<option value="${esc(c.src+"/"+c.id)}" ${c.src+"/"+c.id===f.prevKey?"selected":""}>ит. ${c.it} · ${esc(c.var)}</option>`).join("")}</select></label>
    <label>${esc(AIR.pvLabel||"Превиз")}<select class="sel" data-i="${i}" data-k="pv"><option value="">— нет —</option>${S.pv.map(p=>`<option value="${p.key}" ${p.key===f.pv?"selected":""}>${esc(p.name)}${p.it>1?" · обновл.":""}</option>`).join("")}</select></label></div>
    <div class="vd lv-${v.lvl}">${v.lvl==="ok"?"✓":v.lvl==="wait"?"…":"⚠"} ${esc(v.txt)}${v.sug&&!v.dup?` <button class="pill sm" data-sug="${i}">Принять</button>`:""}${v.dup?` <button class="pill sm" data-rm="${i}">Убрать</button>`:""}</div>
    <div class="pvw">${pc?`<div><img src="${esc(thumbOf(pc))}" alt=""><span>прошлая</span></div>`:""}${pv?`<div><img src="../ai-review-pv/${pv.key}_k.jpg" alt=""><span>${esc((AIR.pvLabel||"Превиз").toLowerCase())}</span></div>`:""}</div>
    </div></div>`}).join("");
  const n=FILES.length,bad=FILES.filter(f=>!f.code).length,dbt=FILES.filter(f=>["bad","warn"].includes(verdict(f).lvl)).length;
  $("#sum").innerHTML=n?`${n} кадр${n===1?"":n<5?"а":"ов"} → ${MODE==="new"?"новая итерация №"+nextN():"добавка в итерацию №"+TARGET}${dbt?` · <b class="lv-t">проверьте ${dbt}</b> <button class="pill sm" data-onlybad>${ONLYBAD?"Показать все":"Только сомнительные"}</button>`:FILES.some(f=>!f.ana)?" · сверяю с прошлыми кадрами…":" · всё совпало"}`:"";
  $("#go").disabled=!n||BUSY;
  const rn=$("#ren");if(rn)rn.style.display=MODE==="add"&&!n?"":"none"}

/* ---- processing & upload ---- */
async function toJpeg(file,w){const bm=await createImageBitmap(file);const sc=Math.min(1,w/bm.width),cw=Math.round(bm.width*sc),ch=Math.round(bm.height*sc);
  const cv=document.createElement("canvas");cv.width=cw;cv.height=ch;const cx=cv.getContext("2d");cx.imageSmoothingQuality="high";cx.drawImage(bm,0,0,cw,ch);
  const b=await new Promise(r=>cv.toBlob(r,"image/jpeg",w>1000?.86:.8));const W=bm.width,Hh=bm.height;bm.close&&bm.close();return{b,W,H:Hh}}
async function up(path,blob,ct="image/jpeg"){for(let a=0;a<3;a++){try{const r=await fetch(ST+"media/"+path,{method:"POST",headers:{...H,"Content-Type":ct,"cache-control":"max-age=31536000"},body:blob});if(r.ok)return ST+"public/media/"+path}catch(e){}}throw new Error("upload")}
async function putRows(rows){const r=await fetch(REST+"?on_conflict=id",{method:"POST",headers:{...H,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(rows)});if(!r.ok)throw new Error("db")}
let BUSY=false;
$("#go").onclick=async()=>{if(BUSY||!FILES.length)return;
  const dbt=FILES.filter(f=>["bad","warn"].includes(verdict(f).lvl)).length;if(dbt&&!confirm(`Сомнительных строк: ${dbt} (подсвечены). Всё равно загрузить?`))return;
  BUSY=true;paint();await loadDyn();
  const N=targetN(),isNew=MODE==="new",now=Date.now(),by=(ME&&ME.name)||"";
  const existing=new Set(DYN.filter(d=>d.kind==="it-img"&&d.n===N).map(d=>d.id));
  const done=[];let ord=DYN.filter(d=>d.kind==="it-img"&&d.n===N).length;
  for(const f of FILES){if(f.st==="готово")continue;
    try{f.st="сжимаю…";paint();const full=await toJpeg(f.file,2400),th=await toJpeg(f.file,720);
      let id=idOf(f.name);while(existing.has(id))id+="_"+rid();existing.add(id);
      f.st="загружаю…";paint();const k=rid(),u=await up(`${AIR.prefix}-iters/r${N}/${id}-${k}.jpg`,full.b),ut=await up(`${AIR.prefix}-iters/r${N}/t/${id}-${k}.jpg`,th.b);
      const vid=f.vfile?await up(`${AIR.prefix}-iters/r${N}/v/${id}-${k}.mp4`,f.vfile,"video/mp4"):"";
      const pc=catalog().find(c=>c.src+"/"+c.id===f.prevKey);
      const d={kind:"it-img",n:N,id,code:f.code,g:f.g||AIR.name,var:f.var,w:full.W,h:full.H,u,ut,pv:f.pv||"",ord:ord++,by,t:now};
      if(vid)d.vid=vid;
      if(pc){d.prev=pc.u?pc.u:pc.src+"/img/"+pc.id;d.prevName="итерация "+pc.it+(pc.var?" ("+pc.var+")":"");d.prevRef={pid:pidOf(pc.src),img:pc.id}}
      if(!isNew)d.addT=now;
      await putRows([{id:`it:${N}:${id}`,project_id:AIR.prefix+"-iters",data:d}]);f.st="готово";done.push(d);paint()}
    catch(e){f.st="ошибка — нажмите «Загрузить» ещё раз";paint()}}
  try{const metaId="itm:"+N,old=DYN.find(d=>d.kind==="it-meta"&&d.n===N);const all=DYN.filter(d=>d.kind==="it-img"&&d.n===N).concat(done);
    const meta={...(old||{}),kind:"it-meta",n:N,title:$("#title").value.trim()||(old&&old.title)||"",date:(old&&old.date)||new Date().toLocaleDateString("ru-RU",{day:"2-digit",month:"2-digit"}),created:(old&&old.created)||now,frames:all.length,shots:[...new Set(all.map(d=>d.code).filter(Boolean))],by};
    if(!isNew)meta.lastAdd=now;
    if(N>(S.lastStatic)||old)await putRows([{id:metaId,project_id:AIR.prefix+"-iters",data:meta}]);
    else await putRows([{id:metaId,project_id:AIR.prefix+"-iters",data:{...meta,static:true}}]);
  }catch(e){toast("Не сохранилась запись итерации — нажмите «Загрузить» ещё раз")}
  BUSY=false;await loadDyn();paint();
  const ok=FILES.filter(f=>f.st==="готово").length;
  if(ok){const base=location.href.replace(/ai-review-add\/.*$/,""),url=N<=(S.lastStatic)?`${base}ai-review-r${N}/`:`${base}ai-review-n/?n=${N}`,ag=url+(url.includes("?")?"&":"?")+"agency";
    $("#res").classList.add("on");$("#res").innerHTML=`<b>${isNew?"Итерация №"+N+" создана":"Добавлено в итерацию №"+N}: ${ok} кадр${ok===1?"":ok<5?"а":"ов"}</b>${!isNew?`<p class="note">У тех, кто уже отметил «оставил комментарии», новые кадры будут помечены красным.</p>`:""}
    <div class="row"><a class="pill acc" href="${url}" target="_blank">Открыть</a><button class="pill" data-copy="${url}">Ссылка для нас</button><button class="pill" data-copy="${ag}">Ссылка для агентства</button></div><p class="note">${esc(url)}<br>${esc(ag)}</p>`;
    if(ok===FILES.length){FILES=[];paint()}}
};
document.addEventListener("click",e=>{const c=e.target.closest("[data-copy]");if(!c)return;const u=c.dataset.copy;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast("Ссылка скопирована")).catch(()=>prompt("Скопируйте ссылку",u))});
$("#ren").onclick=async()=>{const N=TARGET,t=$("#title").value.trim();await loadDyn();const old=curMeta(N)||{kind:"it-meta",n:N,static:N<=(S.lastStatic),created:Date.now()};
  try{await putRows([{id:"itm:"+N,project_id:AIR.prefix+"-iters",data:{...old,title:t}}]);toast("Итерация №"+N+" переименована");await loadDyn();paint()}catch(e){toast("Не сохранилось, попробуйте ещё раз")}};
loadDyn().then(paint);paint();
})();
