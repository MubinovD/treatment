// Общее для личной страницы и редактора подборок.
const CFG={
  sb:"https://ntlgjajvqegubmexstpk.supabase.co",
  key:"sb_publishable_HB2UMlmfWLYxq89P7E3bNg_h6P5PRs3", // публичный ключ, не секрет
  img:"https://ntlgjajvqegubmexstpk.supabase.co/storage/v1/object/public/media/mg-backstage-mlrslekcaz",
  people:"mg-backstage-people",cat:"mg-backstage-cat",
  disk:"https://disk.yandex.uz/d/Ov_BQNdhmqHhWg",
  bot:"https://mg-backstage-bot.frosty-lake-5318.workers.dev",
  site:"", // адрес страниц для ссылок; пусто — там же, где редактор
  log:"happy-2027-log",
  // Мультики: строка базы, ключ → {f: файл на R2, t: название}. all — общий, свой человеку задаётся полем film.
  // Замена ролика: новый файл и новое имя в строке, ссылки людей не меняются.
  filmRow:"hfilms",films:{},
  tg:"mubinov_2027_bot", // имя Telegram-бота без @; пусто — кнопки нет
  me:"damir_mubinov", // Telegram Дамира для кнопки «Написать Дамиру»
  orig:"https://pub-f37b8c446223468abc322ea17ec6765a.r2.dev" // оригиналы на Cloudflare R2; если не отвечает, берём с Яндекс.Диска
};
const H={apikey:CFG.key,Authorization:"Bearer "+CFG.key,"Content-Type":"application/json"};
const $=(s,e=document)=>e.querySelector(s);
const el=(t,a={},...c)=>{const n=document.createElement(t);for(const k in a){const v=a[k];if(v==null||v===false)continue;k.startsWith("on")?n.addEventListener(k.slice(2),v):k==="class"?n.className=v:n.setAttribute(k,v===true?"":v)}n.append(...c.filter(x=>x!=null&&x!==false));return n};
// u — фото загружено через редактор, лежит целиком на R2
const thumb=i=>`${i.u?CFG.orig:CFG.img}/t/${i.k}-${i.r}.jpg`,view=i=>`${i.u?CFG.orig:CFG.img}/p/${i.k}-${i.r}.jpg`,face=p=>p.ava?`${CFG.img}/a/${p.ava}.jpg`:p.it[0]?thumb(p.it[0]):"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 52"><path fill="#dfdcd6" d="M0 0h44v52H0z"/><g fill="#a8a298"><circle cx="15" cy="20" r="5"/><circle cx="29" cy="20" r="5"/><path d="M6 38a9 9 0 0 1 18 0zM20 38a9 9 0 0 1 18 0z"/></g></svg>');
const fname=i=>i.nm||i.k.slice(3)+".jpg",day=i=>i.k[1];
const mb=b=>b>1e9?(b/1e9).toFixed(1).replace(".",",")+" ГБ":Math.max(1,Math.round(b/1e6))+" МБ";
const plural=(n,a,b,c)=>n+" "+(n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c);
const photos=n=>plural(n,"фотография","фотографии","фотографий");
async function rows(q){const r=await fetch(`${CFG.sb}/rest/v1/shots?${q}`,{headers:H,cache:"no-store"});if(!r.ok)throw Error(r.status);return(await r.json()).map(x=>x.data)}
async function origUrl(i,disk){
  if(CFG.orig&&!disk)return`${CFG.orig}/${i.k}-${i.r}.jpg`;
  const r=await fetch("https://cloud-api.yandex.net/v1/disk/public/resources/download?"+new URLSearchParams({public_key:CFG.disk,path:`/Day ${day(i)}/${fname(i)}`}));
  if(!r.ok)throw Error(r.status);return(await r.json()).href;
}
async function origBlob(i){
  for(const disk of i.u?[false]:[false,true])try{const r=await fetch(await origUrl(i,disk));if(!r.ok)throw Error(r.status);const b=await r.blob();if(b.size!==i.s)throw Error("size");return b}catch(e){if(disk||i.u)throw e}
}
async function saveOrig(i){
  const u=URL.createObjectURL(await origBlob(i)),a=el("a",{href:u,download:fname(i)});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);
}
let tt;function toast(m,act,fn){let t=$("#toast");if(!t){t=el("div",{id:"toast",role:"status"});document.body.append(t)}t.replaceChildren(m);if(act)t.append(el("button",{onclick:()=>{t.classList.remove("on");fn()}},act));t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),act?7000:3500)}

// Статистика: кто, что нажал и когда. Без IP и данных об устройстве. Редактор и просмотр из него не считаются.
const quiet=()=>{try{return!!localStorage.bkkey||/[?&]me\b/.test(location.search)}catch{return false}};
const rndId=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>"abcdefghijklmnopqrstuvwxyz012345"[b&31]).join("");
// Выбранные фото для бота: ссылка несёт только номер выбора, сам список лежит в базе.
function saveSel(p,t,k){return fetch(CFG.sb+"/rest/v1/shots?on_conflict=id",{method:"POST",keepalive:true,headers:{...H,Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify([{id:"hs:"+t,project_id:"happy-2027-sel",data:{p,k,t:Date.now()}}])}).then(r=>{if(!r.ok)throw 0}).catch(()=>toast("Выбор не дошёл до бота. Нажмите ещё раз."))}
function track(id,e,n){if(quiet())return;const x=[...crypto.getRandomValues(new Uint8Array(9))].map(b=>b.toString(36)).join("");fetch(CFG.sb+"/rest/v1/shots",{method:"POST",keepalive:true,headers:{...H,Prefer:"return=minimal"},body:JSON.stringify([{id:"hl:"+x,project_id:CFG.log,data:{p:id,e,n:n||0,t:Date.now()}}])}).catch(()=>{})}
// art — картинка поздравления вместо ёлки или мультика, {k,r,w,h}, загружается в редакторе.
const artUrl=a=>`${CFG.orig}/p/${a.k}-${a.r}.jpg`;
// Мультик этого человека либо общий; film:"-" — без мультика.
const film=p=>{const f=p.film==="-"?0:CFG.films[p.film]||CFG.films.all;return f&&/^film\/[\w-]+\.mp4$/.test(f.f)?CFG.orig+"/"+f.f:""};
const loadFilms=()=>rows(`id=eq.${CFG.filmRow}&select=data`).then(r=>{CFG.films=r[0]||{}}).catch(()=>{});
// Обращение: поле hi, иначе первое слово имени («Камила продюсер» → «Камила»).
// Подписана только должность («Гафер») — обращения нет.
const ROLE=/^(оператор|гафер|грип|грим|механик|кастинг|осветитель|плейб|камермен|продюсер|режисс)/i,first=p=>{const w=(p.name.match(/\p{L}+/u)||[""])[0];return ROLE.test(w)?"":w},hi=p=>p.hi||(p.grp?"":first(p));
const hello=p=>"Привет"+(hi(p)?", "+hi(p):"")+"!";
const wish=p=>p.msg||(p.grp?"В этом году мы много работали вместе, и это было незабываемо. Желаю вам в новом году больше светлых моментов. Надеюсь, некоторые из них получится разделить с вами.":"В этом году мы много работали вместе, и это было незабываемо. Желаю тебе в новом году больше светлых моментов. Надеюсь, некоторые из них получится разделить с тобой.");

const bye=p=>[p.grp?"Очень рад, что этот год мы провели вместе. С Новым годом!":"Очень рад, что в этом году мы работали вместе. С Новым годом!",`${hi(p)?hi(p)+", н":"Н"}апиши${p.grp?"те":""} мне, как ${p.grp?"вам":"тебе"} моё шоу.`];

// Просмотр: стрелки, свайп, нажатие увеличивает. Смотрим лёгкую копию 2048 px, оригинал только скачивается.
function lightbox(list,at,foot,onclose){
  const img=el("img",{alt:""}),st=el("div",{class:"stage"},img),cnt=el("span",{class:"cnt"}),ft=el("div",{class:"lbf"});
  const prev=el("button",{class:"nav l","aria-label":"Предыдущее фото",onclick:()=>go(-1)},"‹"),next=el("button",{class:"nav r","aria-label":"Следующее фото",onclick:()=>go(1)},"›");
  const x=el("button",{class:"x","aria-label":"Закрыть",onclick:close},"✕");
  const box=el("div",{class:"lb",role:"dialog","aria-modal":"true","aria-label":"Просмотр фото"},el("div",{class:"lbh"},cnt,x),st,prev,next,ft);
  const was=document.activeElement;let n=0;
  function show(){const i=list[at];n++;box.classList.remove("zoom");img.style.width="";img.src=thumb(i);const h=n,p=new Image;p.onload=()=>{if(h===n)img.src=p.src};p.src=view(i);
    cnt.textContent=`${at+1} из ${list.length}`;prev.hidden=!at;next.hidden=at>=list.length-1;ft.replaceChildren(...foot(i,show));if(list[at+1])(new Image).src=view(list[at+1])}
  function go(d){if(list[at+d]){at+=d;show()}}
  function close(){removeEventListener("keydown",key);document.body.style.overflow="";box.remove();was&&was.focus&&was.focus();onclose&&onclose()}
  function key(e){if(e.target.tagName==="INPUT")return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")go(-1);if(e.key==="ArrowRight")go(1)}
  img.onclick=e=>{
    if(box.classList.contains("zoom")){box.classList.remove("zoom");img.style.width="";return}
    const b=img.getBoundingClientRect(),fx=(e.clientX-b.left)/b.width,fy=(e.clientY-b.top)/b.height;
    box.classList.add("zoom");img.style.width=b.width*2.2+"px";
    st.scrollLeft=fx*st.scrollWidth-st.clientWidth/2;st.scrollTop=fy*st.scrollHeight-st.clientHeight/2;
  };
  let sx,sy;st.addEventListener("touchstart",e=>{sx=e.touches.length===1?e.touches[0].clientX:null;sy=e.touches[0].clientY},{passive:true});
  st.addEventListener("touchend",e=>{if(sx==null||box.classList.contains("zoom"))return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)go(dx<0?1:-1)});
  addEventListener("keydown",key);document.body.style.overflow="hidden";document.body.append(box);show();x.focus();
  return{close};
}

// ZIP без сжатия: фотографии кладутся как есть.
const CRC=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[i]=c>>>0}return t})();
const crc=b=>{let c=~0;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return~c>>>0};
function zip(files){const out=[],cen=[];let off=0,cs=0;
  for(const f of files){const nm=new TextEncoder().encode(f.name),mk=(sig,x)=>{const d=new DataView(new ArrayBuffer(x?46:30));let p=0;const w=v=>{d.setUint16(p,v,true);p+=2},l=v=>{d.setUint32(p,v,true);p+=4};l(sig);if(x)w(20);w(20);w(0x800);w(0);w(0);w(0x5D89);l(f.crc);l(f.size);l(f.size);w(nm.length);w(0);if(x){w(0);w(0);w(0);l(0);l(off)}return d.buffer};
    out.push(mk(0x04034b50),nm,f.blob);cen.push(mk(0x02014b50,1),nm);cs+=46+nm.length;off+=30+nm.length+f.size}
  const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...out,...cen,e.buffer],{type:"application/zip"})}
async function saveAll(p,say){
  const lim=matchMedia("(pointer:coarse)").matches?15e7:5e8,parts=[[]];let sum=0,done=0;
  for(const i of p.it){if(sum&&sum+i.s>lim){parts.push([]);sum=0}parts.at(-1).push(i);sum+=i.s}
  for(let q=0;q<parts.length;q++){const fs=[],used={};
    for(const i of parts[q]){say(`Скачиваю ${++done} из ${p.it.length}`);const b=await origBlob(i);
      let nm=fname(i);while(used[nm])nm=nm.replace(/(\.\w+)$/,"-2$1");used[nm]=1;fs.push({name:nm,blob:b,size:b.size,crc:crc(new Uint8Array(await b.arrayBuffer()))})}
    const u=URL.createObjectURL(zip(fs)),a=el("a",{href:u,download:`Happy 2027${hi(p)?" "+hi(p):""}${parts.length>1?` ${q+1} из ${parts.length}`:""}.zip`});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),12e4)}
}
