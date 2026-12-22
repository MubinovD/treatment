/* Каталог для первой итерации: статичных страниц нет, всё из базы. */
window.RV_STATIC={prev:[],pv:AIR.pv||[],byCode:Object.fromEntries(AIR.shots.map(x=>[x.c,{pv:x.pv||"",l:x.l}])),lastStatic:0};
