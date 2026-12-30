// Общее для личной страницы и редактора подборок.
const CFG={
  sb:"https://ntlgjajvqegubmexstpk.supabase.co",
  key:"sb_publishable_HB2UMlmfWLYxq89P7E3bNg_h6P5PRs3", // публичный ключ, не секрет
  img:"https://pub-f37b8c446223468abc322ea17ec6765a.r2.dev/sb", // превью; прежние копии остались в Supabase, media/mg-backstage-mlrslekcaz
  people:"mg-backstage-people",cat:"mg-backstage-cat",
  disk:"https://disk.yandex.uz/d/Ov_BQNdhmqHhWg",
  bot:"https://mg-backstage-bot.frosty-lake-5318.workers.dev",
  site:"", // адрес страниц для ссылок; пусто — там же, где редактор
  log:"happy-2027-log",
  // Мультики: строка базы, ключ → {f: файл на R2, t: название}. all — общий, свой человеку задаётся полем film.
  // Замена ролика: новый файл и новое имя в строке, ссылки людей не меняются.
  filmRow:"hfilms",films:{},
  tgRow:"htgf",tgv:{}, // ролики, которые Дамир прислал боту: v — человек → {ru, en}; без файла кнопки нет
  setRow:"hset",set:{}, // настройки из редактора: yt — ролик YouTube вместо общего мультика
  tg:"mubinov_2027_bot", // имя Telegram-бота без @; пусто — кнопки нет
  me:"damir_mubinov", // Telegram Дамира для значка в конце страниц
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
// Если база не отвечает (лимит Supabase), страница берёт копию строки с R2. Редактор копией не пользуется: он бы сохранил старое.
async function rows(q){
  try{const r=await fetch(`${CFG.sb}/rest/v1/shots?${q}`,{headers:H,cache:"no-store",signal:AbortSignal.timeout?AbortSignal.timeout(6000):undefined});if(!r.ok)throw Error(r.status);return(await r.json()).map(x=>x.data)}
  catch(e){
    const m=q.match(/^id=eq\.([\w:-]+)/);if(!m||/\/edit\//.test(location.pathname))throw e;
    for(const u of[CFG.orig,CFG.bot+"/i"])try{const r=await fetch(`${u}/data/${m[1].replace(":","-")}.json`,{cache:"no-store"});if(r.ok){CFG.off=1;return[await r.json()]}if(r.status===404)return[]}catch{}
    throw e;
  }
}
// Картинка не пришла с R2 напрямую: второй путь через нашего бота.
addEventListener("error",e=>{const n=e.target;if(n&&n.tagName==="IMG"&&!n.dataset.b&&n.src.startsWith(CFG.orig+"/")){n.dataset.b=1;n.src=CFG.bot+"/i"+n.src.slice(CFG.orig.length)}},true);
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
// Есть ссылка YouTube — файл не играет: там прежняя версия. Исключение — Chilly, у него файл тот же, что на YouTube.
const film=p=>{if(ytOf(p)&&p.page!=="chilly")return"";const f=p.film==="-"?0:CFG.films[p.film]||CFG.films.all;return f&&/^film\/[\w-]+\.mp4$/.test(f.f)?CFG.orig+"/"+f.f:""};
const loadFilms=()=>Promise.all([["filmRow","films"],["setRow","set"],["tgRow","tgv"]].map(([r,k])=>rows(`id=eq.${CFG[r]}&select=data`).then(x=>{CFG[k]=x[0]||{}}).catch(()=>{})));
// YouTube вместо файла: своя ссылка человека (p.yt), иначе ссылка общего мультика, если у человека играет общий.
const YID=/^[\w-]{11}$/,ownFilm=p=>!!(p.film&&p.film!=="all"&&CFG.films[p.film]);
const ytOf=p=>{const y=p.yt||(p.film==="-"||ownFilm(p)?"":CFG.set.yt);return YID.test(y||"")?y:""};
const ytId=s=>{s=s.trim();if(YID.test(s))return s;const m=s.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:.*?[?&]v=|(?:shorts|embed|live|v)\/))([\w-]{11})(?![\w-])/i);return m?m[1]:""};
// Второй ролик на английском (p.yten): крупный флаг переключает плеер, рядом копируется ссылка на YouTube.
const ytEn=p=>ytOf(p)&&YID.test(p.yten||"")?p.yten:"";
const JACK='<svg class="jack" viewBox="0 0 60 36" preserveAspectRatio="none" aria-hidden="true"><path fill="#012169" d="M0 0h60v36H0z"/><path stroke="#fff" stroke-width="7.200" d="M0 0l60 36M60 0L0 36"/><path stroke="#c8102e" stroke-width="2.600" d="M0 0l60 36M60 0L0 36"/><path fill="#fff" d="M24 0h12v36H24zM0 12h60v12H0z"/><path fill="#c8102e" d="M26.400 0h7.200v36h-7.200zM0 14.400h60v7.200H0z"/></svg>';
async function copyText(t){try{await navigator.clipboard.writeText(t)}catch{const a=el("textarea",{style:"position:fixed;opacity:0"});a.value=t;(document.querySelector("dialog[open]")||document.body).append(a);a.select();const ok=document.execCommand("copy");a.remove();if(!ok)return toast(t)}toast("Link copied")}
const enBar=(p,go)=>{const b=el("button",{class:"enb",onclick:()=>go(b)});b.innerHTML=JACK;b.append(el("span",{},el("b",{},"Also in English"),el("small",{},"Watch the English version")));return el("div",{class:"en",lang:"en"},b,el("button",{class:"enc",onclick:()=>copyText("https://youtu.be/"+ytEn(p))},"Copy link"))};
// «Получить ролик в Telegram»: только если файл этого ролика уже есть у бота.
const tgFilm=p=>{const v=CFG.tgv.v||{};return CFG.tg&&(v[p.id]||(!p.yt&&!p.page&&(!p.film||p.film==="all")&&v.all))?el("a",{class:"btn tgv",href:`https://t.me/${CFG.tg}?start=v_${p.id}`,target:"_blank",rel:"noopener",onclick:()=>track(p.id,"tgv")},"Получить ролик в Telegram"):null};
let ytApi;const ytLoad=()=>ytApi||(ytApi=new Promise((ok,no)=>{if(YTP())return ok();window.onYouTubeIframeAPIReady=ok;document.head.append(el("script",{src:"https://www.youtube.com/iframe_api",onerror:()=>{ytApi=null;no()}}))}));
const YTP=()=>window.YT&&window.YT.Player;
// Без referrerpolicy YouTube отвечает ошибкой 153: на странице стоит no-referrer.
const ytFrame=id=>el("iframe",{src:`https://www.youtube.com/embed/${id}?`+new URLSearchParams({enablejsapi:1,playsinline:1,rel:0,iv_load_policy:3,hl:"ru",origin:location.origin}),title:"Мультик",allow:"autoplay; encrypted-media; picture-in-picture; fullscreen",allowfullscreen:true,referrerpolicy:"strict-origin-when-cross-origin"});
// Субтитры при запуске выключены у всех; кнопка CC в плеере остаётся, человек может включить их сам.
const ccOff=p=>{try{p.setOption("captions","track",{});p.unloadModule("captions")}catch{}};
// on: ready, state, error. Возвращает проигрыватель или null, если YouTube недоступен.
// YouTube не открылся, а файла нет: ссылка на сам ролик в той же рамке.
const ytLost=id=>el("a",{href:`https://youtu.be/${id}`,target:"_blank",rel:"noopener",style:"position:absolute;inset:0;display:grid;place-content:center;padding:20px;color:#fff3dc;font-size:18px;line-height:1.4;text-align:center"},"Мультик здесь не открылся. Посмотреть на YouTube");
const ytPlayer=(node,on)=>ytLoad().then(()=>node.isConnected?new(YTP())(node,{events:{onReady:on.ready||(()=>{}),onStateChange:e=>{if(e.data===1&&!on.cc){on.cc=Date.now();[0,400,1200,2500].forEach(t=>setTimeout(ccOff,t,e.target))}on.state&&on.state(e.data)},onApiChange:e=>{if(!on.cc||Date.now()-on.cc<3000)ccOff(e.target)},onError:e=>on.error(e.data)}}):null,()=>{on.error(0);return null});
// Обращение: поле hi, иначе первое слово имени («Камила продюсер» → «Камила»).
// Подписана только должность («Гафер») — обращения нет.
const ROLE=/^(оператор|гафер|грип|грим|механик|кастинг|осветитель|плейб|камермен|продюсер|режисс)/i,first=p=>{const w=(p.name.match(/\p{L}+/u)||[""])[0];return ROLE.test(w)?"":w},hi=p=>p.hi||(p.grp?"":first(p));
const hello=p=>p.hey||"Привет"+(hi(p)?", "+hi(p):"")+"!";
const wish=p=>p.msg||(p.grp?"В этом году мы много работали вместе, и это было незабываемо. Желаю вам в новом году больше светлых моментов. Надеюсь, некоторые из них получится разделить с вами.":"В этом году мы много работали вместе, и это было незабываемо. Желаю тебе в новом году больше светлых моментов. Надеюсь, некоторые из них получится разделить с тобой.");

// Все сообщения страницы. Автоматически текст считается здесь; в ручном режиме (p.man) берётся p.tx[ключ], если он задан.
// Пустой ручной текст прячет сообщение, у кнопок (b) пустого текста не бывает.
const TX={
  m0:["Конверт","Заголовок",p=>(p.grp?"Вам":"Тебе")+" письмо!"],
  m1:["Конверт","Подсказка под конвертом",p=>(p.grp?"Нажмите":"Нажми")+" на конверт"],
  hello:["Приветствие","Заголовок",p=>hello(p)],
  wish:["Приветствие","Поздравление",p=>wish(p),"t"],
  from:["Приветствие","Подпись внизу",()=>"Поздравление от Дамира"],
  g1:["Первый подарок","Заголовок",()=>"У меня есть подарок"],
  g1t:["Первый подарок","Подпись",p=>(p.yt||ownFilm(p)?`Мультик специально для ${p.grp?"вас":"тебя"}. `:"Мультик про нашу съёмку. ")+(p.grp?"Нажмите":"Нажми")+"\u00a0на\u00a0play","t"],
  g0:["Первый подарок","Кнопка подарка",p=>p.btn||"А вот мой подарок","b"],
  skip:["Первый подарок","Кнопка внизу справа",p=>p.it.length?"Сразу к фото":"Пропустить","b"],
  n1:["Рядом с роликом","Приписка слева",p=>p.grp?"Сколько отсылок найдёте?":"Сколько отсылок найдёшь?"],
  n2:["Рядом с роликом","Приписка справа",p=>p.it.length?(p.grp?"Досмотрите, после ролика ждёт подарок":"Досмотри, после ролика ждёт подарок"):""],
  thx:["После мультика","Заголовок, если досмотрели",()=>"Спасибо за просмотр!"],
  joke:["После мультика","Текст, если досмотрели",()=>"Надеюсь, в 2027-м у нас будет много настоящих съёмок, а не ИИ-мультиков типа этого.","t"],
  miss:["После мультика","Заголовок, если пропустили",()=>"И это ещё не всё!"],
  g2:["После мультика","Второй подарок",p=>p.it.length?"У меня есть ещё один подарок":""],
  g2b:["После мультика","Кнопка",p=>p.it.length?"Открыть подарок":"И ещё пара слов","b"],
  s1:["Слайд-шоу","Заголовок",p=>p.toon?"Это вы в мультике":p.grp?"Вот все ваши фотки":"Вот все твои фотки"],
  s2:["Слайд-шоу","Подпись",p=>p.toon?"Можете скачать любой кадр":p.grp?"Можете скачать любую из них":"Можешь скачать любую из них"],
  ph:["Страница с фото","Заголовок",p=>p.toon?"Кадры из мультика":"Моменты со съёмок"],
  pht:["Страница с фото","Подпись",p=>p.it.length<=4?`Фоток с ${p.grp?"вами":"тобой"} немного. Похоже, всё время уходило на работу.`:p.toon?`${plural(p.it.length,"кадр","кадра","кадров")} с вами на память.`:`${photos(p.it.length)}. Скачиваются в исходном качестве.`,"t"],
  b0:["Спасибо в конце","Заголовок",()=>"Спасибо!"],
  b1:["Спасибо в конце","Текст",p=>bye(p)[0],"t"],
  b2:["Спасибо в конце","Вопрос над кнопкой",p=>bye(p)[1],"t"]
};
// Отдельная страница-письмо (поле page — папка рядом с редактором): свой набор сообщений.
const LX={
  l0:["Конверт","Заголовок",()=>"Вам письмо!"],
  l1:["Конверт","Подсказка внизу",()=>"Нажмите на конверт"],
  l2:["Письмо","Приветствие",()=>"Привет, Chilly!"],
  l3:["Письмо","Первый абзац",()=>"Я рад, что 2026-й нас познакомил.","t"],
  l4:["Письмо","Второй абзац",()=>"Желаю вам и нам в новом году больше классных проектов и смен. И чтобы жизнь была классной, а между сменами ещё и сладкой, как шоколадки Qand (нам не платили за эту рекламу, если честно).","t"],
  l5:["Письмо","Третий абзац",()=>"Ну и в финале года вашему вниманию представляется короткий мультик, который, как и всё в этом году, конечно же, сделан в нейросетях.","t"],
  l6:["Письмо","Последняя строка",()=>"Короче, поздравляю!","t"],
  l7:["Письмо","Подпись",()=>"Дамир"],
  l8:["Мультик","Заголовок над роликом",()=>"Короткий мультик"],
  l13:["Мультик","Надпись со стрелкой у плеера",()=>"Здесь много отсылок.\nСколько найдёте?","t"],
  l9:["Фото и видео","Заголовок",()=>"А вот это уже без нейросетей"],
  l10:["В конце","Заголовок",()=>"До встречи на площадке!"],
  l11:["В конце","Текст",()=>"Ну чё, как?","t"]
};
// Письма другим продакшенам: свои обычные тексты вместо чилийских. Пустой l9: фото на этих страницах нет.
const LP={
  lunar:{l2:"Привет, Лунар!",l3:"Рад, что в этом году мы поработали вместе. С вами даже в стиральную машинку залезть не страшно, Мия проверяла.",l4:"Желаю, чтобы в новом году мы не ездили на встречи порожняком. Придумали креатив, показали, и сразу снимаем. А если клиент и пропадёт, то только чтобы вернуться с бюджетом побольше.",l9:""},
  shum:{l2:"Привет, Шум!",l3:"Что бы ни происходило с экономикой, хочется, чтобы у нас с вами всегда было много классных проектов.",l4:"За работы, которые мы с вами сняли, мне не стыдно, они классные. Желаю, чтобы и за заказчиков в портфолио всегда было так же спокойно. Ну вы поняли.\n\nА если кто-то из своих и уходит с чемоданом, то пусть недалеко и ненадолго. Ильхам, привет! Спасибо, что мы столько лет вместе.",l9:""},
  vertigo:{l2:"Здравствуйте, Vertigo!",l3:"Мы с вами в этом году начали работать очень неожиданно. И до сих пор продолжаем, что ещё приятнее. Спасибо вам за доверие!",l4:"Желаю, чтобы в новом году всё, что мы снимаем, выходило. Один наш проект до сих пор не вышел, но мы его не торопим. Видимо, волнуется.",l9:""},
  abstract:{l2:"Ну что, привет, дорогой Abstract Talents!",l3:"Помню, как классно совпало. Я завязал с операторством и продюсированием, решил заниматься только режиссурой, и примерно в тот же день появились вы.\n\nС тех пор мы прошли большой путь: от простых местных проектов до больших за пределами Узбекистана. И в этом, конечно же, большая ваша заслуга. Спасибо вам за это!",l4:"Желаю, чтобы в новом году проекты были ещё больше, а созвоны короче. И если я вдруг снова возьмусь за камеру или за смету, остановите меня.",l9:""}
};
// Голос Дамира для письма: файл на R2, {k,r,e,t,ad}, загружается или записывается в редакторе.
// t — секунда каждого слова письма по расшифровке; если слов стало другое число, текст идёт за голосом равномерно.
const voiceUrl=v=>`${CFG.orig}/v/${v.k}-${v.r}.${v.e||"wav"}`;
const txOf=p=>p.page?LX:TX;
const say=(p,k)=>{const D=txOf(p),v=(p.man||p.page)&&p.tx?p.tx[k]:null,a=(p.page&&LP[p.page]||{})[k]??D[k][2](p);return typeof v!=="string"||D[k][3]==="b"&&!v.trim()?a:v.trim()};
// Кнопка в личный Telegram Дамира: один значок.
const tgLink=onclick=>{const a=el("a",{class:"tgb",href:`https://t.me/${CFG.me}`,target:"_blank",rel:"noopener","aria-label":"Telegram Дамира",onclick});a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#29a9eb"/><path fill="#fff" d="M5.2 11.7 17 7.1c.6-.2 1 .1.9.9l-2 9.3c-.1.7-.6.8-1.1.5l-3-2.2-1.5 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5.1c.3-.2-.1-.3-.4-.1l-6.9 4.4-3-.9c-.6-.2-.6-.6 0-.8z"/></svg>';return a};
const bye=p=>[p.grp?"Очень рад, что этот год мы провели вместе. С Новым годом!":"Очень рад, что в этом году мы работали вместе. С Новым годом!","Ну чё, как?"];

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
  for(const f of files){const nm=new TextEncoder().encode(f.name),mk=(sig,x)=>{const d=new DataView(new ArrayBuffer(x?47:30));let p=0;const w=v=>{d.setUint16(p,v,true);p+=2},l=v=>{d.setUint32(p,v,true);p+=4};l(sig);if(x)w(20);w(20);w(0x800);w(0);w(0);w(0x5D89);l(f.crc);l(f.size);l(f.size);w(nm.length);w(0);if(x){w(0);w(0);w(0);l(0);l(off)}return d.buffer};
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
