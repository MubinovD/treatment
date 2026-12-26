/* Сториборд Ozon: слайдер вариантов и Play на каждом кадре.
   OzonBoard.mount(элемент, "UZ" | "KZ", {base:"путь к папке сториборда/", only:["uz-3a"]})
   Нужны data.js, clips.js и board.css. Описание в HANDOFF.md */
(function(){
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
/* Увеличение кадра */
let lb,last;
const shut=()=>{lb.hidden=true;last&&last.focus()};
const zoom=(src,b)=>{
  if(!lb){lb=el("button","ozb-lb");lb.setAttribute("aria-label","Закрыть");lb.append(new Image());lb.firstChild.alt="";lb.onclick=shut;document.body.append(lb);
    addEventListener("keydown",e=>{if(e.key==="Escape"&&!lb.hidden)shut()})}
  last=b;lb.firstChild.src=src;lb.hidden=false;lb.focus()};
/* Play: ролик грузится по нажатию, играет без звука по кругу, одновременно только один */
let now=null;
function stop(){
  if(!now)return;const p=now;now=null;
  p.cell.classList.remove("on","wait");p.btn.setAttribute("aria-pressed","false");p.btn.lastChild.data="Play";
  p.vid.pause();p.vid.removeAttribute("src");p.vid.load();p.vid.remove()}
function play(cell,btn,src){
  if(now&&now.cell===cell)return stop();
  stop();
  const v=el("video");v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute("muted","");v.setAttribute("playsinline","");v.preload="auto";
  const me=now={cell,btn,vid:v};
  cell.classList.add("wait");btn.setAttribute("aria-pressed","true");btn.lastChild.data="Стоп";
  v.addEventListener("playing",()=>{if(now===me){cell.classList.remove("wait");cell.classList.add("on")}});
  v.addEventListener("error",()=>{if(now===me){stop();btn.lastChild.data="Не загрузилось, ещё раз"}});
  v.src=src;cell.insertBefore(v,btn);
  const p=v.play();p&&p.catch(()=>{if(now===me&&v.paused&&!v.error)stop()});
  seen.observe(cell)}
const seen=new IntersectionObserver(es=>es.forEach(e=>{
  if(!now||now.cell!==e.target)return seen.unobserve(e.target);
  if(e.isIntersecting)now.vid.play().catch(()=>{});else now.vid.pause()}),{threshold:.1});
addEventListener("visibilitychange",()=>{if(now&&!document.hidden)now.vid.play().catch(()=>{})});

function slide(v,base){
  const clips=window.OZON_CLIPS||{},src=clips[v.m]&&base+"v/"+v.m+".mp4?"+clips[v.m];
  const a=el("article","v "+(v.f.length>1?"two":"one")),fr=el("div","fr"),tx=el("div","tx");
  v.f.forEach((f,k)=>{
    const cell=el("div","cell"),z=el("button","z"),i=new Image(),url=base+"f/"+f+".jpg",name=v.c+" "+v.t+(v.f.length>1?", "+(k+1):"");
    i.loading="lazy";i.alt=name;i.src=url;z.setAttribute("aria-label","Увеличить кадр "+name);z.append(i);z.onclick=()=>zoom(url,z);cell.append(z);
    if(src){const b=el("button","pl","Play");b.setAttribute("aria-pressed","false");b.setAttribute("aria-label","Видео: "+name);b.onclick=()=>play(cell,b,src);cell.append(b)}
    fr.append(cell)});
  const l=el("div");l.append(el("p","c",[v.c,v.tc,v.p,v.h].filter(Boolean).join(", ")),el("h2",0,v.t));
  (v.q||[]).forEach(q=>{const g=el("div","q");g.append(el("p","qk",q.k),el("p","qr",q.r));if(q.l)g.append(el("p","ql",q.l));l.append(g)});
  if(v.u)l.append(el("p","u",v.u));
  l.append(el("p","d",v.d));tx.append(l);
  if(v.w||v.s.length||v.i.length){const r=el("div");
    if(v.s.length){const s=el("div","st");v.s.forEach(x=>s.append(el("span",0,x)));r.append(s)}
    if(v.w)r.append(el("p","w",v.w));
    v.i.forEach(p=>{const g=el("figure","pic"),i=new Image();i.loading="lazy";i.alt=p.c;i.src=base+"f/"+p.f+".jpg";i.onclick=()=>zoom(i.src);g.append(i,el("figcaption",0,p.c));r.append(g)});
    tx.append(r)}
  a.append(fr,tx);return a}
function shot(s,base){
  const box=el("section","shot"),tr=el("div","tr");box.id=s.id;s.v.forEach(v=>tr.append(slide(v,base)));
  if(s.v.length>1){
    const bar=el("div","vb"),n=el("span","n"),chips=[];let cur=0;
    const go=k=>tr.scrollTo({left:((k+s.v.length)%s.v.length)*tr.clientWidth,behavior:"smooth"});
    const fit=()=>{tr.style.height=tr.children[cur].offsetHeight+"px"};
    const mark=()=>{chips.forEach((c,k)=>c.setAttribute("aria-pressed",k===cur));[...tr.children].forEach((x,k)=>x.inert=k!==cur);n.textContent="Вариант "+(cur+1)+" из "+s.v.length;fit();
      const c=chips[cur];bar.scrollTo({left:c.offsetLeft-bar.offsetLeft-(bar.clientWidth-c.offsetWidth)/2,behavior:"smooth"})};
    const ar=(t,d,a)=>{const b=el("button","ar",t);b.setAttribute("aria-label",a);b.onclick=()=>go(cur+d);return b};
    s.v.forEach((v,k)=>{const b=el("button","chip",v.t);b.onclick=()=>go(k);chips.push(b)});
    bar.append(ar("←",-1,"Предыдущий вариант"),...chips,ar("→",1,"Следующий вариант"),n);
    tr.addEventListener("scroll",()=>{if(!tr.clientWidth)return;const k=Math.round(tr.scrollLeft/tr.clientWidth);if(k!==cur&&k<s.v.length){if(now&&tr.contains(now.cell))stop();cur=k;mark()}},{passive:true});
    let w=0;const ro=new ResizeObserver(()=>{if(!tr.clientWidth)return;if(tr.clientWidth!==w){w=tr.clientWidth;tr.scrollTo({left:cur*w,behavior:"instant"})}fit()});
    ro.observe(tr);[...tr.children].forEach(x=>ro.observe(x));
    mark();box.append(bar)}
  box.append(tr);return box}
window.OzonBoard={stop,mount(root,country,o={}){
  root.classList.add("ozb");
  window.OZON_BOARD[country].filter(s=>!o.only||o.only.includes(s.id)).forEach(s=>root.append(shot(s,o.base||"")))}};
})();
