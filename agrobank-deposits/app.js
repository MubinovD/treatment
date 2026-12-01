(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};

/* ---------- попап с видео ---------- */
const dlg=el('dialog','pop');document.body.append(dlg);
function pop(list){dlg.innerHTML='<button class="x" aria-label="Закрыть">×</button><div class="pv n'+list.length+'">'+list.map(v=>'<div><video src="'+v[0]+'" muted loop playsinline autoplay></video>'+(v[1]?'<span>'+v[1]+'</span>':'')+'</div>').join('')+'</div>';dlg.showModal();dlg.querySelector('.x').onclick=()=>dlg.close()}
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});dlg.addEventListener('close',()=>{dlg.innerHTML=''});
/* ---------- сториборд из данных ---------- */
const board=$('#board');let flip=false;
BOARD.forEach(b=>{
  const blk=el('div','blk '+b.kind);
  blk.append(el('div','blk-h','<span class="tagl">'+(b.kind==='real'?'Реальность':b.kind==='dream'?'Воображение':'Переход')+'</span><h3>'+b.block+'</h3><p>'+b.note+'</p>'));
  b.shots.forEach(s=>{
    const steps=s.s.slice();
    const sh=el('section','shot'+(flip?' flip':''));flip=!flip;sh.style.setProperty('--n',steps.length-1);
    const pin=el('div','pin'),fr=el('div','frame'),pts=el('div','pts');
    steps.forEach((x,i)=>{
      let n;
      if(x.startsWith('p:')){const k=x.slice(2);n=el('button','st play','<img loading="lazy" src="assets/vid/'+k+'.jpg" alt="Кадр '+s.id+', видео"><span>▶ Смотреть видео</span>');n.onclick=()=>pop([['assets/vid/'+k+'.mp4','']])}
      else{n=el('img','st');n.loading='lazy';n.src='assets/sb/'+x+'.jpg';n.alt='Кадр '+s.id+', '+s.t}
      fr.append(n);pts.append(el('i','',x.startsWith('p:')?'▶':'ABCDEF'[i]));
    });
    if(steps.length>1)fr.append(pts);
    if(s.sk){const k=el('div','sk');const im=el('img');im.loading='lazy';im.src='assets/sk/s_'+s.sk+'.jpg';im.alt='Скетч режиссёра';k.append(im);fr.append(k)}
    const tx=el('div','stxt','<span class="num">Кадр '+s.id+'</span><h4>'+s.t+'</h4><p>'+s.d+'</p>'+(s.line?'<div class="ln"><b>'+s.line[0]+'</b><span>'+s.line[1]+'</span></div>':''));
    if(s.pv){const bt=el('button','cam','▶ Движение камеры: превиз и генерация');bt.onclick=()=>pop([['assets/vid/pv_'+s.pv+'.mp4','Превиз'],['assets/vid/gen_'+s.pv+'.mp4','Генерация']]);tx.append(bt)}
    pin.append(fr,tx);sh.append(pin);blk.append(sh);
    sh._steps=[...fr.querySelectorAll('.st')];sh._pts=[...pts.children];sh._i=-1;
  });
  board.append(blk);
});
$$('.shot.static').forEach(sh=>{sh._steps=[...sh.querySelectorAll('.st')];sh._pts=[];sh._i=-1});
const shots=$$('.shot');
function setStep(sh,i){
  if(sh._i===i)return;sh._i=i;
  sh._steps.forEach((n,k)=>n.classList.toggle('cur',k===i));
  sh._pts.forEach((p,k)=>p.classList.toggle('cur',k===i));
  sh.querySelectorAll('[data-step]').forEach(e=>e.classList.toggle('cur',i>=+e.dataset.step));
}
function onScroll(){
  const vh=innerHeight;
  shots.forEach(sh=>{
    const r=sh.getBoundingClientRect();
    if(r.bottom<-vh||r.top>vh*2){if(sh._i>=0&&r.top>vh*2){sh.classList.remove('on');setStep(sh,-1)}return}
    sh.classList.toggle('on',r.top<vh*.55&&r.bottom>vh*.3);
    const n=sh._steps.length,span=r.height-vh,p=Math.min(.9999,Math.max(0,-r.top/Math.max(1,span)));
    setStep(sh,r.top<vh*.55?Math.min(n-1,Math.floor(p*n)):-1);
  });
  const y=scrollY+vh*.4;let cur=null;navs.forEach(a=>{if(a._t.offsetTop<=y)cur=a});navs.forEach(a=>a.classList.toggle('cur',a===cur));
}

/* ---------- появление блоков и автоплей ---------- */
$$('section,.blk-h').forEach(s=>{[...s.querySelectorAll('[data-r]')].forEach((e,i)=>e.style.setProperty('--i',i))});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.22});
$$('main>section').forEach(s=>io.observe(s));
const vo=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.intersectionRatio>=.8)v.play().catch(()=>{});else if(e.intersectionRatio<.15){v.pause();try{v.currentTime=0}catch(_){}}}),{threshold:[0,.15,.8]});
$$('video[data-auto]').forEach(v=>vo.observe(v));
const bts=$('.bts');if(bts)new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)bts.play().catch(()=>{});else bts.pause()}),{threshold:.05}).observe(bts);

/* ---------- навигатор ---------- */
const nav=$('#nav');const navs=$$('[data-nav]').map(s=>{const a=el('a','','<span>'+s.dataset.nav+'</span>');a.href='#'+s.id;a._t=s;nav.append(a);return a});

/* ---------- стрелки листают по фрагментам ---------- */
function stops(){const out=[];
  $$('main>section,.blk-h').forEach(s=>{if(!s.classList.contains('shot')){const r=s.getBoundingClientRect();out.push(r.top+scrollY-Math.max(0,(innerHeight-r.height)/2))}});
  shots.forEach(sh=>{const t=sh.getBoundingClientRect().top+scrollY,n=sh._steps.length,span=sh.offsetHeight-innerHeight;for(let i=0;i<n;i++)out.push(t+span*(i+.5)/n)});
  return out.sort((a,b)=>a-b)}
addEventListener('keydown',e=>{
  if(document.body.classList.contains('locked')||dlg.open)return;
  const d=(e.key==='ArrowDown'||e.key==='ArrowRight'||e.key==='PageDown'||e.key===' ')?1:(e.key==='ArrowUp'||e.key==='ArrowLeft'||e.key==='PageUp')?-1:0;if(!d)return;
  e.preventDefault();const st=stops(),y=scrollY;const t=d>0?st.find(v=>v>y+8):[...st].reverse().find(v=>v<y-8);
  if(t!=null)scrollTo({top:t,behavior:'smooth'});
});
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);

/* ---------- проверка звука и старт ---------- */
const gate=$('#gate'),aT=$('#aTest'),aL=$('#aLull'),snd=$('#snd'),mute=$('#mute'),cv=$('#coverV');let sound=true;
snd.onclick=()=>{if(!aT.paused){aT.pause();aT.currentTime=0;snd.classList.remove('play');return}
  aT.currentTime=0;aT.play().then(()=>{snd.classList.add('play');$('#sndHint').textContent='Слышно тиканье, музыку и шёпот?'}).catch(()=>{$('#sndHint').textContent='Звук не запустился. Проверьте вкладку и громкость.'})};
aT.onended=()=>snd.classList.remove('play');
function start(withSound){sound=withSound;aT.pause();gate.classList.add('out');document.body.classList.remove('locked');
  cv.play().catch(()=>{});$('#cover').classList.add('in');mute.hidden=false;setSound(sound);onScroll()}
function setSound(on){sound=on;mute.textContent='Звук: '+(on?'вкл':'выкл');mute.setAttribute('aria-pressed',String(!on));aL.volume=.35;if(on&&scrollY<innerHeight*.8)aL.play().catch(()=>{});else aL.pause()}
$('#go').onclick=()=>start(true);$('#goMute').onclick=()=>start(false);mute.onclick=()=>setSound(!sound);
addEventListener('scroll',()=>{if(!sound)return;if(scrollY>innerHeight*.8){if(!aL.paused)aL.pause()}else if(aL.paused&&!document.body.classList.contains('locked'))aL.play().catch(()=>{})},{passive:true});
if(location.hash==='#skip'||/[?&]skip/.test(location.search))start(false);
})();
