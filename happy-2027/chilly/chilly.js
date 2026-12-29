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
  let once=false;
  function open(){if(once)return;once=true;track(ID,"gift");shut.classList.add("open");setTimeout(()=>shut.classList.add("gone"),calm?0:1650);setTimeout(read,calm?0:2050)}

  function read(){
    const P=[["ariel","v",4/5,-3],["nastya","i",16/9,2.5],["ulybka","v",16/9,-2],["svitshot","i",7/4,3.5],["stol","v",16/9,-2.5]];
    const big=(k,v)=>{const d=el("dialog",{id:"big","aria-label":"Просмотр"},v?el("video",{src:k+".mp4",poster:k+".jpg",playsinline:true,autoplay:true,loop:true,controls:true}):el("img",{src:k+".jpg",alt:""}),el("button",{class:"btn",onclick:()=>d.close()},"Закрыть"));if(v)d.firstChild.muted=true;d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>d.remove();document.body.append(d);d.showModal()};
    const pics=P.map(([k,v,r,a])=>{const x=v==="v"&&!calm?el("video",{src:k+".mp4",poster:k+".jpg",playsinline:true,loop:true,preload:"none"}):el("img",{src:k+".jpg",alt:"",loading:"lazy"});if(x.play)x.muted=true;
      return el("button",{style:`--a:${a}deg;--r:${r};--w:${r<1?"min(66vw,270px)":"min(74vw,330px)"}`,"aria-label":"Открыть крупно",onclick:()=>big(k,v==="v")},el("span",{},x))});
    const io=new IntersectionObserver(E=>E.forEach(e=>e.isIntersecting?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.2});
    const film_=screen();
    m.replaceChildren(el("div",{class:"read"},garland(),
      el("section",{class:"let"},el("article",{},el("img",{class:"pp",src:"perec.webp",alt:""}),...[t("h1","l2"),t("p","l3"),t("p","l4"),t("p","l5"),t("p","l6"),t("p","l7",{class:"sig"})].filter(Boolean))),
      film_&&el("section",{class:"film"},t("h2","l8"),film_),
      el("section",{class:"pics"},t("h2","l9"),el("div",{class:"pile"},...pics)),
      el("section",{class:"end"},t("h2","l10"),t("p","l11"),el("a",{class:"btn",href:`https://t.me/${CFG.me}`,target:"_blank",rel:"noopener",onclick:()=>track(ID,"write")},T("l12")),el("img",{class:"tree",src:"../scene/tree.webp",alt:"",loading:"lazy"}),html(HILL),el("button",{class:"again",onclick:()=>scrollTo({top:0,behavior:calm?"auto":"smooth"})},"К письму"))));
    m.querySelectorAll(".pile video").forEach(v=>io.observe(v));scrollTo(0,0);
  }
  // Ролик: YouTube из редактора, а если его нет или он не открылся — файл.
  function screen(){
    const F=film(p),Y=ytOf(p);if(!F&&!Y)return null;
    const scr=el("div",{class:"scr"}),fr=el("div",{class:"fr"},html(CAP),scr);
    const file=()=>{if(!F)return fr.parentNode.remove();const v=el("video",{src:F,playsinline:true,preload:"metadata",controls:true}),go=el("button",{class:"go","aria-label":"Включить мультик",onclick:()=>{go.remove();track(ID,"film");v.play().catch(()=>{})}},el("i"));scr.replaceChildren(v,go)};
    if(!Y){file();return fr}
    const f=ytFrame(Y);scr.append(f);let ok=false;const bad=()=>{if(f.isConnected)file()};
    setTimeout(()=>{ytPlayer(f,{ready:()=>{ok=true},state:s=>{if(s===1&&!f.seen){f.seen=1;track(ID,"film")}},error:bad});setTimeout(()=>ok||bad(),9000)});
    return fr;
  }
  if(!calm){const c=$("#snow"),g=c.getContext("2d"),D=Math.min(devicePixelRatio||1,2);let W,H;const S=Array.from({length:60},()=>({x:Math.random(),y:Math.random(),r:1+Math.random()*2.6,v:.02+Math.random()*.04,p:Math.random()*6})),fit=()=>{W=innerWidth;H=innerHeight;c.width=W*D;c.height=H*D;g.setTransform(D,0,0,D,0,0)};fit();addEventListener("resize",fit);
    requestAnimationFrame(function f(q){const s=q/1000;g.clearRect(0,0,W,H);g.fillStyle="#fff";for(const o of S){g.globalAlpha=.25+o.r/6;g.beginPath();g.arc(o.x*W+Math.sin(s+o.p)*14,((o.y+s*o.v)%1)*(H+20)-10,o.r,0,7);g.fill()}requestAnimationFrame(f)})}
})();
