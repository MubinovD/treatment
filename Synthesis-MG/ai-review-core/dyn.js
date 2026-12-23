/* Feed loader: builds window.RV_FEED (all iterations, newest first) from the static catalog of iterations 1–7
   (iters-static.js) and the iterations stored in Supabase (project mg-ai-iters), then starts rv.js.
   ?n=N opens the feed at iteration N; ?agency hides iterations that were never sent to the agency. */
(async()=>{
const SB="https://ntlgjajvqegubmexstpk.supabase.co/rest/v1/shots",K="sb_publishable_HB2UMlmfWLYxq89P7E3bNg_h6P5PRs3",AG_FROM=6;
const me=document.currentScript,core=me.src.replace(/dyn\.js.*$/,"");
const q=new URLSearchParams(location.search),AG=q.has("agency"),SUM=document.body.dataset.page==="summary";
let N=parseInt(q.get("n"),10)||0;
const S=window.RV_STATIC||{prev:[],pv:[]},IT={};
(window.RV_ITERS||[]).forEach(x=>{IT[x.n]={n:x.n,pid:x.pid,date:x.date,title:x.title,intro:"",items:x.items.map(m=>({...m,u:core+"../"+x.src+"/img/"+m.id+".jpg",ut:core+"../"+x.src+"/t/"+m.id+".jpg"}))}});
let rows=[],fail=false;
const get=async(pid="mg-ai-iters")=>{const r=await fetch(SB+"?project_id=eq."+pid+"&select=id,data&limit=5000",{headers:{apikey:K,Authorization:"Bearer "+K},cache:"no-store"});if(!r.ok)throw 0;return(await r.json()).map(x=>x.data).filter(d=>d&&!d.del)};
try{rows=await get()}catch(e){try{rows=await get()}catch(e){fail=true}}
/* approved shots: nobody has to comment on them any more, so they are not carried over */
window.RV_DONE={still:{},vid:{}};if(!SUM)try{(await get("mg-ai-progress")).forEach(d=>{if(d.st==="done")RV_DONE.still[d.c]=1;if(d.vst==="done")RV_DONE.vid[d.c]=1})}catch(e){}
const imgs=rows.filter(d=>d.kind==="it-img");
rows.filter(d=>d.kind==="it-meta").forEach(d=>{const x=IT[d.n]||(IT[d.n]={n:d.n,pid:"mg-ai-review-r"+d.n,items:[]});if(d.title)x.title=d.title;x.date=x.date||d.date;x.intro=d.intro||""});
const item=d=>{const o={id:d.id,g:d.g,var:d.var,w:d.w,h:d.h,u:d.u,ut:d.ut,code:d.code};
  ["prev","prevName","prevRef","pv","check","addT","vid","dur","fps","aud"].forEach(k=>{if(d[k]!=null&&d[k]!=="")o[k]=d[k]});return o};
imgs.sort((a,b)=>(a.ord||0)-(b.ord||0)).forEach(d=>{const x=IT[d.n]||(IT[d.n]={n:d.n,pid:"mg-ai-review-r"+d.n,title:"",date:"",items:[]});x.items.push(item(d))});
let F=Object.values(IT).filter(x=>x.items.length&&(!AG||x.n>=AG_FROM)).sort((a,b)=>b.n-a.n);
F.forEach(x=>{x.items=x.items.filter(m=>m.addT).sort((a,b)=>b.addT-a.addT).concat(x.items.filter(m=>!m.addT))});
const top=F.length?F[0].n:0;window.RV_START=N||top;window.RV_MISS=N&&!F.some(x=>x.n===N)?N:0;if(window.RV_MISS)window.RV_START=top;
if(SUM)F=F.filter(x=>x.n===window.RV_START);
window.RV_FEED=F;window.RV_FAIL=fail;
window.RV_PREV=imgs.filter(d=>!AG||d.n>=AG_FROM).sort((a,b)=>b.n-a.n).map(d=>({id:d.id,g:d.g,var:d.var,w:d.w,h:d.h,u:d.u,ut:d.ut,src:"dyn-"+d.n,it:d.n,code:d.code})).concat(S.prev.filter(c=>!AG||c.it>=AG_FROM));
window.RV_PV=S.pv;
if(SUM){const x=F[0];if(x){const t="итерация "+x.n+(x.title?" · "+x.title:"");const sm=document.querySelector("h1 small");if(sm)sm.textContent=t;document.title="MG — сводка, "+t;
  const h=document.querySelector(".sum-head h1");if(h)h.textContent="MG Uzbekistan — AI-кадры, "+t+": итог отбора";
  document.querySelectorAll('header a[href^="../"]').forEach(a=>a.href="../?n="+x.n+(AG?"&agency":""))}}
const s=document.createElement("script");s.src=core+"rv.js?v="+(window.RV_V||Date.now());document.body.appendChild(s);
})();
