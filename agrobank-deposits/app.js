(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};

/* ---------- режим: докладчик (?p) или клиент ---------- */
const PDF=/[?&]pdf\b/.test(location.search);if(PDF)document.documentElement.classList.add('pdf');
const PRESENT=/[?&]p\b/.test(location.search)||/#p$/.test(location.hash)||sessionStorage.getItem('agroP')==='1';
if(PRESENT){try{sessionStorage.setItem('agroP','1')}catch(_){}document.body.classList.add('presenter')}
if(/[?&]notitles\b/.test(location.search))document.body.classList.add('notitles');

/* ---------- поп-ап с референсом ---------- */
const refDlg=el('dialog','pop');document.body.append(refDlg);
function openRef(r){refDlg.innerHTML='<button class="x" aria-label="Закрыть">×</button><video src="assets/ref/'+r.v+'.mp4" muted loop playsinline autoplay></video><p>'+r.name+(r.what?'. '+r.what:'')+'</p>';refDlg.showModal();refDlg.querySelector('.x').onclick=()=>refDlg.close()}
refDlg.addEventListener('click',e=>{if(e.target===refDlg)refDlg.close()});refDlg.addEventListener('close',()=>{refDlg.innerHTML=''});
/* превиз и генерация идут синхронно: генерация подстраивается под длину превиза */
function pairSync(box){const[a,b]=box.querySelectorAll('video');if(!a||!b)return;
  const fit=()=>{if(a.duration&&b.duration)b.playbackRate=Math.min(4,Math.max(.25,b.duration/a.duration))};
  a.addEventListener('loadedmetadata',fit);b.addEventListener('loadedmetadata',fit);
  a.addEventListener('timeupdate',()=>{if(!a.duration||!b.duration||b.paused)return;const t=a.currentTime/a.duration*b.duration;if(Math.abs(b.currentTime-t)>.15)b.currentTime=t});}
/* ---------- сториборд из данных ---------- */
const board=$('#board');let flip=false;
const playV=(v,on)=>{if(!v)return;if(on){try{v.currentTime=0}catch(_){}v.play().catch(()=>{})}else v.pause()};
BOARD.forEach(b=>{
  const blk=el('div','blk '+b.kind);
  blk.append(el('div','blk-h','<span class="tagl">'+b.tag+'</span><h3>'+b.title+'</h3>'+(b.sub?'<p>'+b.sub+'</p>':'')));
  b.shots.forEach(s=>{
    const steps=s.s.slice();if(s.pv&&!PRESENT)steps.push('pv:'+s.pv);if(s.ps&&!PRESENT)steps.push('ps:'+s.ps);
    const sh=el('section','shot'+(flip?' flip':'')+(s.dark?' todark':'')+(s.light?' tolight':''));flip=!flip;sh.style.setProperty('--n',steps.some(x=>x.startsWith('scrub:'))?4:steps.length-1);sh.dataset.note='shot:'+s.id;
    const pin=el('div','pin'),fr=el('div','frame'),pts=el('div','pts');
    steps.forEach((x,i)=>{
      let n;
      if(x.startsWith('v:')){const k=x.slice(2);n=el('div','st vid','<img loading="lazy" src="assets/vid/'+k+'.jpg" alt="Кадр '+s.id+', видео"><video src="assets/vid/'+k+'.mp4" muted loop playsinline preload="metadata"></video>');
        if(PRESENT){const mk=el('button','mk');mk.setAttribute('aria-label','Play / Stop');n.append(mk);n.onclick=()=>{const on=n.classList.toggle('playing');playV(n.querySelector('video'),on)}}}
      else if(x.startsWith('scrub:')){const k=x.slice(6);n=el('div','st scrub','<video src="assets/vid/'+k+'.mp4" muted playsinline preload="auto"></video>');}
      else if(x.startsWith('ps:')){const k=x.slice(3);n=el('div','st vid lab','<img loading="lazy" src="assets/vid/ps_'+k+'.jpg" alt="Прешут"><video src="assets/vid/ps_'+k+'.mp4" muted loop playsinline preload="none"></video><span class="vlab">Прешут</span>')}
      else if(x.startsWith('pv:')){const k=x.slice(3);n=el('div','st split on','<video src="assets/vid/pv_'+k+'.mp4" muted loop playsinline preload="none"></video><video src="assets/vid/gen_'+k+'.mp4" muted loop playsinline preload="none"></video>')}
      else if(s.labels){n=el('div','st lab','<img loading="lazy" src="assets/sb/'+x+'.jpg" alt="Кадр '+s.id+', '+s.labels[i]+'"><span class="vlab">'+s.labels[i]+'</span>')}
      else{n=el('img','st');n.loading='lazy';n.src='assets/sb/'+x+'.jpg';n.alt='Кадр '+s.id+', '+s.t}
      fr.append(n);pts.append(el('i'));
    });
    if(steps.length>1)fr.append(pts);
    if(s.pyr){const p=el('div','pyr3d','<div class="pp"><i></i><i></i><i></i><i></i><b></b></div><span>форма пирамиды</span>');fr.append(p);sh._pyr=p}
    if(s.pv){const sp=el('div','split','<video src="assets/vid/pv_'+s.pv+'.mp4" muted loop playsinline preload="none"></video><video src="assets/vid/gen_'+s.pv+'.mp4" muted loop playsinline preload="none"></video>');
      const mk=el('button','mk cam');mk.setAttribute('aria-label','Движение камеры');mk.title='Движение камеры';
      const tog=on=>{fr.classList.toggle('camon',on);sp.querySelectorAll('video').forEach(v=>playV(v,on))};
      mk.onclick=()=>tog(!fr.classList.contains('camon'));sp.onclick=()=>tog(false);sh._camOff=()=>tog(false);sh._camT=mk.onclick;fr.append(sp,mk)}
    if(s.ps){const pw=el('div','psv','<video src="assets/vid/ps_'+s.ps+'.mp4" muted loop playsinline preload="none"></video><span class="vlab">Прешут</span>');
      const pb=el('button','mk pre');pb.setAttribute('aria-label','Прешут');pb.title='Прешут';
      const ptog=on=>{fr.classList.toggle('pson',on);playV(pw.querySelector('video'),on);if(on&&sh._camOff)sh._camOff()};
      pb.onclick=()=>ptog(!fr.classList.contains('pson'));pw.onclick=()=>ptog(false);sh._psOff=()=>ptog(false);sh._psT=pb.onclick;fr.append(pw,pb)}
    fr.addEventListener('click',e=>{if(e.target.closest('.mk,.split,.psv'))return;const cur=fr.querySelector('.st.cur');
      if(cur&&cur.classList.contains('vid')){if(!PRESENT){const v=cur.querySelector('video');if(v.paused)v.play().catch(()=>{});else v.pause()}return}
      if(sh._psT)sh._psT();else if(sh._camT)sh._camT()});
    const paras=d=>(Array.isArray(d)?d:[[0,d]]).map(([f,t])=>'<p data-from="'+f+'">'+t+'</p>').join('');
    const txt=(id,t,d,line,lf)=>'<span class="num">Кадр '+id+'</span><h4>'+t+'</h4>'+paras(d)+(line?'<div class="ln" data-from="'+(lf||0)+'"><b>'+line[0]+'</b><span>'+line[1]+'</span></div>':'');
    const tx=el('div','stxt');const t1=el('div','tv cur',txt(s.id,s.t,s.d,s.line,s.lineFrom));tx.append(t1);
    if(s.ref){const rb=el('button','refbtn','▶ Референс: '+s.ref.name);rb.onclick=()=>openRef(s.ref);t1.append(rb)}
    if(s.alt){const t2=el('div','tv',txt(s.alt.id,s.alt.t,s.alt.d));tx.append(t2);sh._alt=[s.alt.from,t1,t2]}
    if(s.sk){const k=el('img','skbg');k.loading='lazy';k.src='assets/sk/s_'+s.sk+'.jpg';k.alt='';pin.append(k)}
    if(PDF){const src=x=>x.startsWith('v:')?'assets/vid/'+x.slice(2)+'.jpg':x.startsWith('pv:')?'assets/vid/pv_'+x.slice(3)+'.jpg':'assets/sb/'+x+'.jpg';
      const pick=(s.pdf||[0]).map(k=>s.s[k]).filter(x=>x&&!x.startsWith('scrub:'));
      const g=el('div','pdfv n'+pick.length,pick.map((x,k)=>'<figure><img src="'+src(x)+'" alt="">'+(s.labels?'<span class="vlab">'+s.labels[s.pdf[k]]+'</span>':'')+'</figure>').join(''));
      const dt=s.pdfd||(Array.isArray(s.d)?s.d.map(p=>p[1]).join(' '):s.d);
      const tt=el('div','stxt pdft','<span class="num">Кадр '+s.id+'</span><h4>'+s.t+'</h4><p>'+dt+'</p>'+(s.line?'<div class="ln"><b>'+s.line[0]+'</b><span>'+s.line[1]+'</span></div>':''));
      fr.replaceWith?0:0;pin.append(g,tt);sh.append(pin);blk.append(sh)}
    else{pin.append(fr,tx);sh.append(pin);blk.append(sh);}
    fr.querySelectorAll('.split').forEach(pairSync);
    sh._steps=[...fr.querySelectorAll('.st')];sh._pts=[...pts.children];sh._i=-1;sh._scrub=fr.querySelector('.st.scrub video');
    if(sh._scrub){const v=sh._scrub,src=v.getAttribute('src');fetch(src).then(r=>r.blob()).then(bl=>{v.src=URL.createObjectURL(bl);v.load()}).catch(()=>{})}
  });
  board.append(blk);
});
/* аниматик после первой сцены: ?anim1 или <main data-anim="after1"> */
if(/[?&]anim1/.test(location.search)||($('main')&&$('main').dataset.anim==='after1')){
  const an=$('#animatic'),sbc=$('#sb'),first=board.querySelector('.blk');
  if(an&&sbc&&first){const w=el('div','board1');w.append(first);an.before(sbc,w)}}
$$('.shot.static').forEach(sh=>{sh._steps=[...sh.querySelectorAll('.st')];sh._pts=[];sh._i=-1});
const shots=$$('.shot');
function setStep(sh,i){
  if(sh._i===i)return;sh._i=i;
  sh._steps.forEach((n,k)=>{const on=k===i;n.classList.toggle('cur',on);
    if(n.classList.contains('vid')){if(PRESENT){if(!on&&n.classList.contains('playing')){n.classList.remove('playing');playV(n.querySelector('video'),false)}}else playV(n.querySelector('video'),on)}
    if(n.classList.contains('split')&&n.classList.contains('on'))n.querySelectorAll('video').forEach(v=>playV(v,on))});
  if(sh._camOff)sh._camOff();if(sh._psOff)sh._psOff();
  if(sh._pyr)sh._pyr.classList.toggle('on',i===1);
  sh._pts.forEach((p,k)=>p.classList.toggle('cur',k===i));
  if(sh._alt){const[f,a,b]=sh._alt;a.classList.toggle('cur',i<f);b.classList.toggle('cur',i>=f)}
  sh.querySelectorAll('[data-from]').forEach(e=>e.classList.toggle('show',i>=+e.dataset.from));
  sh.querySelectorAll('[data-step]').forEach(e=>e.classList.toggle('cur',i>=+e.dataset.step));
}
const seqs=$$('section.seq');seqs.forEach(sq=>{const k=Math.max(0,...[...sq.querySelectorAll('[data-q],[data-st],[data-qc]')].map(e=>+(e.dataset.q??e.dataset.qc??e.dataset.st.split('-').pop())));sq._k=k;sq._s=-2;sq.style.setProperty('--k',k)});
let GEO=null;function absTop(e){let t=0;while(e){t+=e.offsetTop;e=e.offsetParent}return t}
function geo(){GEO=new Map();[...shots,...seqs].forEach(s=>GEO.set(s,[absTop(s),s.offsetHeight]))}
function rectOf(s){if(!GEO)geo();const g=GEO.get(s);if(!g)return s.getBoundingClientRect();const top=g[0]-scrollY;return{top,bottom:top+g[1],height:g[1]}}
function onScroll(){
  const vh=innerHeight;
  shots.forEach(sh=>{
    const r=rectOf(sh);
    if(r.bottom<-vh||r.top>vh*2){if(sh._i>=0&&r.top>vh*2){sh.classList.remove('on');setStep(sh,-1)}return}
    const th=sh.classList.contains('static')?vh*.92:vh*.55;
    sh.classList.toggle('on',r.top<th&&r.bottom>vh*.3);
    const n=sh._steps.length,span=r.height-vh,p=Math.min(.9999,Math.max(0,-r.top/Math.max(1,span)));
    const si=sh._scrub?(p<.28?0:1):Math.min(n-1,Math.floor(p*n));
    setStep(sh,r.top<th?si:(r.top<vh?0:-1));
    if(sh.classList.contains('tolight')){const dk=1-Math.min(1,Math.max(0,(p-.42)/.4));sh.style.setProperty('--dk',dk.toFixed(3));sh.classList.toggle('dk',dk>.42)}
    if(sh._scrub){const lp=Math.min(1,Math.max(0,(p-.3)/.68)),v=sh._scrub;
      if(v.duration){const t=lp*(v.duration-.05);if(Math.abs(v.currentTime-t)>.03)v.currentTime=t}
      const dk=Math.min(1,Math.max(0,(p-.16)/.3));sh.style.setProperty('--dk',dk.toFixed(3));sh.classList.toggle('dk',dk>.6)}
  });
  seqs.forEach(sq=>{const r=rectOf(sq),k=sq._k,span=Math.max(1,r.height-vh);
    let st;if(r.top>vh*.7)st=-1;else if(r.bottom<0)st=k;else{const p=Math.min(.9999,Math.max(0,-r.top/span));st=Math.min(k,Math.floor(p*(k+1)))}
    if(st===sq._s)return;sq._s=st;
    sq.querySelectorAll('[data-q]').forEach(e=>e.classList.toggle('show',st>=+e.dataset.q));
    sq.querySelectorAll('[data-qc]').forEach(e=>e.classList.toggle('go',st>=+e.dataset.qc));
    sq.querySelectorAll('[data-st]').forEach(e=>{const[a,b]=e.dataset.st.split('-').map(Number);const on=st>=a&&st<=(isNaN(b)?a:b);e.classList.toggle('cur',on);
      e.querySelectorAll('video').forEach(v=>{if(on)v.play().catch(()=>{});else v.pause()})});
    sendNote(true);
  });
  const y=scrollY+vh*.4;let cur=null;navs.forEach(a=>{if((a._top??(a._top=absTop(a._t)))<=y)cur=a});navs.forEach(a=>a.classList.toggle('cur',a===cur));
}

/* ---------- появление блоков и автоплей ---------- */
$$('section,.blk-h').forEach(s=>{[...s.querySelectorAll('[data-r]')].forEach((e,i)=>e.style.setProperty('--i',i))});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.22});
$$('main>section').forEach(s=>io.observe(s));
const vo=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.intersectionRatio>=.8)v.play().catch(()=>{});else if(e.intersectionRatio<.15){v.pause();try{v.currentTime=0}catch(_){}}}),{threshold:[0,.15,.8]});
$$('video[data-auto]').forEach(v=>vo.observe(v));
const bts=$('.bts');if(bts)new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)bts.play().catch(()=>{});else bts.pause()}),{threshold:.05}).observe(bts);

/* ---------- структура ролика по скроллу ---------- */
const mapx=$('.mapx-old');let mxDo=()=>{};
if(mapx){
  const mx=mapx.querySelector('.mx'),draw=mx.querySelector('.draw'),L=draw.getTotalLength();
  draw.style.strokeDasharray=L;draw.style.strokeDashoffset=L;
  const at=(f)=>draw.getPointAtLength(L*f),place=(e,f)=>{const p=at(f);e.style.left=p.x/10+'%';e.style.top=p.y/5.6+'%'};
  const fracX=(x,first)=>{let best=0;for(let k=0;k<=400;k++){const p=at(k/400);if(first?p.x>=x:p.x>=x){best=k/400;break}}return best};
  // positions of things along the path
  let fIn=0;for(let k=0;k<=400;k++){if(at(k/400).y>=330){fIn=k/400;break}}const fOut=1-fIn;
  const f1=fracX(300),f2=fracX(500),f3=fracX(700),fd1=fracX(400),fd2=fracX(600);
  place(mx.querySelector('.gate.in'),fIn);place(mx.querySelector('.gate.out'),fOut);
  const dias=mx.querySelectorAll('.dia');place(dias[0],fd1);place(dias[1],fd2);
  const ev=[[mx.querySelector('.nd.h1'),-1],[mx.querySelector('.cap.cr'),-.5],[mx.querySelector('.gate.in'),fIn],[mx.querySelector('.nd.d1'),f1-.04],[dias[0],fd1],[mx.querySelector('.nd.d2'),f2-.04],[dias[1],fd2],[mx.querySelector('.nd.d3'),f3-.04],[mx.querySelector('.cap.ci'),f3],[mx.querySelector('.gate.out'),fOut],[mx.querySelector('.nd.h2'),.97]];
  mxDo=()=>{const r=mapx.getBoundingClientRect(),span=mapx.offsetHeight-innerHeight;
    const p=Math.min(1,Math.max(0,-r.top/Math.max(1,span)));
    const d=r.top>innerHeight*.5?-2:Math.min(1,Math.max(0,(p-.12)/.72));
    const shown=r.top<=innerHeight*.5;
    draw.style.strokeDashoffset=L*(1-Math.max(0,d));
    mx.classList.toggle('s-i',d>=fIn*.6);
    ev.forEach(([e,f])=>e.classList.toggle('on',shown&&(f<0?(f===-1?true:p>.04):d>=f)));
  };
  addEventListener('resize',mxDo);mxDo();
}
/* ---------- заметки докладчика: отдельное окно ---------- */
let bc=null;try{bc=new BroadcastChannel('agro-notes')}catch(_){}
let curNote='';
function noteKey(){const y=innerHeight*.5;let k='cover';
  $$('main>section[id],.shot[data-note]').forEach(s=>{const r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y)k=s.dataset.note||s.id});return k}
function screenOf(k){const s=document.getElementById(k);if(!s||!s.classList.contains('seq'))return null;
  const items=[...s.querySelectorAll('[data-q],[data-st]')].map(e=>{const q=+(e.dataset.q??e.dataset.st.split('-')[0]);
    let t=e.dataset.say||(e.matches('h2,h3,p,li,.g1,.g2,.g3')?(e.innerText||e.textContent).trim():'');if(!t){const c=e.querySelector('figcaption,b');t='▣ '+(c?c.textContent.trim():(e.querySelector('video')?'видео':'картинка'))}
    return[q,t.replace(/\s+/g,' ')]}).sort((a,b)=>a[0]-b[0]);return{items,step:s._s}}
function sendNote(force){if(!PRESENT||!bc)return;const k=noteKey();const sc=screenOf(k);const sig=k+'|'+(sc?sc.step:'');if(sig!==curNote){curNote=sig;bc.postMessage({key:k,screen:sc})}}
if(PRESENT){
  const b=el('button','chip notesbtn','Заметки ↗');document.body.append(b);
  b.onclick=()=>{window.open('pult.html','agroNotes','width=520,height=760');setTimeout(()=>{curNote='';sendNote()},800)};
  if(bc)bc.onmessage=e=>{const d=e.data||{};if(d.cmd==='hello'){curNote='';bc.postMessage({nav:$$('[data-nav]').map(s=>({id:s.id,label:s.dataset.nav}))});sendNote()}
    if(d.cmd==='goto'){const t=document.getElementById(d.id);if(t)scrollTo({top:t.getBoundingClientRect().top+scrollY,behavior:'smooth'})}
    if(d.cmd==='next'||d.cmd==='prev')dispatchEvent(new KeyboardEvent('keydown',{key:d.cmd==='next'?'ArrowDown':'ArrowUp'}))};
  let _nr=0;addEventListener('scroll',()=>{if(!_nr)_nr=requestAnimationFrame(()=>{_nr=0;sendNote()})},{passive:true});
}
document.querySelectorAll('.astack').forEach(s=>s.addEventListener('click',()=>s.classList.toggle('open')));
/* ---------- навигатор ---------- */
const nav=$('#nav');const navs=$$('[data-nav]').map(s=>{const a=el('a','','<span>'+s.dataset.nav+'</span>');a.href='#'+s.id;a._t=s;nav.append(a);return a});

/* ---------- стрелки листают по фрагментам ---------- */
function stops(){const out=[];
  $$('main>section,.blk-h').forEach(s=>{if(!s.classList.contains('shot')&&!s.classList.contains('seq')){const r=s.getBoundingClientRect();out.push(r.top+scrollY-Math.max(0,(innerHeight-r.height)/2))}});
  seqs.forEach(sq=>{const t=sq.getBoundingClientRect().top+scrollY,k=sq._k,span=sq.offsetHeight-innerHeight;for(let i=0;i<=k;i++)out.push(t+span*(i+.35)/(k+1))});
  shots.forEach(sh=>{const t=sh.getBoundingClientRect().top+scrollY,n=sh._steps.length,span=sh.offsetHeight-innerHeight;for(let i=0;i<n;i++)out.push(t+span*(i+.5)/n)});
  if(mapx){const t=mapx.getBoundingClientRect().top+scrollY,span=mapx.offsetHeight-innerHeight;[.06,.2,.36,.52,.66,.8,.97].forEach(f=>out.push(t+span*f))}
  return out.sort((a,b)=>a-b)}
addEventListener('keydown',e=>{
  if(document.body.classList.contains('locked')||refDlg.open)return;
  const d=(e.key==='ArrowDown'||e.key==='ArrowRight'||e.key==='PageDown'||e.key===' ')?1:(e.key==='ArrowUp'||e.key==='ArrowLeft'||e.key==='PageUp')?-1:0;if(!d)return;
  e.preventDefault();const st=stops(),y=scrollY;const t=d>0?st.find(v=>v>y+8):[...st].reverse().find(v=>v<y-8);
  if(t!=null)scrollTo({top:t,behavior:'smooth'});
});
let _raf=0;const tick=()=>{_raf=0;onScroll()};
addEventListener('scroll',()=>{if(!_raf)_raf=requestAnimationFrame(tick)},{passive:true});
const regeo=()=>{GEO=null;navs.forEach(a=>a._top=null);onScroll()};
addEventListener('resize',regeo);addEventListener('load',regeo);setTimeout(regeo,1500);setTimeout(regeo,4000);
if(window.ResizeObserver)new ResizeObserver(()=>{clearTimeout(window._ro);window._ro=setTimeout(regeo,200)}).observe(document.body);

/* ---------- проверка звука и старт ---------- */
const gate=$('#gate'),aT=$('#aTest'),aL=$('#aLull'),snd=$('#snd'),mute=$('#mute'),cv=$('#coverV');let sound=true;
snd.onclick=()=>{if(!aT.paused){aT.pause();aT.currentTime=0;snd.classList.remove('play');return}
  aT.currentTime=0;aT.play().then(()=>{snd.classList.add('play');$('#sndHint').textContent='Слышно тиканье, музыку и шёпот?'}).catch(()=>{$('#sndHint').textContent='Звук не запустился. Проверьте вкладку и громкость.'})};
aT.onended=()=>snd.classList.remove('play');
function start(withSound){sound=withSound;aT.pause();gate.classList.add('out');document.body.classList.remove('locked');
  cv.play().catch(()=>{});$('#cover').classList.add('in');mute.hidden=false;setSound(sound);onScroll()}
function setSound(on){sound=on;mute.textContent='Звук: '+(on?'вкл':'выкл');mute.setAttribute('aria-pressed',String(!on));aL.volume=.35;if(on&&scrollY<innerHeight*.8)aL.play().catch(()=>{});else aL.pause()}
$('#go').onclick=()=>start(true);$('#goMute').onclick=()=>start(false);
if(PDF){document.querySelectorAll('video').forEach(v=>{const s=v.getAttribute('src')||'';if(s.startsWith('assets/')){const p=s.replace('assets/','assets/poster/').replace(/\.mp4.*$/,'.jpg');const im=document.createElement('img');im.src=p;im.className=v.className+' vposter';im.alt='';v.replaceWith(im)}});const y=$('.yt');if(y)y.innerHTML='<a href="https://youtu.be/gFCuP9PhKjo" class="ytp"><img src="https://i.ytimg.com/vi/gFCuP9PhKjo/maxresdefault.jpg" alt=""><span>▶ youtu.be/gFCuP9PhKjo</span></a>';document.querySelectorAll('.astack').forEach(s=>s.classList.add('open'))}mute.onclick=()=>setSound(!sound);
addEventListener('scroll',()=>{if(!sound)return;if(scrollY>innerHeight*.8){if(!aL.paused)aL.pause()}else if(aL.paused&&!document.body.classList.contains('locked'))aL.play().catch(()=>{})},{passive:true});
start(false);
})();
