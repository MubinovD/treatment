// Открытие: темно → включается прибор → собирается ёлка → поздравление → подарок.
// Если задана картинка (p.art), вместо ёлки она. Если для человека задан мультик (CFG.films), вместо рисованной ёлки играет он.
const TREE=`<svg viewBox="0 0 600 680" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
<defs><linearGradient id="bm" x1="0" y1="0" x2="1" y2=".35"><stop stop-color="#ffe9b0" stop-opacity=".62"/><stop offset="1" stop-color="#ffe9b0" stop-opacity=".05"/></linearGradient></defs>
<path d="M-900 602Q300 560 1500 602V1100H-900z" fill="#e8eef0"/><ellipse cx="312" cy="618" rx="214" ry="22" fill="#bfd0d6"/>
<path class="beam" d="M92 232L470 20L560 610L150 610z" fill="url(#bm)"/>
<g stroke="#20282b" stroke-width="7" stroke-linecap="round" fill="none"><path d="M62 262V600M62 540L20 612M62 540L104 612M62 590V612"/></g>
<g transform="rotate(-14 66 238)"><rect x="24" y="206" width="66" height="60" rx="9" fill="#d8402f"/><rect x="88" y="200" width="13" height="72" rx="4" fill="#20282b"/><path d="M101 200l24-16M101 272l24 14" stroke="#20282b" stroke-width="7" stroke-linecap="round"/><path d="M36 222h30M36 236h30M36 250h30" stroke="#a62a1c" stroke-width="5" stroke-linecap="round"/><path class="beam" d="M100 206v60" stroke="#fff3c4" stroke-width="8" stroke-linecap="round"/></g>
<rect x="292" y="560" width="40" height="52" fill="#7a4a2b"/><path d="M252 596q60-20 120 0l10 24q-70 14-140 0z" fill="#e0a43a"/><path d="M300 588h24v12h-24z" fill="#b57d20"/>
<g fill="#1f7a56"><path class="tier t1" d="M312 372L494 560q-26 22-46 0q-22 24-46 2q-22 24-46 2q-22 22-44 2q-22 22-46 0q-22 22-46-2q-24 20-46-2q-22 20-44-2z"/>
<path class="tier t2" fill="#25906a" d="M312 280L462 456q-24 20-42 0q-20 22-42 2q-22 22-44 2q-22 22-44 0q-22 20-42-2q-22 20-42-2q-24 18-44 0z"/>
<path class="tier t3" fill="#2ba57a" d="M312 196L426 350q-20 18-38 0q-20 20-38 2q-20 20-38 2q-20 20-38-2q-20 18-38-2q-20 18-38 0z"/>
<path class="tier t4" fill="#35bb8b" d="M312 116L388 244q-20 16-38 0q-18 18-38 2q-20 16-38-2q-18 16-38 0z"/></g>
<path class="cord" pathLength="1" d="M262 238Q330 262 372 226M222 344Q320 376 408 330M184 448Q320 486 442 436M152 552Q320 592 474 544" fill="none" stroke="#123c2d" stroke-width="4"/>
BULBS
<g class="orn" style="--d:0s"><g transform="translate(262 402) rotate(-8)"><rect width="62" height="42" rx="4" y="14" fill="#23292c"/><path d="M0 14L58-4l4 12L4 26z" fill="#fff6e3"/><path d="M10 11l8 8 8-3-8-8zM30 5l8 8 8-3-8-8z" fill="#23292c"/><path d="M8 34h46M8 44h30" stroke="#fff6e3" stroke-width="3"/></g></g>
<g class="orn" style="--d:.15s"><g transform="translate(392 500)"><circle r="27" fill="#d8402f"/><circle r="7" fill="#fff6e3"/><g fill="#7d1f14"><circle cy="-15" r="7"/><circle cx="14" cy="-5" r="7"/><circle cx="9" cy="12" r="7"/><circle cx="-9" cy="12" r="7"/><circle cx="-14" cy="-5" r="7"/></g></g></g>
<g class="orn" style="--d:.3s"><g transform="translate(228 512)" fill="none"><path d="M-22 4a22 22 0 0 1 44 0" stroke="#23292c" stroke-width="7"/><rect x="-29" y="0" width="15" height="25" rx="6" fill="#3aa0d8"/><rect x="14" y="0" width="15" height="25" rx="6" fill="#3aa0d8"/><path d="M-20 24q4 14 20 12" stroke="#23292c" stroke-width="4"/></g></g>
<g class="orn" style="--d:.45s"><g transform="translate(358 298)"><circle r="22" fill="#23292c"/><circle r="15" fill="#3aa0d8"/><circle r="7" fill="#123c5c"/><circle cx="-6" cy="-6" r="4" fill="#fff"/></g></g>
<g class="orn" style="--d:.6s"><g transform="translate(276 306)"><circle r="17" fill="#ffc94d"/><circle r="7" fill="#1f7a56"/><path d="M16 4q14 6 8 18" stroke="#ffc94d" stroke-width="8" fill="none"/></g></g>
<g class="orn" style="--d:.75s"><g transform="translate(318 516)"><rect x="-15" y="-22" width="22" height="46" rx="5" fill="#fff6e3"/><rect x="-10" y="-14" width="12" height="9" fill="#23292c"/><path d="M-8-22v-20" stroke="#fff6e3" stroke-width="5" stroke-linecap="round"/></g></g>
<g class="star"><path d="M312 66l13 29 32 4-24 21 7 32-28-16-28 16 7-32-24-21 32-4z" fill="#ffc94d"/></g>
<g font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="132" text-anchor="middle"><g class="dig" style="--d:0s"><text x="190" y="668" fill="#d8402f">2</text></g><g class="dig" style="--d:.15s"><text x="278" y="668" fill="#0f5e78">0</text></g><g class="dig" style="--d:.3s"><text x="366" y="668" fill="#e0962a">2</text></g><g class="dig d7"><text x="452" y="668" fill="#1f7a56">7</text></g></g>
<rect class="dark" x="-900" y="-600" width="2400" height="1700" fill="#0b2028"/>
<g class="boom"><path d="M470 210L900-10" stroke="#23292c" stroke-width="8" stroke-linecap="round"/><g transform="rotate(-27 440 226)"><rect x="372" y="202" width="112" height="46" rx="23" fill="#8b8f8c"/><path d="M388 210v30M404 206v38M420 204v42M436 204v42M452 206v40" stroke="#6d716e" stroke-width="4"/></g></g>
</svg>`.replace("BULBS",[[262,238],[318,247],[372,226],[222,344],[284,358],[348,354],[408,330],[184,448],[248,463],[384,454],[442,436],[152,552],[270,571],[354,572],[474,544]].map(([x,y],n)=>`<circle class="bulb" style="--d:${(n*.37%1.6).toFixed(2)}s" cx="${x}" cy="${y+7}" r="7.5" fill="${["#ffc94d","#ff7a5c","#8fe0ff","#fff6e3"][n%4]}"/>`).join(""));

function intro(p,done){
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,A=p.art,F=film(p),T=[];
  const later=(s,f)=>T.push(setTimeout(f,calm?0:s*1000));
  const start=el("button",{class:"open",onclick:go},F?"Смотреть":"Открыть"),h=el("h1",{},hello(p));
  const text=el("p",{class:"gone later"},wish(p)),gift=el("button",{class:"open gone later",onclick:()=>end(true)},p.btn||(p.it.length?"А вот мой подарок":"И ещё пара слов"));
  const extra=el("p",{class:"gone later"},"Надеюсь, в 2027-м у нас будет много настоящих съёмок, а не ИИ-мультиков типа этого.");
  const logo=p.logo&&el("img",{class:"logo gone later",src:"logo/"+p.logo,alt:""});
  const skip=el("button",{class:"skip",onclick:()=>{box.classList.contains("go")&&gift.classList.contains("gone")?final():end(false)}},"Пропустить");
  const set=el("div",{class:"set"});if(A){set.classList.add("art");set.append(el("img",{src:artUrl(A),alt:"",width:A.w,height:A.h,onerror:()=>{set.classList.remove("art");set.innerHTML=TREE}}))}else set.innerHTML=TREE;const cv=el("canvas",{"aria-hidden":"true"});
  const box=el("div",{class:"in",role:"dialog","aria-modal":"true","aria-label":"Поздравление"},cv,el("div",{class:"say"},h,start,extra,text,logo,gift),set,skip);
  let vid,run=true;
  // Ролик начинает грузиться ещё до нажатия. Кадр 16:9 всегда виден целиком.
  if(F){vid=el("video",{src:F,playsinline:true,preload:"auto"});vid.onwaiting=()=>box.classList.add("wait");vid.onplaying=()=>box.classList.remove("wait");box.prepend(vid);box.append(el("p",{class:"turn"},p.grp?"Поверните телефон, будет крупнее":"Поверни телефон, будет крупнее"),el("p",{class:"load",role:"status"},"Загружаю мультик…"))}
  function noFilm(){if(!vid)return;const v=vid;vid=null;v.onended=v.onerror=null;v.pause();v.removeAttribute("src");v.load();v.remove();box.classList.remove("film","wait","over")}
  function go(){start.classList.add("gone");box.classList.add("go");
    if(F){box.classList.add("film");h.classList.add("gone");vid.onended=joke;vid.onerror=()=>{noFilm();later(5.4,final)};if(vid.error)vid.onerror();else vid.play().catch(()=>vid&&vid.onerror());return}
    later(set.classList.contains("art")?1.5:5.4,final)}
  // Мультик досмотрен: шутка поверх притушенного последнего кадра, через несколько секунд поздравление с подарком.
  function joke(){box.classList.add("over");h.classList.remove("gone");h.textContent="Спасибо за просмотр!";extra.classList.remove("gone");void extra.offsetWidth;extra.classList.add("on");T.push(setTimeout(final,4500))}
  function final(){h.textContent=hello(p);extra.classList.add("gone");T.forEach(clearTimeout);noFilm();h.classList.remove("gone");for(const n of [text,logo,gift])if(n&&n.classList.contains("gone")){n.classList.remove("gone");void n.offsetWidth;n.classList.add("on")}skip.hidden=true;gift.focus({preventScroll:true})}
  function end(open){run=false;noFilm();T.forEach(clearTimeout);removeEventListener("resize",fit);document.body.style.overflow="";box.remove();done(open)}
  // снег
  const g=cv.getContext("2d"),S=[];let W,Hh;const fit=()=>{const d=Math.min(devicePixelRatio||1,2);W=innerWidth;Hh=innerHeight;cv.width=W*d;cv.height=Hh*d;g.setTransform(d,0,0,d,0,0);if(calm)draw(0)};
  for(let n=0;n<70;n++)S.push({x:Math.random(),y:Math.random(),r:1+Math.random()*2.6,v:.02+Math.random()*.04,p:Math.random()*6});
  function draw(t){g.clearRect(0,0,W,Hh);g.fillStyle="#fff";for(const f of S){const y=(f.y+t*f.v)%1;g.globalAlpha=.25+f.r/6;g.beginPath();g.arc(f.x*W+Math.sin(t+f.p)*14,y*(Hh+20)-10,f.r,0,7);g.fill()}}
  fit();addEventListener("resize",fit);if(!calm)requestAnimationFrame(function f(t){if(!run)return;draw(t/1000);requestAnimationFrame(f)});
  document.body.style.overflow="hidden";document.body.append(box);start.focus({preventScroll:true});
}
