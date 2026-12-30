// Открытие: ёлка и рядом мультяшный герой этой страницы в полный рост → поздравление → первый подарок (мультик в новогодней рамке) → второй подарок (фото).
// Вырезки, кадры и шрифт лежат в scene/. Если задана картинка (p.art), она вместо ёлки и героя.
const BULBS=(()=>{const C=["#ffc94d","#ff6a4d","#7fe0ff","#8df08a"],L=[],n=13,m=7;for(let i=0;i<n;i++){L.push([i/(n-1)*100,0],[i/(n-1)*100,100])}for(let i=1;i<m;i++)L.push([0,i/m*100],[100,i/m*100]);
  return L.map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--c:${C[i%4]};--d:${(i*.37%1.6).toFixed(2)}s"></i>`).join("")})();
const LIGHTS=[[50,12],[38,24],[61,21],[30,38],[52,34],[70,41],[24,53],[44,50],[63,56],[79,55],[17,70],[37,67],[56,72],[74,73],[86,79],[12,86],[30,84],[48,88],[67,89],[84,92]].map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--c:${["#ffd66b","#ff8a6b","#9be8ff","#fff3dc"][i%4]};--d:${(i*.53%1.9).toFixed(2)}s"></i>`).join("");
const SNOW=`<svg class="hill" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60Q180 0 420 44T820 30T1000 50V200H0z" fill="#dfe9ee"/><path d="M0 104Q240 50 520 92T1000 84V200H0z" fill="#f6fafb"/></svg>`;
const CAP=`<svg class="cap" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 34Q8 8 60 10Q240-4 500 6T940 8Q992 8 996 34Q990 52 968 40Q940 28 916 40Q886 58 856 38Q800 24 752 36Q716 60 682 36Q600 22 520 34Q476 56 436 34Q360 24 300 36Q262 62 226 36Q170 26 128 38Q96 58 66 38Q34 30 22 44Q6 50 4 34z" fill="#fff"/></svg>`;

// Группы стоят перед ёлкой во всю ширину, поэтому у них своя посадка.
const FIG={clients:" crowd",abstract:" crowd",aktery:" pair"};

// Второй подарок: на весь экран свой фон и одна большая коробка по центру. По нажатию крышка улетает, из коробки бьёт свет, и под ним уже идёт слайд-шоу.
const GIFT=`<svg viewBox="-20 -70 440 470" aria-hidden="true"><defs>
<linearGradient id="gA" x2="1"><stop offset="0" stop-color="#b81420"/><stop offset=".45" stop-color="#e8303a"/><stop offset="1" stop-color="#a30f1b"/></linearGradient>
<linearGradient id="gB" x2="1"><stop offset="0" stop-color="#c9202b"/><stop offset=".45" stop-color="#f6474d"/><stop offset="1" stop-color="#b31722"/></linearGradient>
<linearGradient id="gC" x2="1"><stop offset="0" stop-color="#e09a1c"/><stop offset=".45" stop-color="#ffe28a"/><stop offset="1" stop-color="#d98d12"/></linearGradient>
<radialGradient id="gD"><stop offset="0" stop-color="#ffedae"/><stop offset="1" stop-color="#e59c1b"/></radialGradient></defs>
<ellipse cx="200" cy="386" rx="190" ry="13" fill="#0006"/>
<path d="M42 150H358L350 176H50z" fill="#5d0710"/><path class="ray" d="M52 172L-110-330H510L348 172z" fill="url(#gR)"/>
<path d="M44 168H356V368Q356 382 342 382H58Q44 382 44 368z" fill="url(#gA)"/><path d="M44 168H356V194H44z" fill="#0003"/><path d="M168 168H232V382H168z" fill="url(#gC)"/>
<g fill="#ffd9a0" opacity=".5"><circle cx="82" cy="232" r="7"/><circle cx="128" cy="282" r="7"/><circle cx="82" cy="334" r="7"/><circle cx="272" cy="232" r="7"/><circle cx="318" cy="282" r="7"/><circle cx="272" cy="334" r="7"/></g>
<g class="lid"><rect x="24" y="112" width="352" height="66" rx="10" fill="url(#gB)"/><path d="M24 164H376V168Q376 178 366 178H34Q24 178 24 168z" fill="#0002"/><path d="M164 112H236V178H164z" fill="url(#gC)"/>
<path d="M200 104C150 104 60 96 58 38 57-8 112-26 150 8 178 34 192 70 200 104z" fill="url(#gC)"/><path d="M190 92C160 90 96 82 94 44 93 20 122 14 142 32 164 52 178 74 190 92z" fill="#b8730c"/>
<path d="M200 104C250 104 340 96 342 38 343-8 288-26 250 8 222 34 208 70 200 104z" fill="url(#gC)"/><path d="M210 92C240 90 304 82 306 44 307 20 278 14 258 32 236 52 222 74 210 92z" fill="#b8730c"/>
<rect x="170" y="64" width="60" height="54" rx="20" fill="url(#gD)"/></g>
<defs><linearGradient id="gR" x2="0" y1="1" y2="0"><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#ffd86b" stop-opacity="0"/></linearGradient></defs></svg>`;
function giftBox(p,seen,go){
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,b=el("button",{class:"gb-b","aria-label":say(p,"g2b")});b.innerHTML=GIFT;
  const o=el("div",{class:"gb",role:"dialog","aria-modal":"true","aria-label":say(p,"g2")||say(p,"g2b")},el("i",{class:"rays","aria-hidden":"true"}),el("div",{class:"gb-t"},el("p",{},el("b",{},say(p,seen?"thx":"miss")),seen&&say(p,"joke")&&" "+say(p,"joke")),say(p,"g2")&&el("h2",{},say(p,"g2"))),b,el("div",{class:"gb-o"},el("span",{},say(p,"g2b"))),el("i",{class:"gb-f","aria-hidden":"true"}));
  let once=false;
  // Слайд-шоу запускается прямо в нажатии, иначе Safari не даст музыку. Коробка открывается поверх него.
  o.onclick=()=>{if(once)return;once=true;o.classList.add("op");go();setTimeout(()=>o.remove(),calm?250:1500)};
  document.body.append(o);b.focus({preventScroll:true});
}

function intro(p,done){
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,A=p.art,F=film(p),EN=ytEn(p),T=[];
  let Y=ytOf(p);const later=(s,f)=>T.push(setTimeout(f,calm?0:s*1000));
  // hero — мультяшный герой этого человека с именем на фоне (scene/hero/).
  const HERO=/^[a-z]+$/.test(p.hero||"");
  // Страница начинается с письма в конверте (letter.js); mail:0 у человека возвращает прежнее открытие.
  const MAIL=p.mail!==0;
  const later1=MAIL?null:"later";let M=null;
  const h=el("h1",{class:later1},say(p,"hello")),text=el("p",{class:later1},say(p,"wish")),logo=p.logo&&el("img",{class:"logo later",src:"logo/"+p.logo,alt:""});
  const one=el("div",{class:"gift1 later"},F||Y?el("button",{class:"play"+(HERO?" hero":""),onclick:play},el("span",{class:"pic"},HERO&&el("img",{src:`scene/hero/${p.hero}.webp`,alt:"",width:720,height:405}),el("i",{"aria-hidden":"true"})),el("span",{},el("b",{},say(p,"g1")),say(p,"g1t"))):el("button",{class:"open",onclick:()=>end(true)},say(p,"g0")));
  const skip=el("button",{class:"skip",onclick:()=>box.classList.contains("film")?after():end(false)},say(p,"skip"));
  const set=el("div",{class:"set"}),cv=el("canvas",{"aria-hidden":"true"});
  if(A){set.classList.add("art");set.append(el("img",{src:artUrl(A),alt:"",width:A.w,height:A.h}))}
  else set.innerHTML=`<div class="tree"><img src="scene/tree.webp" alt="" width="732" height="991"><u></u>${LIGHTS}</div>${HERO?`<span class="me${FIG[p.hero]||""}"><img src="scene/fig/${p.hero}.webp?2" alt=""></span>`:""}${SNOW}<p class="from"></p>`;
  const me=set&&set.querySelector(".me"),mi=me&&me.firstChild;if(mi)(mi.decode?mi.decode():Promise.resolve()).then(()=>{me.style.aspectRatio=mi.naturalWidth+"/"+mi.naturalHeight;try{cutLive(me,p.hero,l=>`scene/cut/${p.hero}-${l}.webp?1`)}catch(e){console.log("cut",e.message)}},()=>{});
  if(!A)set.lastChild.textContent=say(p,"from");
  if(MAIL)M=mail(p,h,text,()=>{for(const n of[logo,one])n&&later(.35,()=>n.classList.add("on"))});
  const box=el("div",{class:"in",role:"dialog","aria-modal":"true","aria-label":"Поздравление"},cv,set,el("div",{class:"say"},...(M?[el("div",{class:"post"},M.seal,M.paper,logo,one)]:[h,text,logo,one])),M&&M.snd,skip);
  let vid,yt,tube,frame,wait,run=true;
  // Ролик начинает грузиться ещё во время поздравления. Кадр 16:9 всегда виден целиком.
  if(F||Y){
    frame=el("div",{class:"frame"});frame.innerHTML=`<div class="wood"></div>${CAP}${BULBS}`;frame.append(...["n1","n2"].map(k=>say(p,k)&&el("p",{class:"nt "+k},say(p,k))).filter(Boolean));box.insertBefore(frame,box.lastChild);
    if(EN){frame.append(enBar(p,()=>lang(Y!==EN)));one.append(enBar(p,()=>{lang(true);play()}))}
    if(!Y)file();
  }
  function file(){
    vid=el("video",{src:F,playsinline:true,preload:"auto"});vid.onwaiting=()=>frame.classList.add("wait");vid.onplaying=()=>frame.classList.remove("wait","stop");vid.onpause=()=>{if(vid&&!vid.ended)frame.classList.add("stop")};
    vid.onclick=()=>vid.paused?vid.play().catch(()=>{}):vid.pause();
    frame.append(el("div",{class:"scr"},vid,el("p",{class:"load",role:"status"},"Загружаю мультик…"),el("button",{class:"go2","aria-label":"Продолжить",onclick:()=>vid.play().catch(()=>{})})),
      el("button",{class:"full",onclick:()=>{const f=vid.requestFullscreen?vid.requestFullscreen():vid.webkitEnterFullscreen&&vid.webkitEnterFullscreen();f&&f.catch&&f.catch(()=>{})}},"На весь экран"));
  }
  // Русская и английская версии одного ролика: флаг под плеером меняет их местами.
  function lang(en){
    const b=frame.querySelector(".enb");Y=en?EN:ytOf(p);b.querySelector("b").textContent=en?"Русская версия":"Also in English";b.querySelector("small").textContent=en?"Смотреть на русском":"Watch the English version";b.classList.toggle("ru",en);
    if(yt&&ready)return yt.loadVideoById(Y);
    clearTimeout(wait);const s=frame.querySelector(".scr");if(s)s.remove();yt=tube=null;bad=ready=false;mkTube();if(box.classList.contains("film"))wait=setTimeout(swap,8000);
  }
  // YouTube в той же рамке. Не открылся или не даёт встроить ролик — ссылка на YouTube вместо плеера.
  let bad=false,ready=false;
  function mkTube(){
    tube=ytFrame(Y);frame.querySelector(".wood").after(el("div",{class:"scr"},tube));const t=tube;
    ytPlayer(t,{ready:e=>{if(t!==tube)return;ready=true;yt=e.target;clearTimeout(wait);if(box.classList.contains("film"))yt.playVideo()},state:s=>{if(t===tube&&s===0)after(true)},error:()=>{if(t!==tube)return;bad=true;if(box.classList.contains("film"))swap()}});
  }
  function swap(){clearTimeout(wait);if(!tube)return;const s=tube.parentNode;tube=yt=null;if(!F)return s.replaceChildren(ytLost(Y));s.remove();file();roll()}
  function play(){if(M)M.hush();box.classList.add("film");skip.textContent="Пропустить";track(p.id,"film");
    if(!tube)return roll();if(bad)return swap();if(ready)yt.playVideo();else wait=setTimeout(swap,8000)}
  function roll(){vid.onended=()=>after(true);vid.onerror=()=>after();if(vid.error)return after();vid.play().catch(e=>{if(e.name!=="AbortError")frame&&frame.classList.add("stop")})}
  // Мультик досмотрен, пропущен или не загрузился: второй подарок.
  function after(seen){
    if(!frame)return;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(vid&&vid.webkitDisplayingFullscreen)vid.webkitExitFullscreen();
noFilm();if(M)M.back();giftBox(p,seen===true,()=>end(true));
  }
  function noFilm(){if(!frame)return;clearTimeout(wait);const v=vid;vid=yt=tube=null;if(v){v.onended=v.onerror=v.onpause=null;v.pause();v.removeAttribute("src");v.load()}frame.remove();frame=null;box.classList.remove("film")}
  function end(open){run=false;if(M)M.close();noFilm();T.forEach(clearTimeout);removeEventListener("resize",fit);document.body.style.overflow="";box.remove();done(open)}

  // снег
  const g=cv.getContext("2d"),S=[];let W,Hh;const fit=()=>{const d=Math.min(devicePixelRatio||1,2);W=innerWidth;Hh=innerHeight;cv.width=W*d;cv.height=Hh*d;g.setTransform(d,0,0,d,0,0);if(calm)draw(0)};
  for(let n=0;n<70;n++)S.push({x:Math.random(),y:Math.random(),r:1+Math.random()*2.6,v:.02+Math.random()*.04,p:Math.random()*6});
  function draw(t){g.clearRect(0,0,W,Hh);g.fillStyle="#fff";for(const f of S){const y=(f.y+t*f.v)%1;g.globalAlpha=.25+f.r/6;g.beginPath();g.arc(f.x*W+Math.sin(t+f.p)*14,y*(Hh+20)-10,f.r,0,7);g.fill()}}
  fit();addEventListener("resize",fit);if(!calm)requestAnimationFrame(function f(t){if(!run)return;draw(t/1000);requestAnimationFrame(f)});
  document.body.style.overflow="hidden";document.body.append(box);if(Y)mkTube();void box.offsetWidth;box.classList.add("go");
  if(!M)[[h,1.1],[text,1.8],[logo,2.2],[one,2.7]].forEach(([n,s])=>n&&later(s,()=>n.classList.add("on")));
}
