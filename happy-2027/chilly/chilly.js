// Письмо для Chilly Production: конверт → письмо → мультик → карточки со съёмок. Тексты и ролик правятся в редакторе.
(async()=>{
  const ID="chillyletter",m=$("#m"),calm=matchMedia("(prefers-reduced-motion:reduce)").matches,fl=loadFilms();
  let p;try{p=(await rows(`id=eq.bkp:${ID}&project_id=eq.${CFG.people}&select=data`))[0];await fl}catch{}
  if(!p||p.del)return m.replaceChildren(el("p",{class:"msg"},"Письмо не открылось. Обновите страницу чуть позже."));
  track(ID,"open");const T=k=>say(p,k),t=(n,k,a={})=>T(k)&&el(n,a,T(k));
  const HILL='<svg class="hill" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60Q180 0 420 44T820 30T1000 50V200H0z" fill="#dfe9ee"/><path d="M0 104Q240 50 520 92T1000 84V200H0z" fill="#f6fafb"/></svg>';
  const CAP='<svg class="cap" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 34Q8 8 60 10Q240-4 500 6T940 8Q992 8 996 34Q990 52 968 40Q940 28 916 40Q886 58 856 38Q800 24 752 36Q716 60 682 36Q600 22 520 34Q476 56 436 34Q360 24 300 36Q262 62 226 36Q170 26 128 38Q96 58 66 38Q34 30 22 44Q6 50 4 34z" fill="#fff"/></svg>';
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
  const LOUD=.42,UNDER=.17;let ac,master,mg,gap,vs=null,onAir=false,muted=false,vbuf=null,vbad=false;
  const ramp=(g,v,s)=>{if(!g)return;const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(v,t+s)};
  // Шутка про рекламу: p.voice.q=[с,по] — секунды голоса, на которых музыка обрывается и возвращается.
  const mute=(q,T)=>{gap.gain.cancelScheduledValues(0);gap.gain.setValueAtTime(1,ac.currentTime);if(q)for(const[s,a,b]of[[q[0],1,0],[q[1],0,1]]){gap.gain.setValueAtTime(a,T+s);gap.gain.linearRampToValueAtTime(b,T+s+.012)}};
  // Вызывается прямо в нажатии на конверт: иначе Safari не даст звук.
  function sound(){
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
    try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch{}
    try{ac=new A();ac.resume();const z=ac.createBufferSource();z.buffer=ac.createBuffer(1,1,22050);z.connect(ac.destination);z.start();
      master=ac.createGain();master.connect(ac.destination);mg=ac.createGain();mg.gain.value=0;gap=ac.createGain();mg.connect(gap);gap.connect(master)}catch{ac=null;return}
    music.then(b=>ac.decodeAudioData(b)).then(b=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(mg);s.start();if(!onAir)ramp(mg,vs?UNDER:LOUD,2.5);btn.hidden=false}).catch(()=>{});
    if(voice)voice.then(b=>ac.decodeAudioData(b)).then(b=>{vbuf=b}).catch(()=>{vbad=true});
    document.addEventListener("visibilitychange",()=>document.hidden?ac.suspend():ac.resume());
    addEventListener("pointerdown",()=>{if(ac.state!=="running")ac.resume()});
  }
  const btn=el("button",{class:"snd",hidden:true,onclick:()=>{muted=!muted;ramp(master,muted?0:1,.25);btn.classList.toggle("off",muted);btn.setAttribute("aria-label",muted?"Включить звук":"Выключить звук")},"aria-label":"Выключить звук"},html('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/><path class="on" d="M15.500 9q2 3 0 6M18 6.500q4 5.500 0 11"/><path class="no" d="M16 9.500l5 5M21 9.500l-5 5"/></svg>'));document.body.append(btn);
  const hush=()=>{if(onAir)return;onAir=true;finish();if(vs){try{vs.stop()}catch{}vs=null}if(ac)ramp(mg,0,.5),mute();btn.hidden=true};
  const back=()=>{onAir=false;if(ac){ramp(mg,LOUD,3);btn.hidden=false}const n=$(".hint");if(n&&n.hidden){n.hidden=false;n.scrollIntoView({block:"nearest",behavior:calm?"auto":"smooth"})}};

  // Текст письма проявляется по словам: за голосом, если он есть, иначе в темпе спокойного чтения.
  let words=[],finish=()=>{};
  function write(box){
    let at=0;for(const n of box.querySelectorAll("h1,p")){const L=n.textContent.split(/(\s+)/);n.replaceChildren(...L.map(w=>{if(!w.trim())return w;const s=el("span",{class:"w"},w);words.push([s,at]);at+=w.length+1+(/[.!?]\)?$/.test(w)?9:/[,)]$/.test(w)?4:0);return s}));at+=8}
    const show=n=>{for(;words.length&&words[0][1]<=n;)words.shift()[0].classList.add("on")};
    finish=()=>show(1e9);if(calm)finish();
    let follow=true,last=0;const stop=()=>{follow=false};for(const e of["wheel","touchmove","keydown"])addEventListener(e,stop,{passive:true,once:true});
    const go=()=>{if(onAir)return;
      let t0=performance.now(),dur=at/21;
      if(ac&&ac.state==="running"&&vbuf&&!onAir){vs=ac.createBufferSource();vs.buffer=vbuf;vs.connect(master);const v=vs;v.onended=()=>{if(vs===v){vs=null;finish();if(!onAir)ramp(mg,LOUD,2.5)}};ramp(mg,UNDER,.8);{const T=ac.currentTime+.02;v.start(T);mute(p.voice.q,T)}dur=vbuf.duration;t0=null;const W=p.voice.t;if(W&&W.length===words.length){words.forEach((w,i)=>{w[1]=W[i]});at=dur}}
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

  const write_=()=>tgLink("btn",T("l12"),()=>track(ID,"write"));
  function read(){
    const P=[["ariel","v",4/5,-3],["nastya","i",16/9,2.5],["ulybka","v",16/9,-2],["svitshot","i",7/4,3.5],["stol","v",16/9,-2.5]];
    const big=(k,v)=>{const d=el("dialog",{id:"big","aria-label":"Просмотр"},v?el("video",{src:k+".mp4",poster:k+".jpg",playsinline:true,autoplay:true,loop:true,controls:true}):el("img",{src:k+".jpg",alt:""}),el("button",{class:"btn",onclick:()=>d.close()},"Закрыть"));if(v)d.firstChild.muted=true;d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>d.remove();document.body.append(d);d.showModal()};
    const pics=P.map(([k,v,r,a])=>{const x=v==="v"&&!calm?el("video",{src:k+".mp4",poster:k+".jpg",playsinline:true,loop:true,preload:"none"}):el("img",{src:k+".jpg",alt:"",loading:"lazy"});if(x.play)x.muted=true;
      return el("button",{style:`--a:${a}deg;--r:${r};--w:${r<1?"min(66vw,270px)":"min(74vw,330px)"}`,"aria-label":"Открыть крупно",onclick:()=>big(k,v==="v")},el("span",{},x))});
    const io=new IntersectionObserver(E=>E.forEach(e=>e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.2});
    const film_=screen();
    m.replaceChildren(el("div",{class:"read"},garland(),
      el("section",{class:"let"},el("article",{},el("img",{class:"pp",src:"perec.webp",alt:""}),...[t("h1","l2"),t("p","l3"),t("p","l4"),t("p","l5"),t("p","l6"),t("p","l7",{class:"sig"})].filter(Boolean))),
      film_&&el("section",{class:"film"},t("h2","l8"),film_,T("l13")&&el("div",{class:"hint",hidden:true},el("p",{},T("l13")),write_())),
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
