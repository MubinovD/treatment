// Слайд-шоу после нажатия на подарок: лучшие фото ложатся стопкой в такт музыке, потом надпись и страница с фото.
// Музыка gift.mp3: 120 ударов в минуту, такт 2 с, финальный аккорд после 14-й секунды.
const FINAL=14,LAST=3,FULL=[0,2,3,4,6,7,8,10,11,12];
// Лучшие: главное, лайки, остальное поровну по всей подборке. Фото с сомнением «тот ли человек» не берём.
function best(p,n=FULL.length){
  const like=new Set(p.like||[]),uns=new Set(p.uns||[]),A=p.it.filter(i=>i.k===p.top||like.has(i.k)).slice(0,n),R=p.it.filter(i=>!A.includes(i)&&!uns.has(i.k)),m=Math.min(n-A.length,R.length);
  for(let j=0;j<m;j++)A.push(R[Math.floor(j*R.length/m)]);
  return A.length?A:p.it.slice(0,n);
}
let warm=null; // всё для показа грузится, пока человек смотрит открытие
function warmShow(p){
  if(warm)return warm;const L=best(p),au=new Audio("gift.mp3");au.preload="auto";
  return warm={au,L:L.map(i=>{(new Image).src=thumb(i);const big=new Image;big.src=view(i);return{i,big}})};
}
function show(p,done){
  // При «Уменьшении движения» показ тоже идёт, только фото появляются без падения (intro.css).
  const{au,L}=warmShow(p),at=L.length>7?FULL.slice(0,L.length):L.map((_,n)=>n*2),end=L.length>7?FINAL:L.length*2,off=FINAL-end;
  const pile=el("div",{class:"pile"}),cap=el("div",{class:"cap"},el("h1",{},say(p,"s1")),el("p",{},say(p,"s2")));
  const snd=el("button",{"aria-pressed":"false",onclick:()=>{au.muted=!au.muted;snd.textContent=au.muted?"Включить звук":"Выключить звук"}},"Выключить звук");
  const box=el("div",{class:"show",role:"dialog","aria-modal":"true","aria-label":"Слайд-шоу"},pile,cap,el("div",{class:"ctl"},snd,el("button",{onclick:stop},"Пропустить")));
  let n=0,on=true,capped=false,t0=performance.now(),live=false,sync=null,lastA=-1,lastT=0,gone=0;
  au.muted=false;const seek=()=>{try{au.currentTime=off}catch{}};au.readyState?seek():au.addEventListener("loadedmetadata",seek,{once:true});
  au.play().then(()=>{live=true}).catch(()=>{snd.hidden=true});
  function put({i,big}){
    const r=i.w/i.h,W=innerWidth*.84,H=innerHeight*.62,w=Math.min(W,H*r),a=n===0?-1.5:[4,-5,2.5,-3,5.5,-2,3,-4.5,1.5][(n-1)%9];
    pile.append(el("img",{src:big.complete&&big.naturalWidth?big.src:thumb(i),alt:"",style:`width:${w}px;height:${w/r}px;--a:${a}deg;--x:${n%2?1:-1}`}));
  }
  function stop(){if(!on)return;on=false;document.removeEventListener("visibilitychange",hid);au.pause();warm=null;document.body.style.overflow="";done();box.classList.add("out");setTimeout(()=>box.remove(),450)}
  // Человек отвлёкся на другое приложение: ставим на паузу и продолжаем, когда вернётся.
  const hid=()=>{if(document.hidden){gone=performance.now();au.pause()}else if(gone){t0+=performance.now()-gone;gone=0;if(live)au.play().catch(()=>{});lastA=-1}};
  function tick(now){
    if(!on)return;if(gone)return requestAnimationFrame(tick);if(live&&!au.seeking&&sync===null)sync=Math.abs(au.currentTime-off)<1; // не перемоталось — идём по часам
    // Музыка застряла на загрузке — показ не ждёт её, идёт по часам.
    if(sync&&!au.paused){if(au.currentTime!==lastA){lastA=au.currentTime;lastT=now}else if(now-lastT>400)sync=false}
    if(sync&&!au.paused)t0=now-(au.currentTime-off)*1e3;const t=(now-t0)/1e3;
    // Карточка падает 0,3 с, поэтому выходит чуть раньше доли и ложится точно в неё.
    while(n<L.length&&t>=at[n]-(n?.28:0)){put(L[n]);n++}
    // На финальный аккорд сверху снова ложится главное фото.
    if(!capped&&t>=end-.1){capped=true;if(L.length>1)pile.append(pile.firstChild);box.classList.add("fin")}
    if(t>=end+LAST)return stop();requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange",hid);document.body.style.overflow="hidden";document.body.append(box);requestAnimationFrame(tick);
}
