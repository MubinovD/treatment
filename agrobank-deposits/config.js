/* Собрано из ai.config.json командой kit.py config. Руками не править. */
window.AIR={
 "prefix": "agrodep-ai",
 "name": "Агробанк",
 "full": "Агробанк. Депозиты",
 "agency": "Synthesis",
 "teamLabel": "Дамир",
 "quick": [
  "Дамир"
 ],
 "people": [
  [
   "Дамир",
   [
    "damir",
    "mubinovs"
   ]
  ],
  [
   "Synthesis",
   [
    "agency",
    "агентство",
    "синтезис"
   ]
  ]
 ],
 "groups": [
  [
   "D",
   "Дом"
  ],
  [
   "R",
   "Рахматбой"
  ],
  [
   "T",
   "Трейдер"
  ],
  [
   "A",
   "Авторынок"
  ]
 ],
 "shots": [
  {
   "c": "K04",
   "l": "Кадр 04 · Рахматбой",
   "short": "Кадр 04",
   "s": "R",
   "bg": true,
   "st": "wip",
   "vst": "wip",
   "keys": [
    "kadr04",
    "kadr 04",
    "K04"
   ]
  },
  {
   "c": "K05",
   "l": "Кадр 05 · Рахматбой, пара",
   "short": "Кадр 05",
   "s": "R",
   "bg": true,
   "st": "wip",
   "vst": "wip",
   "keys": [
    "kadr05",
    "kadr 05",
    "K05"
   ]
  },
  {
   "c": "K08",
   "l": "Кадр 08 · Трейдер, пара",
   "short": "Кадр 08",
   "s": "T",
   "bg": true,
   "st": "wip",
   "vst": "wip",
   "keys": [
    "kadr08",
    "kadr 08",
    "K08"
   ]
  },
  {
   "c": "K09",
   "l": "Кадр 09 · Трейдер",
   "short": "Кадр 09",
   "s": "T",
   "bg": true,
   "st": "wip",
   "vst": "wip",
   "keys": [
    "kadr09",
    "kadr 09",
    "K09"
   ]
  }
 ],
 "pv": [],
 "picks": {},
 "sb": "https://ntlgjajvqegubmexstpk.supabase.co",
 "key": "sb_publishable_HB2UMlmfWLYxq89P7E3bNg_h6P5PRs3"
};
AIR.norm=n=>"_"+String(n).replace(/\.[a-z0-9]+$/i,"").replace(/\s*\(\d+\)$/,"").toLowerCase().replace(/[^a-z0-9а-яё]+/gi,"_")+"_";
AIR.hit=n=>{const s=AIR.norm(n);let b=null;AIR.shots.forEach(x=>(x.keys||[x.c]).forEach(k=>{const q="_"+k.toLowerCase().replace(/[^a-z0-9а-яё]+/gi,"_").replace(/^_|_$/g,"")+"_",i=s.indexOf(q);if(i>=0&&(!b||q.length>b.q.length))b={x,q,i}}));return b};
AIR.match=n=>{const b=AIR.hit(n);return b&&b.x};
AIR.variant=n=>{const s=AIR.norm(n),b=AIR.hit(n);return (b?s.slice(b.i+b.q.length):s).replace(/_+/g," ").trim()||"v1"};
