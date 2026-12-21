(()=>{if(new URLSearchParams(location.search).has("agency"))return; // compact AI-background progress for other pages
const SB="https://ntlgjajvqegubmexstpk.supabase.co/rest/v1/shots",K="sb_publishable_HB2UMlmfWLYxq89P7E3bNg_h6P5PRs3";
const s=document.currentScript,base=s.src.replace(/pgbar\.js.*$/,"");
const host=document.querySelector("header.top .wrap");if(!host)return;
const a=document.createElement("a");a.href=base;a.className="pgmini";a.title="Прогресс ИИ-фонов";
const st=document.createElement("style");st.textContent=".pgmini{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:inherit;border:1px solid #262a30;border-radius:999px;padding:6px 12px;min-height:36px;white-space:nowrap}.pgmini .b{display:flex;width:90px;height:6px;border-radius:3px;overflow:hidden;background:#262a30}.pgmini .b i{height:100%}";
document.head.appendChild(st);const sp=host.querySelector(".sp");sp?sp.after(a):host.appendChild(a);
function draw(rows){const D=(window.PG_SHOTS||[]).map(d=>({...d,...(rows["pg:"+d.c]||{})})).filter(x=>x.bg);
  const n=D.length,c=k=>D.filter(x=>(x.st||"todo")===k).length,col={done:"#3fb950",fix:"#e3a72f",wip:"#f2c230",todo:"#4a5059"};
  a.innerHTML=`ИИ-фоны ${c("done")}/${n}<span class="b">${["done","fix","wip","todo"].map(k=>`<i style="width:${n?100*c(k)/n:0}%;background:${col[k]}"></i>`).join("")}</span>`}
const go=()=>{draw({});fetch(SB+"?project_id=eq.mg-ai-progress&select=id,data",{headers:{apikey:K,Authorization:"Bearer "+K},cache:"no-store"}).then(r=>r.json()).then(j=>{const r={};j.forEach(x=>r[x.id]=x.data);draw(r)}).catch(()=>{})};
if(window.PG_SHOTS)go();else{const d=document.createElement("script");d.src=base+"data.js?v="+Date.now();d.onload=go;document.head.appendChild(d)}
})();
