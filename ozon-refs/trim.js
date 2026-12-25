// Фрагменты: начало, конец, просмотр по кругу и GIF. Хранятся рядом с таймкодами: {v,t,e,k,n}
window.TrimInit=o=>{
const E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),$=(s,r=document)=>r.querySelector(s);
const r1=x=>Math.round(x*10)/10,tc=s=>{s=r1(s);const m=Math.floor(s/60),q=(s-m*60).toFixed(1);return m+':'+(q.length<4?'0':'')+q},ru=x=>r1(x).toFixed(1).replace('.',',');
const parse=s=>{const m=String(s).trim().replace(',','.').match(/^(?:(\d+):)?(\d{1,3}(?:\.\d+)?)$/);return m?(+m[1]||0)*60+ +m[2]:null};
const MIN=.2,MAX=15,W=480,FPS=12;
document.head.insertAdjacentHTML('beforeend',`<style>
.mk.fr{grid-template-columns:78px auto minmax(0,1fr) auto 44px}.gb{min-height:44px;padding:0 13px;border:1px solid var(--line);border-radius:8px;background:none;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;font-variant-numeric:tabular-nums}
.mk.fr.cur .go{color:var(--ink)}.mk.fr .go{white-space:nowrap}
.n.fg{grid-template-columns:auto auto 76px minmax(0,1fr)}
.tr{scroll-margin:80px 0 24px;margin-top:12px;padding:14px;border-radius:12px;background:var(--soft)}
.ts{position:relative;height:54px;margin:0 12px;touch-action:none;cursor:pointer}.tf{position:absolute;inset:0;display:flex;border-radius:4px;overflow:hidden}.tf i{flex:1;background-repeat:no-repeat}
.dm{position:absolute;top:0;bottom:0;background:light-dark(#fffc,#0b0f1acc);pointer-events:none}
.rg{position:absolute;top:-3px;bottom:-3px;border-block:3px solid var(--pink);cursor:grab;touch-action:none}
.hd{position:absolute;top:-3px;bottom:-3px;width:14px;padding:0;border:0;background:var(--pink);cursor:ew-resize;touch-action:none}.hd::before{content:"";position:absolute;inset:0 -8px}.hd::after{content:"";position:absolute;left:6px;top:18px;bottom:18px;width:2px;background:#fff}.hd.a{border-radius:6px 0 0 6px;transform:translateX(-14px)}.hd.b{border-radius:0 6px 6px 0}
.ph{position:absolute;top:-6px;bottom:-6px;width:2px;background:var(--ink);pointer-events:none}
.tc{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px;font-size:14px}.tc button{min-height:44px;padding:0 13px;border:1px solid var(--line);border-radius:8px;background:var(--bg);font-size:14px;font-weight:500;cursor:pointer}.tc input{width:76px;min-height:44px;padding:0 8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);font-size:16px;text-align:center;font-variant-numeric:tabular-nums}
.tc .gb{background:var(--blue);border-color:var(--blue);color:#fff}.tc .ok{margin-left:auto}.tc span{color:var(--mut);font-variant-numeric:tabular-nums}.gb:disabled{opacity:.7;cursor:default}
.mv.ed .hit,.mv.ed .sc{display:none}
.c,.row>div{container-type:inline-size}@container(max-width:560px){.n.fg{grid-template-columns:auto 1fr 76px}.n.fg textarea{grid-column:1/-1}.mk.fr{grid-template-columns:64px minmax(0,1fr) auto 40px}.mk.fr input{grid-column:1/-1;grid-row:2}.mk.fr .go{text-align:left}}
</style>`);
let cur=null,dls=null,busy=false;(async()=>{try{dls=await window.claude?.use?.('downloads')}catch(e){}})();
const idx=(id,k)=>o.marks(id).findIndex(m=>m.k===k);
const put=(id,k,p)=>{const l=o.marks(id).map(m=>({...m})),i=idx(id,k);if(i<0)return;Object.assign(l[i],p);o.save(id,{marks:l,...o.extra},1);o.paint(id);mark()};
const mark=()=>{document.querySelectorAll('.mk.fr').forEach(r=>r.classList.toggle('cur',!!cur&&r.dataset.k===cur.k))};
const close=()=>{if(!cur)return;const c=cur;cur=null;cancelAnimationFrame(c.raf);c.v.pause();c.el.remove();$('.mv',c.a).classList.remove('ed','live');mark()};
const at=(v,t)=>{if(v.readyState)v.currentTime=t;else{v.addEventListener('loadedmetadata',()=>{v.currentTime=t},{once:true});v.preload='metadata';v.load()}};
const open=(id,k,go)=>{close();const m=o.marks(id)[idx(id,k)],a=$('#c-'+id);if(!m||!a)return;const v=$('video',a),mv=$('.mv',a);if(!v)return;if(mv.dataset.sp!==m.v)o.sw(a,m.v);
const D=o.DU[m.v]||v.duration||30,n=12,el=document.createElement('div');el.className='tr';
el.innerHTML=`<div class="ts"><div class="tf">${Array.from({length:n},(_,i)=>`<i style="${o.bg(m.v,(i+.5)/n)}"></i>`).join('')}</div><div class="dm" style="left:0"></div><div class="dm" style="right:0"></div><div class="rg"></div><button class="hd a" role="slider" aria-label="Начало фрагмента" aria-valuemin="0" aria-valuemax="${D}"></button><button class="hd b" role="slider" aria-label="Конец фрагмента" aria-valuemin="0" aria-valuemax="${D}"></button><div class="ph"></div></div>
<div class="tc"><button data-t="a">Начало здесь</button><input class="ia" aria-label="Начало"><span>–</span><input class="ib" aria-label="Конец"><button data-t="b">Конец здесь</button><span class="len"></span></div>
<div class="tc"><button data-t="play">Смотреть по кругу</button><button class="gb" data-t="gif">Скачать GIF</button><button class="ok" data-t="ok">Готово</button></div>`;
$('.ms',a).after(el);mv.classList.add('ed','live');
const c=cur={id,k,a,v,el,D,s:m.t,e:m.e,loop:false,raf:0,m};
const draw=()=>{const p=x=>x/D*100+'%';$('.hd.a',el).style.left=p(c.s);$('.hd.b',el).style.left=p(c.e);$('.rg',el).style.left=p(c.s);$('.rg',el).style.width=(c.e-c.s)/D*100+'%';const d=el.querySelectorAll('.dm');d[0].style.width=p(c.s);d[1].style.width=(D-c.e)/D*100+'%';
for(const[q,x]of[['a',c.s],['b',c.e]]){const h=$('.hd.'+q,el);h.setAttribute('aria-valuenow',r1(x));h.setAttribute('aria-valuetext',tc(x));const i=$('.i'+q,el);if(document.activeElement!==i)i.value=tc(x)}$('.len',el).textContent=ru(c.e-c.s)+' с'};
const set=(s,e)=>{c.s=r1(Math.max(0,Math.min(s,D-MIN)));c.e=r1(Math.min(D,Math.max(e,c.s+MIN)));draw()},keep=()=>put(id,k,{t:c.s,e:c.e});
c.draw=draw;c.set=set;c.keep=keep;
const tick=()=>{if(cur!==c)return;const t=v.currentTime;$('.ph',el).style.left=Math.min(100,t/D*100)+'%';if(c.loop&&!v.paused&&(t>=c.e||t<c.s-.3))v.currentTime=c.s;$('[data-t=play]',el).textContent=c.loop&&!v.paused?'Пауза':'Смотреть по кругу';c.raf=requestAnimationFrame(tick)};
const X=x=>{const b=$('.ts',el).getBoundingClientRect();return Math.max(0,Math.min(1,(x-b.left)/b.width))*D};
const drag=(h,f)=>h.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();e.stopPropagation();h.focus?.();h.setPointerCapture(e.pointerId);v.pause();c.loop=false;const x0=X(e.clientX),s0=c.s,e0=c.e;let mvd=false;const mo=q=>{mvd=true;f(X(q.clientX)-x0,s0,e0)};const up=()=>{h.removeEventListener('pointermove',mo);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);if(mvd)keep()};h.addEventListener('pointermove',mo);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)});
drag($('.hd.a',el),(d,s,e)=>{set(Math.min(s+d,e-MIN),e);at(v,c.s)});drag($('.hd.b',el),(d,s,e)=>{set(s,Math.max(e+d,s+MIN));at(v,Math.min(c.e,D-.05))});
drag($('.rg',el),(d,s,e)=>{const l=e-s,q=Math.max(0,Math.min(D-l,s+d));set(q,q+l);at(v,c.s)});
$('.ts',el).addEventListener('pointerdown',e=>{if(e.target.closest('.hd,.rg'))return;c.loop=false;at(v,X(e.clientX))});
el.addEventListener('keydown',e=>{const h=e.target.closest('.hd');if(h&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();const d=(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?1:.1);if(h.classList.contains('a')){set(Math.min(c.s+d,c.e-MIN),c.e);at(v,c.s)}else{set(c.s,c.e+d);at(v,c.e)}keep()}if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur()});
el.addEventListener('input',e=>e.stopPropagation());
el.addEventListener('change',e=>{const x=parse(e.target.value);e.target.blur();if(x===null){draw();o.st('Время в виде 0:12.4');return}if(e.target.classList.contains('ia')){set(x,x<c.e?c.e:x+3);at(v,c.s)}else{if(x<=c.s)o.st('Конец должен быть позже начала');else{set(c.s,x);at(v,c.e)}}draw();keep()});
draw();tick();mark();at(v,c.s);requestAnimationFrame(()=>el.scrollIntoView({block:'nearest'}));if(go){c.loop=true;v.play().catch(()=>{})}};
const add=id=>{const a=$('#c-'+id),v=$('video',a),sp=$('.mv',a).dataset.sp,D=o.DU[sp]||v.duration||30,s=r1(Math.max(0,Math.min(v.currentTime||0,D-1))),k=Date.now().toString(36)+Math.random().toString(36).slice(2,5);const l=o.marks(id).slice();l.push({v:sp,t:s,e:r1(Math.min(D,s+3)),k,n:''});l.sort((x,y)=>x.v===y.v?x.t-y.t:x.v<y.v?-1:1);o.save(id,{marks:l,...o.extra},1);o.paint(id);open(id,k,false);o.st('Фрагмент создан, тяните края')};
const grab=async(m,prog)=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=`v/${m.v}.mp4`;
const ev=(n,ms=15000)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error(n)),ms);v.addEventListener(n,()=>{clearTimeout(t);ok()},{once:true});v.addEventListener('error',()=>{clearTimeout(t);no(new Error('video'))},{once:true})});
await ev('loadeddata');const h=Math.round(W*v.videoHeight/v.videoWidth/2)*2,cv=document.createElement('canvas');cv.width=W;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
const n=Math.max(2,Math.round((m.e-m.t)*FPS)),fr=[];for(let i=0;i<n;i++){const t=Math.min(m.t+i/FPS,v.duration-.02);if(Math.abs(v.currentTime-t)>.001){const w=ev('seeked');v.currentTime=t;await w}x.drawImage(v,0,0,W,h);fr.push(x.getImageData(0,0,W,h).data);prog(i/n*.6)}
v.removeAttribute('src');v.load();
const pick=[...new Set(Array.from({length:8},(_,i)=>Math.floor(i*(n-1)/7)))],smp=new Uint8ClampedArray(pick.length*Math.floor(W*h/3)*4);let q=0;for(const p of pick)for(let i=0;i+3<fr[p].length&&q<smp.length;i+=12){smp.set(fr[p].subarray(i,i+4),q);q+=4}
const pal=GE.quant(smp.subarray(0,q),256,{format:'rgb565'}),g=GE.enc(),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(z=>(z-7.5)*.55);
for(let i=0;i<n;i++){const d=fr[i];for(let y=0,j=0;y<h;y++)for(let X=0;X<W;X++,j+=4){const z=B[(y&3)*4+(X&3)];d[j]+=z;d[j+1]+=z;d[j+2]+=z}
const cs=Math.round((i+1)*100/FPS)-Math.round(i*100/FPS);g.writeFrame(GE.apply(d,pal,'rgb565'),W,h,{palette:i?undefined:pal,delay:cs*10,repeat:0});fr[i]=null;prog(.6+i/n*.4);if(i%3===0)await new Promise(r=>setTimeout(r))}
g.finish();return new Blob([g.bytes()],{type:'image/gif'})};
const gif=async(id,k)=>{const m=o.marks(id)[idx(id,k)];if(!m)return;if(busy){o.st('Дождитесь предыдущей GIF');return}if(m.e-m.t>MAX){o.st('GIF до 15 секунд, сократите фрагмент');return}busy=true;
const bs=()=>[...document.querySelectorAll(`.mk.fr[data-k="${k}"] .gb`),...(cur&&cur.k===k?[$('.tr .gb',cur.a)]:[])],pr=f=>bs().forEach(b=>{b.disabled=true;b.textContent='GIF '+Math.round(f*100)+' %'});
try{pr(0);const bl=await grab(m,pr),nm=(o.title(id).replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40)||id)+'_'+[m.t,m.e].map(x=>tc(x).replace(':','m').replace('.','-')).join('_')+'.gif';
if(dls)await dls.save({filename:nm,data:bl});else{const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=nm;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
o.st(`GIF готова, ${(bl.size/1048576).toFixed(1).replace('.',',')} МБ`)}catch(e){o.st(e&&e.code==='declined'?'GIF не сохранена':'GIF не получилась, фрагмент сохранён')}
busy=false;bs().forEach(b=>{b.disabled=false;b.textContent=b.closest('.tr')?'Скачать GIF':'GIF'})};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const w=b.closest('[data-id]');
if('frag'in b.dataset){e.stopPropagation();add(w.dataset.id);return}
const p=b.closest('.tr');if(p&&cur){e.stopPropagation();const c=cur,x=b.dataset.t;if(x==='a'){const t=c.v.currentTime;c.set(t,t<c.e-MIN?c.e:t+3);c.keep()}else if(x==='b'){const t=c.v.currentTime;if(t<=c.s+MIN)o.st('Конец должен быть позже начала');else{c.set(c.s,t);c.keep()}}else if(x==='play'){if(c.loop&&!c.v.paused){c.v.pause()}else{c.loop=true;at(c.v,c.s);c.v.play().catch(()=>{})}}else if(x==='gif')gif(c.id,c.k);else if(x==='ok')close();return}
const r=b.closest('.mk.fr');if(!r)return;const id=w.dataset.id,k=r.dataset.k;if(b.classList.contains('x')){if(cur&&cur.k===k)close();return}
e.stopPropagation();if(b.classList.contains('gb')){gif(id,k);return}if(b.closest('.row'))o.jump(id);open(id,k,true)},true);
document.addEventListener('click',e=>{if(cur&&e.target.closest('.tabs button'))close()},true);
return{tc,btn:'<button data-frag>+ Фрагмент</button>',label:m=>m.e?tc(m.t)+'–'+tc(m.e):null,row:(m,i,th)=>`<div class="mk fr${cur&&cur.k===m.k?' cur':''}" data-i="${i}" data-k="${E(m.k)}"><button class="th" style="${th}" aria-label="Открыть фрагмент ${tc(m.t)}–${tc(m.e)}"></button><button class="go">${tc(m.t)}–${tc(m.e)}</button><input value="${E(m.n||'')}" placeholder="Что здесь берём" aria-label="Что берём во фрагменте ${tc(m.t)}–${tc(m.e)}"><button class="gb">GIF</button><button class="x" aria-label="Удалить фрагмент ${tc(m.t)}–${tc(m.e)}">×</button></div>`}};
