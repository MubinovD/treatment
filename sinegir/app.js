// Истории про команду Синегира. Каждая запись — отдельная строка базы, поэтому люди не затирают друг друга.
// База и хранилище общедоступны по публичному ключу, поэтому всё шифруется ключом из ссылки (#k=…).
"use strict";
const SB="https://ntlgjajvqegubmexstpk.supabase.co",KEY="sb_publishable_HB2UMlmfWLYxq89P7E3bNg_h6P5PRs3";
const PROJ=new URLSearchParams(location.search).get("t")?"sinegir-mult-test":"sinegir-mult";
const H={apikey:KEY,Authorization:"Bearer "+KEY};
const KINDS={
  desc:{t:"Как ты его описываешь",b:"Описание",h:"Какой это человек? Чем его ни с кем не спутать, что в нём нравится, что смешит."},
  story:{t:"Истории",b:"История",h:"Что случилось, где, кто ещё был и чем закончилось."},
  habit:{t:"Фразы и привычки",b:"Фраза или привычка",h:"Что всегда говорит, что носит с собой, что делает каждый день."},
  idea:{t:"Идеи и приколы",b:"Идея или прикол",h:"Что показать в мультике, как подшутить, в какую сцену поставить."}};
const $=(s,e=document)=>e.querySelector(s);
const el=(t,a={},...c)=>{const n=document.createElement(t);for(const k in a){const v=a[k];if(v==null||v===false)continue;k.startsWith("on")?n.addEventListener(k.slice(2),v):k==="class"?n.className=v:n.setAttribute(k,v===true?"":v)}n.append(...c.flat().filter(x=>x!=null&&x!==false));return n};
const ls={get:k=>{try{return localStorage["sg-"+k]||""}catch{return""}},set:(k,v)=>{try{localStorage["sg-"+k]=v}catch{}}};
const rnd=()=>[...crypto.getRandomValues(new Uint8Array(10))].map(b=>"abcdefghijklmnopqrstuvwxyz012345"[b&31]).join("");
const plural=(n,a,b,c)=>n+" "+(n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c);
let tt;function toast(m,act,fn){const t=$("#toast");t.replaceChildren(m);if(act)t.append(el("button",{onclick:()=>{t.classList.remove("on");fn()}},act));host().append(t);t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),act?8000:3500)}

/* ---------- шифр и база ---------- */
let ck;
const b64=u=>{let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const unb=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
async function enc(u8){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},ck,u8)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o}
const dec=async u8=>new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:u8.subarray(0,12)},ck,u8.subarray(12)));
const db=new Map();let seen=0; // id → запись; seen — самая свежая метка времени
async function pull(full){
  const since=full?"":`&data->v=gt.${seen-6e5}`;let ch=false;
  for(let off=0;;off+=1000){
    const r=await fetch(`${SB}/rest/v1/shots?project_id=eq.${PROJ}&select=id,data&order=id&limit=1000&offset=${off}${since}`,{headers:H,cache:"no-store"});
    if(!r.ok)throw Error(r.status);const a=await r.json();
    for(const x of a){const o=db.get(x.id);if(o&&o.v>=x.data.v)continue;
      try{const d=JSON.parse(new TextDecoder().decode(await dec(unb(x.data.c))));db.set(x.id,{...d,id:x.id,v:x.data.v});ch=true}catch{bad++}
      seen=Math.max(seen,Math.min(x.data.v,Date.now()))}
    if(a.length<1000)break}
  return ch}
let bad=0;
async function put(...recs){
  const v=Date.now(),out=[];
  for(const r of recs){const{id,v:_,...d}=r;out.push({id,project_id:PROJ,data:{v:Math.max(v,(db.get(id)?.v||0)+1),c:b64(await enc(new TextEncoder().encode(JSON.stringify(d))))}})}
  const r=await fetch(SB+"/rest/v1/shots?on_conflict=id",{method:"POST",headers:{...H,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(out)});
  if(!r.ok)throw Error(r.status);
  recs.forEach((x,i)=>db.set(x.id,{...x,v:out[i].data.v}));render()}
const nid=()=>"sg:"+rnd();
async function upFile(blob){const k=rnd()+rnd().slice(0,6);const r=await fetch(`${SB}/storage/v1/object/media/${PROJ}/${k}.bin`,{method:"POST",headers:{...H,"Content-Type":"application/octet-stream","cache-control":"max-age=31536000"},body:await enc(new Uint8Array(await blob.arrayBuffer()))});if(!r.ok)throw Error(r.status);return k}
const urls=new Map();
function fileUrl(k,type="image/jpeg"){if(!urls.has(k)){const p=fetch(`${SB}/storage/v1/object/public/media/${PROJ}/${k}.bin`).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>dec(new Uint8Array(b))).then(u=>URL.createObjectURL(new Blob([u],{type})));p.catch(()=>urls.delete(k));urls.set(k,p)}return urls.get(k)}
function pic(k,alt=""){const i=el("img",{alt:""});fileUrl(k).then(u=>{i.src=u;i.alt=alt},()=>{i.alt="Фото не загрузилось"});return i}
async function shrink(f){
  let bm;try{bm=await createImageBitmap(f,{imageOrientation:"from-image"})}catch{
    const u=URL.createObjectURL(f);try{const i=new Image();i.src=u;await i.decode();bm=i}finally{setTimeout(()=>URL.revokeObjectURL(u),5000)}}
  const w=bm.naturalWidth||bm.width,h=bm.naturalHeight||bm.height,mk=async(m,q)=>{const s=Math.min(1,m/Math.max(w,h)),c=el("canvas",{width:Math.round(w*s),height:Math.round(h*s)}),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,"image/jpeg",q));if(!b)throw 0;return b};
  return[await mk(560,.82),await mk(2560,.92)]}
async function upPhotos(files,each){
  const out=[];let fail=0,n=0;
  for(const f of files){toast(`Загружаю фото: ${++n} из ${files.length}`);
    try{const[a,b]=await shrink(f);const[s,l]=await Promise.all([upFile(a),upFile(b)]);await each?.({s,l});out.push({s,l})}catch{fail++}}
  if(fail)toast(`Не загрузились: ${plural(fail,"фото","фото","фото")}. Проверь интернет или пришли в JPG.`);
  return out}
const pick=(fn,multi=true)=>{const i=el("input",{type:"file",accept:"image/*",multiple:multi,hidden:true,onchange:()=>{const f=[...i.files];i.remove();if(f.length)fn(f)}});document.body.append(i);i.click()};

/* ---------- данные ---------- */
const alive=t=>[...db.values()].filter(x=>x.t===t&&!x.del).sort((a,b)=>a.at-b.at||(a.id<b.id?-1:1));
const people=()=>alive("p");
const fid=(p,f)=>`sg:f:${p}:${f}`.replace("sg:f:sg:","sg:f:");
const fact=(p,f)=>db.get(fid(p,f))?.x||"";
const setFact=(p,f,x)=>put({id:fid(p,f),t:"f",p,f,x,by:me()});
const photosOf=p=>{const a=alive("ph").filter(x=>x.p===p),m=fact(p,"ava");return a.sort((x,y)=>(y.id===m)-(x.id===m))};
const entries=(p,k)=>alive("e").filter(x=>x.p===p&&x.k===k);
const me=()=>ls.get("name");
const trash=(r,what)=>put({...r,del:1}).then(()=>toast(what,"Вернуть",()=>put({...r,del:0}).catch(oops)),oops);
const oops=()=>toast("Не сохранилось. Проверь интернет и попробуй ещё раз.");

/* ---------- оценки ---------- */
// Голос — отдельная строка: запись + устройство. Повторное нажатие на свою оценку снимает её.
const uid=ls.get("uid")||(u=>(ls.set("uid",u),u))(rnd());
const RATED=["story","habit","idea"];
let votes=new Map();
const countVotes=()=>{votes=new Map();for(const r of alive("r")){const o=votes.get(r.e)||{s:0,n:0,me:0};o.s+=r.x;o.n++;if(r.u===uid)o.me=r.x;votes.set(r.e,o)}};
const vote=id=>votes.get(id)||{s:0,n:0,me:0};
const score=id=>{const o=vote(id);return o.n?(o.s+3)/(o.n+1):0}; // одна пятёрка не обгоняет пять пятёрок
const avg=o=>(o.s/o.n).toFixed(1).replace(".0","").replace(".",",");
const byScore=(a,b)=>score(b.id)-score(a.id)||a.at-b.at;
function rate(e){const o=vote(e.id);
  return el("div",{class:"rate",role:"group","aria-label":"Оценка"},[1,2,3,4,5].map(i=>el("button",{type:"button",class:i<=o.me&&"on","data-r":e.id+i,"aria-pressed":String(i===o.me),"aria-label":`Оценить на ${i}`,title:i===o.me?"Снять оценку":`Оценить на ${i}`,
    onclick:()=>named(async()=>{const id=`sg:r:${e.id.slice(3)}:${uid}`,old=db.get(id),x=i===vote(e.id).me?0:i,rec={id,t:"r",e:e.id,u:uid,x,del:x?0:1,at:Date.now(),by:me()};
      db.set(id,{...rec,v:old?.v||0});render();[...document.querySelectorAll(`[data-r="${e.id+i}"]`)].find(n=>n.offsetParent)?.focus({preventScroll:true});
      try{await put(rec)}catch{old?db.set(id,old):db.delete(id);render();oops()}})},i<=o.me?"★":"☆")),
    el("span",{},o.n?`${avg(o)} (${plural(o.n,"оценка","оценки","оценок")})`:"нет оценок"))}

/* ---------- галочки ---------- */
// Названия общие для всех. Две первые есть сразу, в базу попадают после переименования или удаления.
const labels=()=>[...[["corp","Зовём на корпоратив"],["toon","Есть в мультике"]].filter(([i])=>!db.has("sg:c:"+i)).map(([i,n],at)=>({id:"sg:c:"+i,t:"c",n,at})),...alive("c")].sort((a,b)=>a.at-b.at);
const cf=l=>"c-"+l.id.slice(5);
const has=(pid,l)=>fact(pid,cf(l))==="1";
const checks=pid=>el("div",{class:"checks"},labels().map(l=>{const i=el("input",{type:"checkbox","data-c":pid+cf(l),onchange:()=>{const on=i.checked;i.checked=!on;named(async()=>{
    const id=fid(pid,cf(l)),old=db.get(id),rec={id,t:"f",p:pid,f:cf(l),x:on?"1":"",by:me()};db.set(id,{...rec,v:old?.v||0});render();
    [...document.querySelectorAll(`[data-c="${pid+cf(l)}"]`)].find(n=>n.offsetParent)?.focus({preventScroll:true});
    try{await put(rec)}catch{old?db.set(id,old):db.delete(id);render();oops()}})}});i.checked=has(pid,l);return el("label",{},i,l.n)}));
function editLabels(){named(()=>dlg((done,d)=>{
  const box=el("div",{style:"display:grid;gap:8px"}),nw=el("input",{maxlength:40,placeholder:"Например, дарим подарок","aria-label":"Новая галочка"});
  const draw=()=>box.replaceChildren(...labels().map(l=>el("div",{class:"lab"},el("input",{value:l.n,maxlength:40,"aria-label":"Название галочки",onchange:e=>{const v=e.target.value.trim();if(v)put({...l,n:v}).catch(oops);else e.target.value=l.n}}),
    el("button",{type:"button",class:"quiet danger",onclick:()=>trash(l,"Галочка удалена").then(()=>draw())},"Удалить"))));
  const add=async()=>{const n=nw.value.trim();if(!n)return true;try{await put({id:"sg:c:"+rnd(),t:"c",n,at:Date.now(),by:me()});nw.value="";draw();return true}catch{oops();return false}};
  draw();return el("form",{class:"d",onsubmit:e=>{e.preventDefault();add()}},el("h2",{},"Галочки"),el("p",{class:"hint"},"Их можно ставить каждому человеку. Названия видят и меняют все."),box,
    el("div",{class:"lab"},nw,el("button",{class:"quiet"},"Добавить")),el("div",{class:"foot"},el("button",{type:"button",class:"main",onclick:async()=>{if(await add())done()}},"Готово")))}))}

/* ---------- окна ---------- */
const host=()=>[...document.querySelectorAll("dialog[open]")].pop()||document.body;
function dlg(build,onclose){const d=el("dialog"),done=()=>d.close();d.append(build(done,d));document.body.append(d);
  d.addEventListener("close",()=>{host().append($("#toast"));onclose&&onclose();d.remove()});
  d.addEventListener("mousedown",e=>{if(e.target===d)d.requestClose?d.requestClose():d.close()});d.showModal();return d}
function askName(then){
  dlg(done=>{const i=el("input",{maxlength:40,value:me(),autocomplete:"given-name"});
    return el("form",{class:"d",onsubmit:e=>{e.preventDefault();const v=i.value.trim();if(!v)return i.focus();ls.set("name",v);who();done();then&&then()}},
      el("h2",{},"Как тебя зовут?"),el("p",{class:"hint"},"Имя будет стоять под твоими записями."),el("label",{},"Имя",i),
      el("div",{class:"foot"},el("button",{class:"main"},"Сохранить имя")))})}
const named=fn=>me()?fn():askName(fn);
const who=()=>$("#who").textContent=me()?`Ты пишешь как ${me()}`:"Представиться";

function addPeople(){named(()=>dlg(done=>{
  const a=el("textarea",{placeholder:"Азиз, механик\nЛена, менеджер\nТимур"}),err=el("p",{class:"err",hidden:true}),b=el("button",{class:"main"},"Добавить");
  return el("form",{class:"d",onsubmit:async e=>{e.preventDefault();
    const has=new Set(people().map(p=>p.n.toLowerCase())),dup=[],recs=[];let at=Date.now();
    for(const l of a.value.split("\n")){const m=l.trim().match(/^(.+?)(?:\s*[,;\t]\s*|\s+[—–-]\s+)(.+)$/),n=(m?m[1]:l).trim();if(!n)continue;
      if(has.has(n.toLowerCase())){dup.push(n);continue}has.add(n.toLowerCase());
      const id=nid();recs.push({id,t:"p",n,at:at++,by:me()});if(m)recs.push({id:fid(id,"role"),t:"f",p:id,f:"role",x:m[2].trim(),by:me()})}
    if(!recs.length){err.hidden=false;err.textContent=dup.length?`Уже в списке: ${dup.join(", ")}. Если это тёзка, добавь фамилию.`:"Напиши хотя бы одно имя.";return}
    b.disabled=true;try{await put(...recs);done();toast(dup.length?`Добавлены. Уже были в списке: ${dup.join(", ")}`:"Добавлены в список")}catch{b.disabled=false;err.hidden=false;err.textContent="Не сохранилось. Проверь интернет и попробуй ещё раз."}}},
    el("h2",{},"Добавить людей"),el("label",{},"Каждый с новой строки. Должность через запятую, если знаешь.",a),err,
    el("div",{class:"foot"},el("button",{type:"button",class:"quiet",onclick:done},"Отмена"),b))}))}

function card(pid){
  let body;const draw=()=>{const p=db.get(pid);
    const inp=(f,l,ph)=>el("label",{},l,el("input",{value:f==="n"?p.n:fact(pid,f),placeholder:ph||"",onchange:e=>{const v=e.target.value.trim();named(()=>{if(f==="n"){if(v)put({...db.get(pid),n:v}).catch(oops);else e.target.value=db.get(pid).n}else setFact(pid,f,v).catch(oops)})}}));
    body.replaceChildren(inp("n","Имя"),inp("role","Кто он в Синегире","Должность, чем занимается"),inp("since","Сколько работает","Например, 3 года"),
      el("div",{class:"gal"},photosOf(pid).map(f=>el("button",{type:"button","aria-label":"Открыть фото",onclick:()=>photo(f.l,[
          el("button",{class:"quiet danger",onclick:e=>{e.target.closest("dialog").close();trash(f,"Фото удалено").then(draw)}},"Удалить фото"),
          el("button",{class:"quiet",onclick:e=>{e.target.closest("dialog").close();setFact(pid,"ava",f.id).then(draw,oops)}},"Сделать главным")])},pic(f.s,p.n))),
        el("button",{type:"button",class:"plus",onclick:()=>addPhotos(pid,draw)},"Добавить фото, можно сразу несколько")))};
  dlg((done,d)=>{body=el("div",{style:"display:grid;gap:14px"});draw();
    return el("div",{class:"d"},el("h2",{},"Карточка"),body,el("p",{class:"hint"},"Для мультика лучше несколько фото: лицо крупно и в полный рост."),
      el("div",{class:"foot"},el("button",{class:"quiet danger",onclick:()=>{done();trash(db.get(pid),"Человек убран из списка")}},"Убрать из списка"),el("button",{class:"main",onclick:()=>{document.activeElement?.blur();done()}},"Готово")))})}
const photo=(k,btns=[])=>dlg(done=>el("div",{},(()=>{const i=pic(k,"Фото");i.className="big";return i})(),el("div",{class:"d"},el("div",{class:"foot"},btns,el("button",{class:"main",onclick:done},"Закрыть")))));
const addPhotos=(pid,then)=>named(()=>pick(f=>savePhotos(pid,f,then)));
// Каждое фото сохраняется сразу: если закрыть страницу на середине, загруженные останутся.
async function savePhotos(pid,files,then){
  const a=await upPhotos(files,async x=>{await put({id:nid(),t:"ph",p:pid,...x,at:Date.now(),by:me()});then&&then()});
  if(a.length===files.length)toast(a.length>1?`Добавлено ${plural(a.length,"фото","фото","фото")}`:"Фото добавлено")}

/* ---------- запись: текст, диктовка, голосовое ---------- */
const mmss=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
const clips=e=>e.aus||(e.au?[e.au]:[]); // au — записи до 30.12, по одной на историю
async function capture(){
  const st=await navigator.mediaDevices.getUserMedia({audio:true}),type=["audio/mp4;codecs=mp4a.40.2","audio/mp4","audio/webm;codecs=opus","audio/webm"].find(t=>MediaRecorder.isTypeSupported(t));
  const mr=new MediaRecorder(st,{...(type&&{mimeType:type}),audioBitsPerSecond:96000}),ch=[],t0=Date.now();
  mr.ondataavailable=e=>e.data.size&&ch.push(e.data);
  const ended=new Promise(r=>mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());r({bl:new Blob(ch,{type:mr.mimeType||type}),s:Math.max(1,Math.round((Date.now()-t0)/1000))})});
  mr.start(1000);return{t0,stop:()=>{if(mr.state!=="inactive")mr.stop();return ended}}}
// Писать звук одновременно с распознаванием надёжно умеет только Chrome на компьютере: на телефонах микрофон достаётся кому-то одному.
const BOTH=/Chrome\//.test(navigator.userAgent)&&!/Android|iPhone|iPad|Mobile/.test(navigator.userAgent)&&!!window.MediaRecorder;
function compose(pid,kind,old){
  const dk=`draft-${pid}-${kind}`;let pics=old?.ph?[...old.ph]:[],aus=old?[...clips(old)]:[],stop=null,busy=false,base="",pend=false,dirty=false,form;
  const ta=el("textarea",{"aria-label":"Текст",oninput:()=>{if(!old)ls.set(dk,ta.value)}});ta.value=old?old.x||"":ls.get(dk);
  const mic=el("button",{type:"button",class:"mic",onclick:()=>stop?stop():dictate()},"Надиктовать"),
    vo=el("button",{type:"button",class:"quiet",onclick:()=>stop?stop():record()},"Записать голосовое"),
    ph=el("button",{type:"button",class:"quiet",onclick:()=>pick(async f=>{lock(true);pics.push(...await upPhotos(f));lock(false);att()})},"Фото"),
    save=el("button",{class:"main"},"Сохранить"),note=el("p",{class:"hint",role:"status"}),err=el("p",{class:"err",hidden:true}),box=el("div");
  const lock=b=>{busy=b;save.disabled=b;ph.disabled=b};
  const fail=m=>{err.hidden=!m;err.textContent=m||""};
  const att=()=>box.replaceChildren(...[pics.length&&el("div",{class:"pics"},pics.map((p,i)=>el("button",{type:"button","aria-label":"Убрать фото",title:"Убрать фото",onclick:()=>{pics.splice(i,1);att()}},pic(p.s)))),
    ...aus.map((a,i)=>player(a,voiceName(pid,kind,old?.by||me(),i+1),el("button",{type:"button",class:"danger",style:"min-height:44px",onclick:()=>{aus.splice(i,1);att()}},"Удалить")))].filter(Boolean));
  const idle=()=>{stop=null;mic.className="mic";mic.textContent="Надиктовать";vo.textContent="Записать голосовое";mic.hidden=vo.hidden=false;ta.readOnly=false};

  function dictate(){
    fail();const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return fallback();
    let on=true,ok=false,ses="",r,errs=0;const cap=BOTH?capture().catch(()=>null):null;const lang=lg.value,android=/Android/i.test(navigator.userAgent);
    base=ta.value.trim();ta.readOnly=true;
    const show=()=>{ta.value=[base,ses.trim()].filter(Boolean).join(" ");ta.scrollTop=ta.scrollHeight;if(!old)ls.set(dk,ta.value)};
    const end=()=>{on=false;clearTimeout(wd);try{r.stop()}catch{}idle();if(cap){lock(true);cap.then(c=>c?c.stop().then(keepClip):lock(false))}note.textContent=ta.value?"Проверь текст: имена иногда слышатся неправильно.":""};
    const toVoice=()=>{on=false;clearTimeout(wd);try{r.abort()}catch{}idle();cap?.then(c=>c?.stop());fallback()};
    const wd=setTimeout(()=>{if(!ok&&on)toVoice()},6000);
    const go=()=>{r=new SR();r.lang=lang;r.interimResults=true;r.continuous=!android;
      r.onaudiostart=r.onstart=()=>{ok=true};
      r.onresult=e=>{errs=0;ses=[...e.results].map(x=>x[0].transcript.trim()).join(" ");show()};
      r.onerror=e=>{if(!on)return;if(e.error==="no-speech"||e.error==="aborted")return;
        if(e.error==="not-allowed"&&ok||e.error==="audio-capture"){end();fail("Нет доступа к микрофону. Разреши его в настройках браузера.");return}
        toVoice()};
      r.onend=()=>{base=ta.value.trim();ses="";if(on){if(++errs>20)return end();setTimeout(()=>{if(on)try{go()}catch{end()}},120)}};
      r.start()};
    try{go()}catch{return toVoice()}
    stop=end;mic.className="mic on";mic.textContent="Остановить";vo.hidden=true;note.textContent=BOTH?"Говори, текст появляется сам. Звук тоже сохранится.":"Говори, текст появляется сам. Чтобы остался звук, запиши голосовое."}
  function fallback(){note.textContent="Этот браузер не переводит речь в текст, поэтому записываю голосовое.";record(true)}
  async function record(keep){
    fail();if(!keep)note.textContent="";
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return note.textContent="",fail("Здесь микрофон не работает. Открой ссылку в Safari или Chrome.");
    let c;try{c=await capture()}catch{note.textContent="";return fail("Нет доступа к микрофону. Разреши его в настройках браузера или открой ссылку в Safari или Chrome.")}
    if(!d.open)return c.stop();
    const b=vo;mic.hidden=true;b.className="mic on";const tick=()=>b.textContent=`Остановить ${mmss((Date.now()-c.t0)/1000)}`;tick();const iv=setInterval(tick,500);lock(true);
    stop=async()=>{stop=null;clearInterval(iv);b.className="quiet";idle();lock(true);keepClip(await c.stop())}}
  // Загружаем звук сразу после остановки; «Сохранить», нажатое раньше, сработает само, когда файл дойдёт.
  async function keepClip({bl,s}){
    if(!d.open||!bl.size)return lock(false);
    fail();lock(true);note.textContent="Сохраняю запись…";
    try{const k=await upFile(bl);urls.set(k,Promise.resolve(URL.createObjectURL(bl)));aus.push({k,m:(bl.type||"audio/webm").split(";")[0],s});dirty=true;att();note.textContent=ta.value?"Звук сохранён. Проверь текст: имена иногда слышатся неправильно.":"Звук сохранён.";lock(false);if(pend){pend=false;form.requestSubmit()}}
    catch{pend=false;lock(false);note.textContent="";fail("Голосовое не загрузилось. ");err.append(el("button",{type:"button",style:"text-decoration:underline;min-height:44px",onclick:()=>keepClip({bl,s})},"Отправить ещё раз"))}}
  const lg=el("select",{"aria-label":"Язык диктовки",style:"width:auto",onchange:()=>ls.set("lang",lg.value)},[["ru-RU","По-русски"],["uz-UZ","O‘zbekcha"]].map(([v,t])=>el("option",{value:v,selected:(ls.get("lang")||"ru-RU")===v},t)));
  const p=db.get(pid);
  const d=dlg(done=>form=el("form",{class:"d",onsubmit:e=>{e.preventDefault();if(stop)stop();if(busy){pend=true;return}
      const x=ta.value.trim();if(!x&&!pics.length&&!aus.length)return fail("Напиши или надиктуй что-нибудь.");
      named(async()=>{lock(true);fail();
        const rec=old?{...db.get(old.id)||old,x,ph:pics,aus,au:null}:{id:nid(),t:"e",p:pid,k:kind,x,ph:pics,aus,at:Date.now(),by:me()};
        try{await put(rec);if(!old)ls.set(dk,"");done();toast("Сохранено")}catch{lock(false);fail("Не сохранилось. Текст на месте, попробуй ещё раз.")}})}},
    el("div",{},el("span",{class:"tape "+col(pid)},p?p.n:"Вся команда")),
    el("div",{},el("h2",{},KINDS[kind].b),el("p",{class:"hint",style:"margin-top:6px"},KINDS[kind].h)),
    ta,el("div",{class:"tools"},mic,vo,ph,lg),note,box,err,
    old&&el("p",{class:"hint"},"Записал: "+old.by),
    el("div",{class:"foot"},old&&el("button",{type:"button",class:"quiet danger",onclick:()=>{done();trash(old,"Запись удалена")}},"Удалить"),el("button",{type:"button",class:"quiet",onclick:done},"Закрыть"),save)),()=>{if(stop)stop()});
  // Случайный Esc или клик мимо окна не должен терять запись.
  d.addEventListener("cancel",e=>{if(e.target===d&&(stop||busy||dirty)){e.preventDefault();toast("Запись ещё не сохранена. Нажми «Сохранить» или «Закрыть».")}});
  att();if(matchMedia("(hover:hover)").matches)ta.focus()}
function player(a,name,extra){
  const b=el("button",{type:"button",class:"voice",onclick:async e=>{e.stopPropagation();b.textContent="Загружаю…";try{const x=el("audio",{controls:true,controlslist:"nodownload",src:await fileUrl(a.k,a.m)});b.replaceWith(x);x.play().catch(()=>{})}catch{b.textContent="Не загрузилось, нажми ещё раз"}}},`Слушать, ${mmss(a.s||0)}`),
    s=el("button",{type:"button",class:"voice",onclick:async()=>{s.disabled=true;try{await saveFile(await voiceFile(a,name))}catch{toast("Файл не скачался. Проверь интернет и попробуй ещё раз.")}s.disabled=false}},"Скачать");
  return el("div",{class:"vo"},b,s,extra)}

/* ---------- голосовые файлами ---------- */
const voiceName=(pid,k,by,n)=>[db.get(pid)?.n||"Вся команда",KINDS[k].b,by,n].join(" - ").replace(/[\\/:*?"<>|\n]+/g," ");
// m4a отдаём как есть; webm не открывают айфон и Premiere, поэтому переводим в wav.
async function voiceFile(a,name){
  const b=await(await fetch(await fileUrl(a.k,a.m))).blob();if(/mp4/.test(a.m))return new File([b],name+".m4a",{type:"audio/mp4"});
  const c=new OfflineAudioContext(1,1,48000),p=(await c.decodeAudioData(await b.arrayBuffer())).getChannelData(0),v=new DataView(new ArrayBuffer(44+p.length*2)),t=(o,s)=>[...s].forEach((x,i)=>v.setUint8(o+i,x.charCodeAt(0)));
  t(0,"RIFF");v.setUint32(4,36+p.length*2,true);t(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,48000,true);v.setUint32(28,96000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);t(36,"data");v.setUint32(40,p.length*2,true);
  for(let i=0;i<p.length;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,p[i]))*32767,true);
  return new File([v.buffer],name+".wav",{type:"audio/wav"})}
async function saveFile(f){
  // На телефоне открываем «Поделиться»: оттуда файл можно сохранить или сразу отправить.
  if(matchMedia("(pointer:coarse)").matches&&navigator.canShare?.({files:[f]}))try{return await navigator.share({files:[f]})}catch(e){if(e.name==="AbortError")return}
  const u=URL.createObjectURL(f),a=el("a",{href:u,download:f.name});host().append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
const allVoices=()=>[...people().map(p=>p.id),"all"].flatMap(p=>Object.keys(KINDS).flatMap(k=>{let n=0;return entries(p,k).flatMap(e=>clips(e).map(a=>({a,name:voiceName(p,k,e.by,++n)})))}));
let zipping=false;
async function zipVoices(){
  if(zipping)return;zipping=true;const l=allVoices(),fs=[];let bad=0;
  for(const x of l){$("#voices").textContent=`Собираю: ${fs.length+bad+1} из ${l.length}`;try{fs.push(await voiceFile(x.a,x.name))}catch{bad++}}
  if(fs.length)await saveFile(new File([await zip(fs)],"Синегир, голосовые.zip",{type:"application/zip"}));
  zipping=false;render();if(bad)toast(`Не скачались: ${plural(bad,"голосовое","голосовых","голосовых")}. Попробуй ещё раз.`)}
// Архив без сжатия: звук уже сжат.
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0});
async function zip(fs){
  const out=[],cd=[];let off=0;
  for(const f of fs){const d=new Uint8Array(await f.arrayBuffer()),n=new TextEncoder().encode(f.name);let c=~0;for(const b of d)c=CRC[(c^b)&255]^c>>>8;c=~c>>>0;
    const h=(sig,pre,post)=>{const v=new DataView(new ArrayBuffer(pre+26+post));v.setUint32(0,sig,true);if(pre>4)v.setUint16(4,20,true);[[0,20,2],[2,0x800,2],[4,0,2],[6,0,2],[8,33,2],[10,c,4],[14,d.length,4],[18,d.length,4],[22,n.length,2]].forEach(([o,x,s])=>s===2?v.setUint16(pre+o,x,true):v.setUint32(pre+o,x,true));return v};
    const c1=h(0x02014b50,6,14);c1.setUint32(42,off,true);cd.push(c1.buffer,n);out.push(h(0x04034b50,4,0).buffer,n,d);off+=30+n.length+d.length}
  const size=cd.reduce((s,x)=>s+(x.byteLength),0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,fs.length,true);e.setUint16(10,fs.length,true);e.setUint32(12,size,true);e.setUint32(16,off,true);
  return new Blob([...out,...cd,e.buffer])}

/* ---------- таблица и список ---------- */
const col=pid=>{if(pid==="all")return"c5";let i=people().findIndex(p=>p.id===pid);return"c"+Math.max(0,i)%5};
const ava=(p,n)=>{const f=photosOf(p.id);return[f.length?pic(f[0].s,p.n):n,f.length>1&&el("b",{},f.length)]};
function cell(pid,k){return el("div",{},el("span",{class:"lbl"},KINDS[k].t),
  entries(pid,k).map(e=>ent(pid,k,e)),
  el("button",{class:"plus",onclick:()=>compose(pid,k)},"Добавить"))}
function ent(pid,k,e,out){return el("div",{class:"ent"},e.x&&el("button",{title:"Открыть и изменить",onclick:()=>compose(pid,k,e)},el("span",{class:"tx"},e.x)),
    e.ph?.length?el("div",{class:"pics"},e.ph.map(p=>el("button",{"aria-label":"Открыть фото",onclick:()=>photo(p.l)},pic(p.s)))):null,clips(e).map((a,i)=>player(a,voiceName(pid,k,e.by,i+1))),
    e.x?el("small",{},e.by):el("button",{title:"Открыть и изменить",onclick:()=>compose(pid,k,e)},el("small",{},e.by+", изменить")),!out&&RATED.includes(k)&&rate(e))}
function fcell(pid,f,l,ph){const save=e=>{const v=e.target.value.trim();if(v===fact(pid,f))return;named(()=>setFact(pid,f,v).catch(()=>{oops()}))};
  const t=el("textarea",{class:"fact",rows:2,placeholder:ph,"aria-label":l,onchange:save});t.value=fact(pid,f);return el("div",{class:"half"},el("span",{class:"lbl"},l),t)}
function row(p){
  const r=p?el("div",{class:"row"},el("div",{class:"person"},el("button",{class:"ava","aria-label":"Фото: "+p.n,onclick:()=>photosOf(p.id).length?card(p.id):addPhotos(p.id)},ava(p,"Добавить фото")),el("div",{class:"pn"},el("button",{class:"tape "+col(p.id),title:"Открыть карточку",onclick:()=>card(p.id)},p.n),photosOf(p.id).length?el("button",{type:"button",class:"plus more",onclick:()=>addPhotos(p.id)},"Ещё фото"):null,checks(p.id))),
      fcell(p.id,"role","Кто он","Должность, чем занимается"),fcell(p.id,"since","Сколько работает","Например, 3 года"),Object.keys(KINDS).map(k=>cell(p.id,k)))
    :el("div",{class:"row all"},el("div",{class:"person"},el("span",{class:"tape c5"},"Вся команда")),el("div",{class:"note"},"Общие истории, традиции и шутки, которые не про одного человека."),Object.keys(KINDS).map(k=>cell("all",k)));
  if(p){r.addEventListener("dragover",e=>{if([...e.dataTransfer.types].includes("Files"))e.preventDefault()});
    r.addEventListener("drop",e=>{const f=[...e.dataTransfer.files].filter(x=>x.type.startsWith("image/"));if(f.length){e.preventDefault();named(()=>savePhotos(p.id,f))}})}
  return r}
const TABS=["table","list","best"];let ready=false,tab=TABS.includes(ls.get("tab"))?ls.get("tab"):"table";const cache=new Map();let gridEl;
function render(){
  if(!ready)return;countVotes();const ps=people(),vn=allVoices().length;$("#voices").hidden=!vn;if(!zipping)$("#voices").textContent=`Скачать голосовые: ${vn}`;$("#state").hidden=ps.length>0||tab!=="list";$("#state").textContent="Пока никого нет. Нажми «Добавить людей» и впиши всех, кого помнишь.";
  for(const t of TABS){$("#"+t).hidden=t!==tab;$("#t-"+t).setAttribute("aria-selected",t===tab)}
  if(!gridEl){gridEl=el("div",{class:"grid"},el("div",{class:"head"},["Сотрудник","Кто он","Сколько работает",...Object.values(KINDS).map(k=>k.t)].map(x=>el("div",{},x))));$("#table").append(el("div",{class:"wrap"},gridEl))}
  const want=[...ps,null],ids=new Set(want.map(p=>p?p.id:"all"));
  for(const[id,c]of cache)if(!ids.has(id)){c.n.remove();cache.delete(id)}
  let after=gridEl.firstChild;
  for(const p of want){const id=p?p.id:"all",sig=JSON.stringify([p&&p.n,p&&col(id),p&&fact(id,"role"),p&&fact(id,"since"),p&&labels().map(l=>[l.id,l.n,has(id,l)]),photosOf(id).map(x=>x.id),Object.keys(KINDS).map(k=>entries(id,k).map(e=>[e,vote(e.id)]))]);
    let c=cache.get(id);
    // Пока человек печатает в строке или слушает запись, строку не трогаем: обновится следующим проходом.
    const hold=c&&(c.n.contains(document.activeElement)&&document.activeElement.matches("textarea")||[...c.n.querySelectorAll("audio")].some(a=>!a.paused));
    if(!c||c.sig!==sig&&!hold){const n=row(p);if(c)c.n.replaceWith(n);c={n,sig};cache.set(id,c)}
    if(after.nextSibling!==c.n)after.after(c.n);after=c.n}
  best(!order.length);
  const lb=labels();if(filt&&!lb.some(l=>l.id===filt))filt="";const fl=lb.find(l=>l.id===filt),shown=fl?ps.filter(p=>has(p.id,fl)):ps;
  const ls2=JSON.stringify([filt,lb.map(l=>[l.id,l.n]),ps.map(p=>[p.id,cache.get(p.id).sig,lb.map(l=>has(p.id,l))])]);
  if($("#list").dataset.s!==ls2){$("#list").dataset.s=ls2;$("#list").replaceChildren(ps.length?el("div",{class:"filt"},el("button",{class:"quiet","aria-pressed":String(!filt),onclick:()=>{filt="";render()}},`Все: ${ps.length}`),
      lb.map(l=>el("button",{class:"quiet","aria-pressed":String(filt===l.id),onclick:()=>{filt=filt===l.id?"":l.id;render()}},`${l.n}: ${ps.filter(p=>has(p.id,l)).length}`)),el("button",{class:"quiet",onclick:editLabels},"Настроить галочки")):"",
    fl&&!shown.length?el("p",{class:"state"},`Галочка «${fl.n}» пока ни у кого не стоит.`):"",el("ul",{},shown.map(p=>{const n=Object.keys(KINDS).reduce((s,k)=>s+entries(p.id,k).length,0);
    return el("li",{},el("button",{onclick:()=>{setTab("table");const r=cache.get(p.id).n;r.scrollIntoView({block:"start"});r.classList.add("flash");setTimeout(()=>r.classList.remove("flash"),1700)}},
      el("div",{class:"ava"},ava(p,"Нет фото")),el("span",{class:"tape "+col(p.id)},p.n),el("p",{},fact(p.id,"role")||"Должность не указана"),
      el("p",{},[fact(p.id,"since"),n?plural(n,"запись","записи","записей"):"пока без историй"].filter(Boolean).join(", "))),checks(p.id))})))}}
let filt="",order=[],bestSig="";
// Порядок считаем при открытии вкладки, чтобы запись не прыгала из-под пальца после оценки.
function best(resort){
  const names=new Map([...people().map(p=>[p.id,p.n]),["all","Вся команда"]]),all=alive("e").filter(e=>RATED.includes(e.k)&&names.has(e.p)).sort(byScore),m=new Map(all.map(e=>[e.id,e]));
  order=resort?all.map(e=>e.id):[...order.filter(i=>m.has(i)),...all.map(e=>e.id).filter(i=>!order.includes(i))];
  const sig=JSON.stringify(order.map(i=>[m.get(i),vote(i),names.get(m.get(i).p),col(m.get(i).p)]));if(sig===bestSig)return;
  if([...document.querySelectorAll("#best audio")].some(a=>!a.paused))return;bestSig=sig;
  $("#best").replaceChildren(all.length?el("ol",{class:"best"},order.map((i,n)=>{const e=m.get(i);return el("li",{},el("span",{class:"num"},n+1),el("div",{},el("span",{class:"tape "+col(e.p)},names.get(e.p)),el("small",{class:"kind"},KINDS[e.k].b),ent(e.p,e.k,e,true)),rate(e))}))
    :el("p",{class:"state"},"Здесь будут истории, привычки и идеи по порядку: сначала с самыми высокими оценками. Пока записей нет."))}
function setTab(t){tab=t;if(t==="best")best(true);ls.set("tab",t);render()}
function asText(){const out=["Синегир: кто есть кто",""];
  for(const p of[...people(),{id:"all",n:"Вся команда"}]){out.push(p.n.toUpperCase());
    if(p.id!=="all"){out.push("Кто: "+(fact(p.id,"role")||"не указано"),"Сколько работает: "+(fact(p.id,"since")||"не указано"),"Фото: "+photosOf(p.id).length,"Галочки: "+(labels().filter(l=>has(p.id,l)).map(l=>l.n).join(", ")||"нет"))}
    for(const k in KINDS){const e=entries(p.id,k).sort(byScore);if(e.length)out.push(KINDS[k].t+":",...e.map(x=>`- ${x.x||""}${clips(x).map(a=>" [голосовое "+mmss(a.s)+"]").join("")}${x.ph?.length?" [фото: "+x.ph.length+"]":""} (${x.by}${vote(x.id).n?`, оценка ${avg(vote(x.id))} из 5, голосов: ${vote(x.id).n}`:""})`))}
    out.push("")}
  return out.join("\n")}

/* ---------- запуск ---------- */
$("#t-table").onclick=()=>setTab("table");$("#voices").onclick=zipVoices;$("#t-best").onclick=()=>setTab("best");$("#t-list").onclick=()=>setTab("list");$("#add").onclick=addPeople;$("#who").onclick=()=>askName();
$("#copy").onclick=()=>navigator.clipboard.writeText(asText()).then(()=>toast("Скопировано"),()=>toast("Браузер не дал скопировать. Попробуй в Safari или Chrome."));
(async()=>{
  who();const m=location.hash.match(/k=([\w-]{43})/),k=m?m[1]:ls.get("key");
  const stop=t=>{$("#state").textContent=t;document.querySelector(".bar").hidden=true};
  if(!k)return stop("Ссылка неполная. Попроси прислать её ещё раз и открой целиком.");
  try{ck=await crypto.subtle.importKey("raw",unb(k+"="),"AES-GCM",false,["encrypt","decrypt"])}catch{return stop("Ссылка с ошибкой. Попроси прислать её ещё раз.")}
  let fails=0,last=0,run=false;
  const tick=async full=>{if(run)return;run=true;try{await pull(full);
      if(!ready&&bad&&!db.size){stop("Ссылка с ошибкой. Попроси прислать её ещё раз.");clearInterval(iv);return}
      if(!ready){ready=true;ls.set("key",k)}
      if(full)last=Date.now();if(fails>2)toast("Связь вернулась");fails=0;render()}
    catch(e){if(!ready)$("#state").textContent="Список не открылся. Проверь интернет, пробую ещё раз.";else if(++fails===3)toast("Нет связи. Новые записи других людей пока не видны.")}finally{run=false}};
  const iv=setInterval(()=>{if(!document.hidden)tick(!ready||Date.now()-last>18e4)},5000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick(true)});
  document.addEventListener("focusout",()=>setTimeout(render,50));
  tick(true);
})();
