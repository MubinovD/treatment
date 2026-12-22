(()=>{if(new URLSearchParams(location.search).has("agency"))return; // AI-background progress block for review pages (team only)
const SB="https://ntlgjajvqegubmexstpk.supabase.co/rest/v1/shots",K="sb_publishable_HB2UMlmfWLYxq89P7E3bNg_h6P5PRs3";
const s=document.currentScript,base=s.src.replace(/pgbar\.js.*$/,"");
const anc=document.querySelector("p.intro")||document.querySelector("#filters")||document.querySelector("main");
const box=document.createElement("section");box.className="pgblk";
const st=document.createElement("style");st.textContent=`.pgblk{margin:16px 0 0;padding:14px 16px;background:#171a1e;border-radius:12px}
.pgblk .r{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.pgblk .t{font-size:15px}.pgblk .t b{font-size:22px;font-weight:500;margin-right:4px}.pgblk .pc{color:#8b949e}
.pgblk .sp{flex:1}.pgblk a.bt{border:1px solid #262a30;border-radius:999px;padding:7px 14px;font-size:14px;color:#e9ecef;min-height:38px;display:inline-flex;align-items:center}.pgblk a.bt.acc{background:#f2c230;color:#111;border-color:#f2c230}
.pgblk .b{display:flex;height:10px;border-radius:5px;overflow:hidden;background:#262a30;margin:12px 0 8px}.pgblk .b i{height:100%}
.pgblk .lg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;color:#8b949e}.pgblk .lg i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}.pgblk .lg b{color:#e9ecef;font-weight:400;margin-left:4px}`;
document.head.appendChild(st);anc.before(box);
const L=[["done","Сдали","#3fb950"],["fix","Вносятся правки","#e3a72f"],["wip","В процессе","#f2c230"],["todo","Не начинали","#4a5059"]];
const VL=[["done","Сдали","#3fb950"],["fix","Вносятся правки","#e3a72f"],["wip","Генерится","#f2c230"],["todo","Не начинали","#4a5059"]];
function draw(rows){const D=(window.PG_SHOTS||[]).map(d=>({...d,...(rows["pg:"+d.c]||{})})).filter(x=>x.bg);
  const n=D.length,c=k=>D.filter(x=>(x.st||"todo")===k).length,v=k=>D.filter(x=>(x.vst||"todo")===k).length,pct=n?Math.round(100*c("done")/n):0;
  box.innerHTML=`<div class="r"><span class="t">Кадры: <b>${c("done")}</b> из ${n} ИИ-фонов сдали <span class="pc">${pct}%</span></span><span class="sp"></span><a class="bt" href="${base}../ai-review-add/">+ Итерация</a><a class="bt" href="${base}">Все шоты</a><a class="bt acc" href="${base}edit/">Настроить статусы</a></div>
  <div class="b">${L.map(([k,,col])=>`<i style="width:${n?100*c(k)/n:0}%;background:${col}"></i>`).join("")}</div>
  <div class="lg">${L.map(([k,nm,col])=>`<span><i style="background:${col}"></i>${nm}<b>${c(k)}</b></span>`).join("")}</div>
  <div class="r" style="margin-top:12px"><span class="t">Видео: <b style="font-size:18px">${v("done")}</b> из ${n} сдали <span class="pc">${n?Math.round(100*v("done")/n):0}%</span></span></div>
  <div class="b" style="height:6px;margin:8px 0">${VL.map(([k,,col])=>`<i style="width:${n?100*v(k)/n:0}%;background:${col}"></i>`).join("")}</div>
  <div class="lg">${VL.map(([k,nm,col])=>`<span><i style="background:${col}"></i>${nm}<b>${v(k)}</b></span>`).join("")}</div>`}
const go=()=>{draw({});fetch(SB+"?project_id=eq.mg-ai-progress&select=id,data",{headers:{apikey:K,Authorization:"Bearer "+K},cache:"no-store"}).then(r=>r.json()).then(j=>{const r={};j.forEach(x=>r[x.id]=x.data);draw(r)}).catch(()=>{})};
if(window.PG_SHOTS)go();else{const d=document.createElement("script");d.src=base+"data.js?v="+Date.now();d.onload=go;document.head.appendChild(d)}
setInterval(go,30000);
})();
