/* Loader for review pages: merges iterations added through ai-review-add (Supabase project <prefix>-iters)
   into the page, then starts the shared engine rv.js. Works for static pages (window.RV_IMGS already set)
   and for the generic page ai-review-n/?n=N. */
(async()=>{
const AIR=window.AIR,SB=AIR.sb+"/rest/v1/shots",K=AIR.key;
const me=document.currentScript,core=me.src.replace(/dyn\.js.*$/,"");
const q=new URLSearchParams(location.search),N=+(window.RV_N||q.get("n")||0);
const S=window.RV_STATIC||{prev:[],pv:[]};
let rows=[];
try{const r=await fetch(SB+"?project_id=eq."+AIR.prefix+"-iters&select=id,data",{headers:{apikey:K,Authorization:"Bearer "+K},cache:"no-store"});if(r.ok)rows=(await r.json()).map(x=>x.data).filter(d=>d&&!d.del)}catch(e){}
const metas=rows.filter(d=>d.kind==="it-meta"),imgs=rows.filter(d=>d.kind==="it-img");
const meta=metas.find(d=>d.n===N);
const mine=imgs.filter(d=>d.n===N).sort((a,b)=>(a.addT||0)-(b.addT||0)||(a.ord||0)-(b.ord||0));
const item=d=>{const o={id:d.id,g:d.g,var:d.var,w:d.w,h:d.h,u:d.u,ut:d.ut,code:d.code};
  ["prev","prevName","prevRef","pv","check","addT","vid"].forEach(k=>{if(d[k]!=null&&d[k]!=="")o[k]=d[k]});return o};
window.RV_IMGS=(window.RV_IMGS||[]).concat(mine.map(item));
const dynPrev=imgs.filter(d=>d.n<N||!N).sort((a,b)=>b.n-a.n).map(d=>({id:d.id,g:d.g,var:d.var,w:d.w,h:d.h,u:d.u,ut:d.ut,src:"dyn-"+d.n,it:d.n,code:d.code}));
window.RV_PREV=window.RV_PREV?dynPrev.concat(window.RV_PREV):dynPrev.concat(S.prev);
window.RV_PV=window.RV_PV||S.pv;
if(N){window.RV_PID=window.RV_PID||AIR.prefix+"-review-r"+N;window.RV_KEY=window.RV_KEY||AIR.prefix+".rv"+N}
const ttl=meta&&meta.title?" · "+meta.title:"";
if(N){const sm=document.querySelector("h1 small");if(sm)sm.textContent="итерация "+N+ttl;document.title=AIR.name+" — AI-кадры, итерация "+N+ttl}
if(!window.RV_STATIC_PAGE){
  const it=document.querySelector("p.intro");
  if(it){if(!meta&&!mine.length)it.innerHTML="Итерации "+N+" нет. Проверьте ссылку.";
    else it.textContent=(meta&&meta.intro)||("Итерация "+N+(meta&&meta.date?" ("+meta.date+")":"")+": "+mine.length+" "+(mine.length%10===1&&mine.length%100!==11?"кадр":[2,3,4].includes(mine.length%10)&&![12,13,14].includes(mine.length%100)?"кадра":"кадров")+". Под каждым — «Композит» для сравнения с превизом и прошлой версией, ниже комментарии к прошлой версии.")}
  document.querySelectorAll('a[href^="summary"]').forEach(a=>a.href="summary/?n="+N+(q.has("agency")?"&agency":""));
}
const s=document.createElement("script");s.src=core+"rv.js?v="+(window.RV_V||Date.now());document.body.appendChild(s);
})();
