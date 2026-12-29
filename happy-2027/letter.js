// Письмо на личной странице: конверт → нажатие → лист, слова появляются постепенно, под них тихая музыка.
// Если у человека есть голос (p.voice {k,r,e,t}), слова идут за голосом: t — секунда каждого слова, без t — равномерно.
// Чилийское письмо живёт отдельно, в chilly/chilly.js.
function mail(p,h,text,ready){
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,LOUD=.4,UNDER=.15;
  const load=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}),music=load("chilly/muzyka.mp3"),voice=p.voice?load(voiceUrl(p.voice)):null;music.catch(()=>{});if(voice)voice.catch(()=>{});
  let ac,master,mg,vs=null,vbuf=null,vbad=false,quiet=false,muted=false,dead=false,opened=false,words=[],fin=false;
  const seal=el("div",{class:"seal0"},el("h1",{},say(p,"m0")),el("button",{class:"env","aria-label":"Открыть письмо",onclick:open},
    el("span",{class:"e-back"}),el("span",{class:"e-sheet"},"С Новым годом!"),el("span",{class:"e-pock"}),el("span",{class:"e-addr"},"Кому: "+(hi(p)||p.name.replace(/^[^\p{L}]+/u,"")),el("br"),"От кого: Дамир"),el("span",{class:"e-flap"},el("i")),el("span",{class:"e-wax"},el("i"))),el("p",{class:"tap"},say(p,"m1")));
  const paper=el("div",{class:"paper",onclick:finish},h,text);
  const snd=el("button",{class:"snd",hidden:true,"aria-label":"Выключить звук",onclick:()=>{muted=!muted;ramp(master,muted?0:1,.25);snd.classList.toggle("off",muted);snd.setAttribute("aria-label",muted?"Включить звук":"Выключить звук")}});
  snd.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/><path class="on" d="M15.500 9q2 3 0 6M18 6.500q4 5.500 0 11"/><path class="no" d="M16 9.500l5 5M21 9.500l-5 5"/></svg>';
  const ramp=(g,v,s)=>{if(!g)return;const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(v,t+s)};
  const vis=()=>{if(ac)document.hidden?ac.suspend():ac.resume()},wake=()=>{if(ac&&ac.state!=="running"&&!document.hidden)ac.resume()};
  // Вызывается прямо в нажатии на конверт: иначе Safari не даст звук.
  function sound(){
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
    try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch{}
    try{ac=new A();ac.resume();const z=ac.createBufferSource();z.buffer=ac.createBuffer(1,1,22050);z.connect(ac.destination);z.start();master=ac.createGain();master.connect(ac.destination);mg=ac.createGain();mg.gain.value=0;mg.connect(master)}catch{ac=null;return}
    music.then(b=>dead?null:ac.decodeAudioData(b)).then(b=>{if(!b||dead)return;const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(mg);s.start();if(!quiet){ramp(mg,vs?UNDER:LOUD,2.5);snd.hidden=false}}).catch(()=>{});
    if(voice)voice.then(b=>ac.decodeAudioData(b)).then(b=>{vbuf=b}).catch(()=>{vbad=true});
    document.addEventListener("visibilitychange",vis);addEventListener("pointerdown",wake);
  }
  const show=n=>{for(;words.length&&words[0][1]<=n;)words.shift()[0].classList.add("on");if(!words.length&&opened&&!fin){fin=true;ready()}};
  function finish(){if(opened)show(1e9)}
  function open(){
    if(opened)return;sound();seal.classList.add("opn");
    // Слова видны только после раскрытия, но место занимают сразу: лист и сцена не прыгают.
    let at=0;for(const n of[h,text]){n.replaceChildren(...n.textContent.split(/(\s+)/).map(w=>{if(!w.trim())return w;const s=el("span",{class:"w"},w);words.push([s,at]);at+=w.length+1+(/[.!?]\)?$/.test(w)?9:/[,)]$/.test(w)?4:0);return s}));at+=8}
    setTimeout(()=>{if(dead)return;seal.hidden=true;paper.parentNode.classList.add("read");opened=true;if(calm)return finish();
      let k=0;setTimeout(function wait(){if(dead||fin)return;voice&&ac&&!vbuf&&!vbad&&k++<60?setTimeout(wait,100):write(at)},900)},calm?0:1500);
  }
  function write(at){
    let t0=performance.now(),dur=at/21,a0=0;
    if(ac&&ac.state==="running"&&vbuf&&!quiet){const v=vs=ac.createBufferSource();v.buffer=vbuf;v.connect(master);v.onended=()=>{if(vs===v){vs=null;finish();if(!quiet&&!dead)ramp(mg,LOUD,2.5)}};ramp(mg,UNDER,.8);v.start();a0=ac.currentTime;t0=null;dur=vbuf.duration;const W=p.voice.t;if(W&&W.length===words.length){words.forEach((w,i)=>{w[1]=W[i]});at=dur}}
    (function step(now){if(dead||!words.length)return;show((t0===null?ac.currentTime-a0:(now-t0)/1e3)/dur*at+.01);requestAnimationFrame(step)})(performance.now());
  }
  const mute=()=>{quiet=true;snd.hidden=true;if(vs){try{vs.stop()}catch{}vs=null}if(ac)ramp(mg,0,.4)};
  return{seal,paper,snd,
    hush(){mute();finish()}, // пошёл мультик
    back(){quiet=false;if(ac){ramp(mg,LOUD,3);snd.hidden=false}},
    close(){if(dead)return;mute();dead=true;document.removeEventListener("visibilitychange",vis);removeEventListener("pointerdown",wake);const c=ac;if(c)setTimeout(()=>c.close().catch(()=>{}),600)}};
}
