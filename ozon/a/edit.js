/* Режим правок: /ozon/?edit. Дамир меняет текст прямо на странице и оставляет комментарии к блокам.
   Хранение: Supabase, таблица shots(id, project_id, data), project_id = ozon-treatment-edit.
   id правки текста:  ozon-tr:t:<ключ>   data {k, orig, html, at}
   id комментария:    ozon-tr:c:<блок>:<время>   data {b, text, at, x}
   Правки видны только в режиме правок. На основную страницу их переносит Claude. */
(function(){
"use strict";
const SBU="https://ntlgjajvqegubmexstpk.supabase.co/rest/v1/shots",KEY="sb_publishable_HB2UMlmfWLYxq89P7E3bNg_h6P5PRs3",PID="ozon-treatment-edit";
const H={apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json"};
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const DB=new Map();let pending=0,bad=false;

const css=el("style");css.textContent=`
#ebar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:90;display:flex;align-items:center;gap:12px;padding:10px 14px 10px 18px;border-radius:99px;background:#0b1f44;color:#fff;font:700 13px/1 MA,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.35);white-space:nowrap}
#ebar b{color:#ffd400}#ebar button{border:0;border-radius:99px;padding:9px 14px;background:#fff;color:#0b1f44;font:700 12px/1 MA,sans-serif}
[data-ek]{outline:2px dashed transparent;outline-offset:6px;border-radius:4px;transition:outline-color .15s;cursor:text}
[data-ek]:hover{outline-color:rgba(255,212,0,.8)}[data-ek]:focus{outline:2px solid #ffd400}
[data-ek].changed{box-shadow:-8px 0 0 -4px #ffd400}
.ecm{position:absolute;right:14px;top:14px;z-index:30;border:0;border-radius:99px;padding:9px 14px;background:#ffd400;color:#1a1400;font:700 12px/1 MA,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25)}
.ecm.has{background:#fff}
.epan{position:absolute;right:14px;top:54px;z-index:31;width:min(360px,calc(100vw - 28px));padding:14px;border-radius:16px;background:#fff;color:#0b1f44;font:500 14px/1.4 MA,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.35);text-align:left}
.epan ul{list-style:none;margin:0 0 10px;padding:0;display:grid;gap:6px}
.epan li{background:#fff5b8;border-radius:8px;padding:8px 10px;display:flex;gap:8px;align-items:flex-start;white-space:pre-wrap}
.epan li span{flex:1}.epan li button{border:0;background:none;color:#7a6500;font-size:16px;line-height:1;padding:0 2px}
.epan textarea{width:100%;min-height:70px;border:1px solid #c9d3e6;border-radius:10px;padding:8px 10px;font:inherit;resize:vertical}
.epan .row{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}
.epan .row button{border:0;border-radius:99px;padding:9px 16px;background:#005bff;color:#fff;font:700 12px/1 MA,sans-serif}
.epan .row button.x{background:#e7ecf6;color:#0b1f44}
`;document.head.append(css);

const bar=el("div");bar.id="ebar";const stat=el("span"),cnt=el("span"),cp=el("button",null,"Скопировать всё для Claude");
bar.append(el("b",null,"Режим правок"),stat,cnt,cp);document.body.append(bar);
function status(){stat.textContent=bad?"не сохранилось, проверь сеть":pending?"сохраняю…":"сохранено";
  let t=0,c=0;for(const [id,d] of DB){if(id.startsWith("ozon-tr:t:")&&d.html!==d.orig)t++;if(id.startsWith("ozon-tr:c:")&&!d.x)c++}
  cnt.textContent="текст: "+t+" · комментарии: "+c}
async function save(id,data){DB.set(id,data);pending++;status();
  try{const r=await fetch(SBU+"?on_conflict=id",{method:"POST",headers:{...H,Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify([{id,project_id:PID,data}])});bad=!r.ok}catch(e){bad=true}
  pending--;status()}
const clean=h=>h.replace(/<(?!\/?(b|strong|br)\b)[^>]*>/gi,"").replace(/&nbsp;/g," ").trim();

/* ---- текст ---- */
function editable(e,key){
  if(e.dataset.ek) return;e.dataset.ek=key;
  const id="ozon-tr:t:"+key,orig=clean(e.innerHTML),sv=DB.get(id);
  if(sv&&sv.html!=null&&sv.html!==orig){e.innerHTML=sv.html;e.classList.add("changed")}
  e.contentEditable="true";e.spellcheck=false;
  e.addEventListener("click",ev=>ev.stopPropagation());
  e.addEventListener("keydown",ev=>{if(ev.key==="Escape")e.blur()});
  e.addEventListener("paste",ev=>{ev.preventDefault();document.execCommand("insertText",false,(ev.clipboardData||window.clipboardData).getData("text/plain"))});
  e.addEventListener("blur",()=>{const now=clean(e.innerHTML),was=(DB.get(id)||{}).html;
    if(now===(was==null?orig:was)) return;
    e.classList.toggle("changed",now!==orig);save(id,{k:key,orig,html:now,at:new Date().toISOString()})});
}
function scanStatic(){
  for(const sec of $$("[data-nav]")){
    let i=0;
    for(const e of $$("p,.lbl,.sub,.lyr b,.lyr span,.wp b,#vg b,.stk2 b,.stk2 span,.stk2 small,#cover .k,.yt",sec)){
      if(e.closest("[data-board]")||e.closest(".epan")) continue;
      if(e.matches("p")&&e.querySelector("a.go")) {i++;continue}
      editable(e,sec.id+":"+(i++));
    }
  }
}
function scanShot(st){
  const vi=st.vi;let i=0;
  for(const e of $$("h3,p,.stk,.q,.pic span",st.txt)) editable(e,"sb:"+st.shot.id+":"+vi+":"+(i++));
}

/* ---- комментарии к блокам ---- */
let open=null;
function block(host,bid,label){
  if(host.dataset.eb) return;host.dataset.eb=bid;
  if(getComputedStyle(host).position==="static") host.style.position="relative";
  const btn=el("button","ecm");host.append(btn);
  const list=()=>[...DB].filter(([id,d])=>id.startsWith("ozon-tr:c:"+bid+":")&&!d.x).sort((a,b)=>a[1].at<b[1].at?-1:1);
  const paint=()=>{const n=list().length;btn.textContent=n?"Комментарии: "+n:"Комментарий";btn.classList.toggle("has",!!n)};
  paint();
  btn.onclick=ev=>{ev.stopPropagation();if(open){open.remove();const same=open._b===bid;open=null;if(same) return}
    const pan=el("div","epan");pan._b=bid;pan.addEventListener("click",e=>e.stopPropagation());
    pan.append(el("div",null,label));const ul=el("ul");pan.append(ul);
    const fill=()=>{ul.replaceChildren();for(const [id,d] of list()){const li=el("li");li.append(el("span",null,d.text));
      const x=el("button",null,"×");x.title="Убрать";x.onclick=()=>{save(id,{...d,x:true});fill();paint()};li.append(x);ul.append(li)}};
    fill();
    const ta=el("textarea");ta.placeholder="Что поправить в этом блоке";const row=el("div","row"),no=el("button","x","Закрыть"),ok=el("button",null,"Сохранить");
    ok.onclick=()=>{const v=ta.value.trim();if(!v) return;const at=new Date().toISOString();save("ozon-tr:c:"+bid+":"+Date.now(),{b:bid,label,text:v,at});ta.value="";fill();paint()};
    no.onclick=()=>{pan.remove();open=null};
    ta.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key==="Enter")ok.click()});
    row.append(no,ok);pan.append(ta,row);host.append(pan);open=pan;ta.focus()};
}
function scanBlocks(){
  for(const sec of $$("[data-nav]")){
    if(sec.classList.contains("sbwrap")){block(sec.querySelector(".title-screen"),sec.id,sec.dataset.nav);continue}
    const host=sec.classList.contains("scene")?sec.querySelector(".pin"):sec;
    block(host,sec.id,sec.dataset.nav);
  }
  for(const st of (window.OZT&&OZT.boards)||[]){
    const v=st.shot.v[0];block(st.sec.querySelector(".pin,.flow"),"sb:"+st.shot.id,"Сториборд, кадр "+v.c+(v.t?" «"+v.t+"»":""));
  }
}

/* ---- текстом для чата ---- */
cp.onclick=async()=>{
  const out=["Правки с treatment.mubinov.uz/ozon/?edit",""];
  for(const [id,d] of DB){if(id.startsWith("ozon-tr:t:")&&d.html!==d.orig) out.push("ТЕКСТ ["+d.k+"]","было: "+d.orig,"стало: "+d.html,"")}
  for(const [id,d] of DB){if(id.startsWith("ozon-tr:c:")&&!d.x) out.push("КОММЕНТ ["+(d.label||d.b)+"]: "+d.text,"")}
  try{await navigator.clipboard.writeText(out.join("\n"));cp.textContent="Скопировано"}catch(e){cp.textContent="Не скопировалось"}
  setTimeout(()=>cp.textContent="Скопировать всё для Claude",1600)};

(async function(){
  try{const r=await fetch(SBU+"?project_id=eq."+PID+"&select=id,data",{headers:H,cache:"no-store"});
    if(r.ok) for(const row of await r.json()) DB.set(row.id,row.data);else bad=true}catch(e){bad=true}
  scanStatic();
  for(const st of (window.OZT&&OZT.boards)||[]) scanShot(st);
  if(window.OZT) OZT.onShot=scanShot;
  scanBlocks();status();
})();
})();
