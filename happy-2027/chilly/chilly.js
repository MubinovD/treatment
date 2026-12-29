// Письмо для Chilly Production: конверт → письмо → мультик → карточки со съёмок. Тексты и ролик правятся в редакторе.
(async()=>{
  const ID="chillyletter",m=$("#m"),calm=matchMedia("(prefers-reduced-motion:reduce)").matches,fl=loadFilms();
  let p;try{p=(await rows(`id=eq.bkp:${ID}&project_id=eq.${CFG.people}&select=data`))[0];await fl}catch{}
  if(!p||p.del)return m.replaceChildren(el("p",{class:"msg"},"Письмо не открылось. Обновите страницу чуть позже."));
  track(ID,"open");const T=k=>say(p,k),t=(n,k,a={})=>T(k)&&el(n,a,T(k));
  const HILL='<svg class="hill" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60Q180 0 420 44T820 30T1000 50V200H0z" fill="#dfe9ee"/><path d="M0 104Q240 50 520 92T1000 84V200H0z" fill="#f6fafb"/></svg>';
  const CAP='<svg class="cap" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 34Q8 8 60 10Q240-4 500 6T940 8Q992 8 996 34Q990 52 968 40Q940 28 916 40Q886 58 856 38Q800 24 752 36Q716 60 682 36Q600 22 520 34Q476 56 436 34Q360 24 300 36Q262 62 226 36Q170 26 128 38Q96 58 66 38Q34 30 22 44Q6 50 4 34z" fill="#fff"/></svg>';
  const ARROW='<svg viewBox="0 0 90 96" aria-hidden="true"><path d="M6 14C40 2 74 14 66 42 60 62 36 56 42 40 50 22 80 44 58 86"/><path d="M42 72Q52 80 57 88 66 78 80 74"/></svg>';
  const html=s=>{const d=el("template");d.innerHTML=s;return d.content};
  // Нить провисает дугами, перцы висят на ней через равные промежутки.
  function garland(){
    const W=innerWidth,A=Math.max(2,Math.round(W/420)),n=Math.max(7,Math.round(W/62)),y=x=>{const u=(x/W*A)%1;return 6+4*30*u*(1-u)};let d="M0 6";for(let x=4;x<=W;x+=4)d+=`L${x} ${y(x).toFixed(1)}`;
    const g=el("div",{class:"gar","aria-hidden":"true"});g.innerHTML=`<svg viewBox="0 0 ${W} 46" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#0a1c22" stroke-width="2.5"/></svg>`;
    for(let i=0;i<n;i++){const x=(i+.5)*W/n;g.append(el("img",{src:"perec.webp",alt:"",style:`left:${x-28}px;top:${y(x)-2}px;--n:${i};animation-delay:${-i*.7}s,${.5+i*.12}s`}))}return g}

  const env=el("button",{class:"env","aria-label":"Открыть письмо",onclick:open},
    el("span",{class:"back"}),el("span",{class:"sheet"},"С Новым годом!"),el("span",{class:"pock"}),
    el("span",{class:"addr"},"Кому: ",el("img",{src:"tekst.webp",alt:"Chilly Production"}),el("br"),"От кого: Дамир"),el("span",{class:"flap"},el("i")),el("span",{class:"seal"},el("img",{src:"perec.webp",alt:""})));
  const shut=el("section",{class:"shut"},garland(),el("img",{class:"tree",src:"../scene/tree.webp",alt:""}),html(HILL),t("h1","l0"),env,t("p","l1",{class:"tap"}));
  m.replaceChildren(shut);
  // Звук: музыка и голос идут через Web Audio, потому что на айфоне громкость <audio> из кода не меняется.
  const load=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}),music=load("muzyka.mp3"),voice=p.voice?load(voiceUrl(p.voice)):null;music.catch(()=>{});if(voice)voice.catch(()=>{});
  const LOUD=.42,UNDER=.17;let ac,master,mg,vs=null,onAir=false,muted=false,vbuf=null,vbad=false;
  const ramp=(g,v,s)=>{if(!g)return;const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(v,t+s)};
  // Шутка про рекламу: p.voice.ad=[джаз, конец слова Qand, тишина, возврат] в секундах голоса.
  // Джаз врывается вместо тёплой музыки, после «Qand» звучит в полную силу, на «нам не платили» всё обрывается.
  let jbuf=null,js=null,mus=null,adT=null;const JAZZ=.3;
  const jazz=p.voice&&p.voice.ad?load("dzhaz.mp3"):null;if(jazz)jazz.catch(()=>{});
  const cut=(g,T,L)=>{let v=L[0][1];g.gain.cancelScheduledValues(0);g.gain.setValueAtTime(v,ac.currentTime);for(const[s,x]of L.slice(1)){g.gain.setValueAtTime(v,T+s);g.gain.linearRampToValueAtTime(v=x,T+s+.012)}};
  // Обрыв сделан остановкой самой дорожки по часам звука, без опоры на громкость: так он одинаков на айфоне и на компьютере.
  const spin=(b,at,off)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(mg);s.start(at,off%b.duration);return{b,s,at,off}};
  function hole(){if(!mus||adT===null)return;const[a,,,e]=p.voice.ad,A=Math.max(ac.currentTime,adT+a),E=adT+e;if(ac.currentTime>=E)return;try{mus.s.stop(A)}catch{}mus=spin(mus.b,E,Math.max(0,A-mus.at)+mus.off)}
  const unad=()=>{if(js){try{js.stop()}catch{}js=null}};
  function advert(T,v){
    const A=p.voice.ad;if(!A)return;const[a,q,z]=A;adT=T;hole();
    if(jbuf){const g=ac.createGain();js=ac.createBufferSource();js.buffer=jbuf;js.connect(g);g.connect(master);cut(g,T,[[0,JAZZ],[q,JAZZ*2],[z,0]]);js.start(T+a);js.stop(T+z+.05)}
    if(!calm)(function wait(){if(vs!==v)return;ac.currentTime-T<a+.12?requestAnimationFrame(wait):chocs()})();
  }
  // Плитка в обёртке и голая дольчатая плитка; пролёт быстрый на краях и чуть медленнее посередине.
  const WRAP=(c,d)=>`<svg viewBox="0 0 240 104"><path d="M12 6l6 5 6-5 6 5h180l6-5 6 5 6-5v92l-6-5-6 5-6-5H30l-6 5-6-5-6 5z" fill="${c}"/><path d="M30 11h180v14H30zM30 79h180v14H30z" fill="${d}"/><path d="M30 25h180v3H30zM30 76h180v3H30z" fill="#ffc94d"/><path d="M30 11v82M210 11v82" stroke="#0003" stroke-width="3"/><text x="120" y="70" text-anchor="middle" font-family="Lobster" font-size="54" fill="#fff3dc" stroke="#0003" stroke-width="1">Qand</text><path d="M44 16h70l-22 72H44z" fill="#fff" opacity=".12"/></svg>`;
  const BARE=`<svg viewBox="0 0 200 104"><rect x="4" y="4" width="192" height="96" rx="8" fill="#4a2413"/>${[0,1,2,3].map(x=>[0,1].map(y=>`<rect x="${11+x*45.500}" y="${11+y*42}" width="41" height="38" rx="5" fill="#6d381f"/><path d="M${15+x*45.500} ${45+y*42}v-30h33" fill="none" stroke="#9a5a37" stroke-width="3" stroke-linecap="round"/>`).join("")).join("")}</svg>`;
  function chocs(){
    const box=el("div",{class:"choc","aria-hidden":"true"}),W=innerWidth,H=innerHeight,s=Math.min(230,Math.max(130,W*.36)),R=WRAP("#c8161d","#8f0f15"),G=WRAP("#174049","#0f2a33"),K=[[R,.5,1,-14,0,1.25],[BARE,.16,-1,30,90,.8],[G,.72,-1,12,190,1],[BARE,.86,1,-40,280,.75],[R,.3,-1,18,390,1],[BARE,.6,1,55,500,.8],[G,.1,1,-10,590,.9],[R,.78,1,-22,700,1.15]];
    document.body.append(box);
    Promise.all(K.map(([h,y,d,r,t,k])=>{const n=html(h).firstChild,w=s*k;n.style.setProperty("--s",w+"px");box.append(n);const x=d>0?[-w*1.4,W/2-w/2,W+w*.4]:[W+w*.4,W/2-w/2,-w*1.4],Y=y*H-w*.25,D=H*.05;
      return n.animate([{transform:`translate(${x[0]}px,${Y+D}px) rotate(${r-35*d}deg)`,easing:"cubic-bezier(.2,.6,.5,.9)"},{transform:`translate(${x[1]}px,${Y-D}px) rotate(${r}deg)`,easing:"cubic-bezier(.5,.1,.8,.4)"},{transform:`translate(${x[2]}px,${Y+D}px) rotate(${r+35*d}deg)`}],{duration:720,delay:t,fill:"both"}).finished})).finally(()=>box.remove());
  }
  // Вызывается прямо в нажатии на конверт: иначе Safari не даст звук.
  function sound(){
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
    try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch{}
    try{ac=new A();ac.resume();const z=ac.createBufferSource();z.buffer=ac.createBuffer(1,1,22050);z.connect(ac.destination);z.start();
      master=ac.createGain();master.connect(ac.destination);mg=ac.createGain();mg.gain.value=0;mg.connect(master)}catch{ac=null;return}
    music.then(b=>ac.decodeAudioData(b)).then(b=>{mus=spin(b,ac.currentTime,0);hole();if(!onAir)ramp(mg,vs?UNDER:LOUD,2.5);btn.hidden=false}).catch(()=>{});
    if(voice)voice.then(b=>ac.decodeAudioData(b)).then(b=>{vbuf=b}).catch(()=>{vbad=true});
    if(jazz)jazz.then(b=>ac.decodeAudioData(b)).then(b=>{jbuf=b}).catch(()=>{});
    document.addEventListener("visibilitychange",()=>document.hidden?ac.suspend():ac.resume());
    addEventListener("pointerdown",()=>{if(ac.state!=="running")ac.resume()});
  }
  const btn=el("button",{class:"snd",hidden:true,onclick:()=>{muted=!muted;ramp(master,muted?0:1,.25);btn.classList.toggle("off",muted);btn.setAttribute("aria-label",muted?"Включить звук":"Выключить звук")},"aria-label":"Выключить звук"},html('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/><path class="on" d="M15.500 9q2 3 0 6M18 6.500q4 5.500 0 11"/><path class="no" d="M16 9.500l5 5M21 9.500l-5 5"/></svg>'));document.body.append(btn);
  const hush=()=>{if(onAir)return;onAir=true;finish();if(vs){try{vs.stop()}catch{}vs=null}if(ac)ramp(mg,0,.5),unad();btn.hidden=true;const r=$(".ref");if(r)r.classList.add("gone")};
  const back=()=>{onAir=false;if(ac){ramp(mg,LOUD,3);btn.hidden=false}};

  // Текст письма проявляется по словам: за голосом, если он есть, иначе в темпе спокойного чтения.
  let words=[],finish=()=>{};
  function write(box){
    let at=0;for(const n of box.querySelectorAll("h1,p")){const L=n.textContent.split(/(\s+)/);n.replaceChildren(...L.map(w=>{if(!w.trim())return w;const s=el("span",{class:"w"},w);words.push([s,at]);at+=w.length+1+(/[.!?]\)?$/.test(w)?9:/[,)]$/.test(w)?4:0);return s}));at+=8}
    const show=n=>{for(;words.length&&words[0][1]<=n;)words.shift()[0].classList.add("on")};
    finish=()=>show(1e9);if(calm)finish();
    let follow=true,last=0;const stop=()=>{follow=false};for(const e of["wheel","touchmove","keydown"])addEventListener(e,stop,{passive:true,once:true});
    const go=()=>{if(onAir)return;
      let t0=performance.now(),dur=at/21;
      if(ac&&ac.state==="running"&&vbuf&&!onAir){vs=ac.createBufferSource();vs.buffer=vbuf;vs.connect(master);const v=vs;v.onended=()=>{if(vs===v){vs=null;finish();if(!onAir)ramp(mg,LOUD,2.5)}};ramp(mg,UNDER,.8);{const T=ac.currentTime+.02;v.start(T);advert(T,v)}dur=vbuf.duration;t0=null;const W=p.voice.t;if(W&&W.length===words.length){words.forEach((w,i)=>{w[1]=W[i]});at=dur}}
      const a0=ac?ac.currentTime:0;
      (function step(now){if(!words.length)return;show((t0===null?ac.currentTime-a0:(now-t0)/1e3)/dur*at+.01);
        // Письмо длиннее экрана: страница сама едет за строкой, пока человек не начал листать.
        if(follow&&words.length&&now-last>700){const r=words[0][0].getBoundingClientRect();if(r.bottom>innerHeight*.8){last=now;scrollBy({top:innerHeight*.3,behavior:"smooth"})}}
        requestAnimationFrame(step)})(performance.now());
    };
    // Голос главный: если он ещё грузится, текст ждёт его, но не дольше семи секунд.
    setTimeout(()=>{if(!voice||!ac)return go();let k=0;(function wait(){vbuf||vbad||onAir||k++>60?go():setTimeout(wait,100)})()},calm?0:1000);
  }
  let once=false;
  function open(){if(once)return;once=true;sound();track(ID,"gift");shut.classList.add("open");setTimeout(()=>shut.classList.add("gone"),calm?0:1650);setTimeout(read,calm?0:2050)}

  const write_=()=>tgLink(()=>track(ID,"write"));
  function read(){
    const P=[["ariel","v",4/5,-3],["nastya","i",16/9,2.5],["ulybka","v",16/9,-2],["svitshot","i",7/4,3.5],["stol","v",16/9,-2.5]];
    const big=(k,v)=>{const d=el("dialog",{id:"big","aria-label":"Просмотр"},v?el("video",{src:k+".mp4",poster:k+".jpg",playsinline:true,autoplay:true,loop:true,controls:true}):el("img",{src:k+".jpg",alt:""}),el("button",{class:"btn",onclick:()=>d.close()},"Закрыть"));if(v)d.firstChild.muted=true;d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>d.remove();document.body.append(d);d.showModal()};
    const pics=P.map(([k,v,r,a])=>{const x=v==="v"&&!calm?el("video",{src:k+".mp4",poster:k+".jpg",playsinline:true,loop:true,preload:"none"}):el("img",{src:k+".jpg",alt:"",loading:"lazy"});if(x.play)x.muted=true;
      return el("button",{style:`--a:${a}deg;--r:${r};--w:${r<1?"min(66vw,270px)":"min(74vw,330px)"}`,"aria-label":"Открыть крупно",onclick:()=>big(k,v==="v")},el("span",{},x))});
    const io=new IntersectionObserver(E=>E.forEach(e=>e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.2});
    const film_=screen();
    m.replaceChildren(el("div",{class:"read"},garland(),
      el("section",{class:"let"},el("article",{},el("img",{class:"pp",src:"perec.webp",alt:""}),...[t("h1","l2"),t("p","l3"),t("p","l4"),t("p","l5"),t("p","l6"),t("p","l7",{class:"sig"})].filter(Boolean))),
      film_&&el("section",{class:"film"},t("h2","l8"),T("l13")&&el("p",{class:"ref"},el("span",{},T("l13")),html(ARROW)),film_),
      el("section",{class:"pics"},t("h2","l9"),el("div",{class:"pile"},...pics)),
      el("section",{class:"end"},t("h2","l10"),t("p","l11"),write_(),el("img",{class:"tree",src:"../scene/tree.webp",alt:"",loading:"lazy"}),html(HILL),el("button",{class:"again",onclick:()=>scrollTo({top:0,behavior:calm?"auto":"smooth"})},"К письму"))));
    m.querySelectorAll(".pile video").forEach(v=>io.observe(v));scrollTo(0,0);const L=$(".let article");L.addEventListener("click",()=>finish());write(L);
  }
  // Ролик: YouTube из редактора, а если его нет или он не открылся — файл.
  function screen(){
    const F=film(p),Y=ytOf(p);if(!F&&!Y)return null;
    const scr=el("div",{class:"scr"}),fr=el("div",{class:"fr"},html(CAP),scr);
    const file=()=>{if(!F)return fr.parentNode.remove();const v=el("video",{src:F,playsinline:true,preload:"metadata",controls:true,onplay:hush,onended:()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(v.webkitDisplayingFullscreen)v.webkitExitFullscreen();back()}}),go=el("button",{class:"go","aria-label":"Включить мультик",onclick:()=>{go.remove();track(ID,"film");v.play().catch(()=>{})}},el("i"));scr.replaceChildren(v,go)};
    if(!Y){file();return fr}
    const f=ytFrame(Y);scr.append(f);let ok=false;const bad=()=>{if(f.isConnected)file()};
    setTimeout(()=>{ytPlayer(f,{ready:()=>{ok=true},state:s=>{if(s===1)hush();if(s===0)back();if(s===1&&!f.seen){f.seen=1;track(ID,"film")}},error:bad});setTimeout(()=>ok||bad(),9000)});
    return fr;
  }
  if(!calm){const c=$("#snow"),g=c.getContext("2d"),D=Math.min(devicePixelRatio||1,2);let W,H;const S=Array.from({length:60},()=>({x:Math.random(),y:Math.random(),r:1+Math.random()*2.6,v:.02+Math.random()*.04,p:Math.random()*6})),fit=()=>{W=innerWidth;H=innerHeight;c.width=W*D;c.height=H*D;g.setTransform(D,0,0,D,0,0)};fit();addEventListener("resize",fit);
    requestAnimationFrame(function f(q){const s=q/1000;g.clearRect(0,0,W,H);g.fillStyle="#fff";for(const o of S){g.globalAlpha=.25+o.r/6;g.beginPath();g.arc(o.x*W+Math.sin(s+o.p)*14,((o.y+s*o.v)%1)*(H+20)-10,o.r,0,7);g.fill()}requestAnimationFrame(f)})}
})();
