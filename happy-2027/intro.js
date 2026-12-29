// Открытие: ёлка и рядом мультяшный герой этой страницы в полный рост → поздравление → первый подарок (мультик в новогодней рамке) → второй подарок (фото).
// Вырезки, кадры и шрифт лежат в scene/. Если задана картинка (p.art), она вместо ёлки и героя.
const BULBS=(()=>{const C=["#ffc94d","#ff6a4d","#7fe0ff","#8df08a"],L=[],n=13,m=7;for(let i=0;i<n;i++){L.push([i/(n-1)*100,0],[i/(n-1)*100,100])}for(let i=1;i<m;i++)L.push([0,i/m*100],[100,i/m*100]);
  return L.map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--c:${C[i%4]};--d:${(i*.37%1.6).toFixed(2)}s"></i>`).join("")})();
const LIGHTS=[[50,12],[38,24],[61,21],[30,38],[52,34],[70,41],[24,53],[44,50],[63,56],[79,55],[17,70],[37,67],[56,72],[74,73],[86,79],[12,86],[30,84],[48,88],[67,89],[84,92]].map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--c:${["#ffd66b","#ff8a6b","#9be8ff","#fff3dc"][i%4]};--d:${(i*.53%1.9).toFixed(2)}s"></i>`).join("");
const SNOW=`<svg class="hill" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60Q180 0 420 44T820 30T1000 50V200H0z" fill="#dfe9ee"/><path d="M0 104Q240 50 520 92T1000 84V200H0z" fill="#f6fafb"/></svg>`;
const CAP=`<svg class="cap" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 34Q8 8 60 10Q240-4 500 6T940 8Q992 8 996 34Q990 52 968 40Q940 28 916 40Q886 58 856 38Q800 24 752 36Q716 60 682 36Q600 22 520 34Q476 56 436 34Q360 24 300 36Q262 62 226 36Q170 26 128 38Q96 58 66 38Q34 30 22 44Q6 50 4 34z" fill="#fff"/></svg>`;

// Группы стоят перед ёлкой во всю ширину, поэтому у них своя посадка.
const FIG={clients:" crowd",abstract:" crowd",aktery:" pair"};

function intro(p,done){
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,A=p.art,F=film(p),G=p.grp,T=[];
  const later=(s,f)=>T.push(setTimeout(f,calm?0:s*1000));
  // hero — мультяшный герой этого человека с именем на фоне (scene/hero/). Своя версия ролика или общая — разная подпись.
  const HERO=/^[a-z]+$/.test(p.hero||""),mine=p.film&&p.film!=="all"&&CFG.films[p.film];
  const h=el("h1",{class:"later"},hello(p)),text=el("p",{class:"later"},wish(p)),logo=p.logo&&el("img",{class:"logo later",src:"logo/"+p.logo,alt:""});
  const one=el("div",{class:"gift1 later"},F?el("button",{class:"play"+(HERO?" hero":""),onclick:play},el("span",{class:"pic"},HERO&&el("img",{src:`scene/hero/${p.hero}.webp`,alt:"",width:720,height:405}),el("i",{"aria-hidden":"true"})),el("span",{},el("b",{},"У меня есть подарок"),mine?`Мультик специально для ${G?"вас":"тебя"}. `:"Мультик про нашу съёмку. ",el("span",{class:"nb"},G?"Нажмите на play":"Нажми на play"))):el("button",{class:"open",onclick:()=>end(true)},p.btn||"А вот мой подарок"));
  const joke=el("p",{class:"gone"},"Надеюсь, в 2027-м у нас будет много настоящих съёмок, а не ИИ-мультиков типа этого.");
  const two=el("div",{class:"gone gift2"},p.it.length?el("b",{},"У меня есть ещё один подарок"):"",el("button",{class:"open",onclick:()=>end(true)},p.it.length?"Открыть подарок":"И ещё пара слов"));
  const skip=el("button",{class:"skip",onclick:()=>box.classList.contains("film")?after():end(false)},p.it.length?"Сразу к фото":"Пропустить");
  const set=el("div",{class:"set"}),cv=el("canvas",{"aria-hidden":"true"});
  if(A){set.classList.add("art");set.append(el("img",{src:artUrl(A),alt:"",width:A.w,height:A.h}))}
  else set.innerHTML=`<div class="tree"><img src="scene/tree.webp" alt="" width="732" height="991"><u></u>${LIGHTS}</div>${HERO?`<img class="me${FIG[p.hero]||""}" src="scene/fig/${p.hero}.webp" alt="">`:""}${SNOW}<p class="from">Поздравление от Дамира</p>`;
  const box=el("div",{class:"in",role:"dialog","aria-modal":"true","aria-label":"Поздравление"},cv,set,el("div",{class:"say"},h,text,joke,logo,one,two),skip);
  let vid,frame,run=true;
  // Ролик начинает грузиться ещё во время поздравления. Кадр 16:9 всегда виден целиком.
  if(F){
    vid=el("video",{src:F,playsinline:true,preload:"auto"});vid.onwaiting=()=>frame.classList.add("wait");vid.onplaying=()=>frame.classList.remove("wait","stop");vid.onpause=()=>{if(vid&&!vid.ended)frame.classList.add("stop")};
    vid.onclick=()=>vid.paused?vid.play().catch(()=>{}):vid.pause();
    frame=el("div",{class:"frame"});frame.innerHTML=`<div class="wood"></div>${CAP}${BULBS}`;
    frame.append(el("div",{class:"scr"},vid,el("p",{class:"load",role:"status"},"Загружаю мультик…"),el("button",{class:"go2","aria-label":"Продолжить",onclick:()=>vid.play().catch(()=>{})})),
      el("button",{class:"full",onclick:()=>{const f=vid.requestFullscreen?vid.requestFullscreen():vid.webkitEnterFullscreen&&vid.webkitEnterFullscreen();f&&f.catch&&f.catch(()=>{})}},"На весь экран"));
    box.insertBefore(frame,box.lastChild);
  }
  function play(){box.classList.add("film");skip.textContent="Пропустить";track(p.id,"film");vid.onended=after;vid.onerror=after;if(vid.error)return after();vid.play().catch(e=>{if(e.name!=="AbortError")frame&&frame.classList.add("stop")})}
  // Мультик досмотрен, пропущен или не загрузился: второй подарок.
  function after(){
    if(!vid)return;const seen=vid.ended;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(vid.webkitDisplayingFullscreen)vid.webkitExitFullscreen();
    noFilm();box.classList.add("aft");h.textContent=seen?"Спасибо за просмотр!":"И это ещё не всё!";
    for(const n of [text,logo,one])n&&n.classList.add("gone");for(const n of [seen&&joke,two])if(n){n.classList.remove("gone");n.classList.add("later");void n.offsetWidth;n.classList.add("on")}
    skip.hidden=true;two.lastChild.focus({preventScroll:true});
  }
  function noFilm(){if(!vid)return;const v=vid;vid=null;v.onended=v.onerror=v.onpause=null;v.pause();v.removeAttribute("src");v.load();frame.remove();box.classList.remove("film")}
  function end(open){run=false;noFilm();T.forEach(clearTimeout);removeEventListener("resize",fit);document.body.style.overflow="";box.remove();done(open)}

  // снег
  const g=cv.getContext("2d"),S=[];let W,Hh;const fit=()=>{const d=Math.min(devicePixelRatio||1,2);W=innerWidth;Hh=innerHeight;cv.width=W*d;cv.height=Hh*d;g.setTransform(d,0,0,d,0,0);if(calm)draw(0)};
  for(let n=0;n<70;n++)S.push({x:Math.random(),y:Math.random(),r:1+Math.random()*2.6,v:.02+Math.random()*.04,p:Math.random()*6});
  function draw(t){g.clearRect(0,0,W,Hh);g.fillStyle="#fff";for(const f of S){const y=(f.y+t*f.v)%1;g.globalAlpha=.25+f.r/6;g.beginPath();g.arc(f.x*W+Math.sin(t+f.p)*14,y*(Hh+20)-10,f.r,0,7);g.fill()}}
  fit();addEventListener("resize",fit);if(!calm)requestAnimationFrame(function f(t){if(!run)return;draw(t/1000);requestAnimationFrame(f)});
  document.body.style.overflow="hidden";document.body.append(box);void box.offsetWidth;box.classList.add("go");
  [[h,1.1],[text,1.8],[logo,2.2],[one,2.7]].forEach(([n,s])=>n&&later(s,()=>n.classList.add("on")));
}
