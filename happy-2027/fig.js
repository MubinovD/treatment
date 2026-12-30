// Живые герои у ёлки: одна картинка, а двигается сеткой (WebGL). Дышат, моргают, поворачивают голову, у каждого своё движение.
// Координаты в долях картинки. h — головы [центр, радиусы, шея], b — детали [центр, радиусы, ось, градусы, период, тип], e — глаза.
const FIGS={
 pasha:{h:[[.36,.08,.3,.19,.39,.19]],b:[[.88,.12,.27,.16,.78,.18,7,2.4,"w"]],e:[[.361,.0945,.025,.0068],[.4535,.091,.021,.0066]]},
 damir:{h:[[.5,.1,.42,.2,.55,.21]],e:[[.4555,.1125,.041,.0098],[.604,.11,.039,.0095]]},
 miya:{h:[[.47,.09,.3,.19,.5,.2]],b:[[.16,.73,.25,.17,.19,.61,5,2.6]],e:[[.434,.106,.033,.0072],[.562,.103,.036,.0072]]},
 ashat:{h:[[.42,.1,.3,.19,.4,.2]],b:[[.65,.36,.5,.22,.3,.45,1.6,3.4]],e:[[.3925,.102,.031,.0062],[.5,.101,.026,.0062]]},
 ilya:{h:[[.38,.1,.28,.19,.38,.22]],b:[[.62,.4,.46,.26,.33,.46,1.8,3.2]],e:[[.3655,.1155,.029,.0072],[.466,.1145,.026,.0072]]},
 luiza:{h:[[.31,.1,.24,.18,.31,.22]],b:[[.6,.6,.27,.24,.56,.39,3.5,3]],e:[[.274,.1345,.029,.0085],[.3715,.1325,.03,.0085]]},
 oskar:{h:[[.53,.23,.3,.15,.55,.31]],b:[[.42,.05,.55,.13,.24,.22,2.4,3.6]],e:[[.4875,.2445,.034,.0072],[.607,.243,.032,.007]]},
 hasan:{h:[[.76,.17,.26,.12,.76,.26]],b:[[.34,.05,.46,.12,.34,.05,2,2.8,"d"]],e:[[.72,.169,.02,.0125],[.671,.1455,.013,.007]]},
 munisa:{h:[[.47,.11,.42,.2,.48,.25]],b:[[.36,.42,.2,.14,.2,.5,2.5,3.8]],e:[[.411,.146,.049,.0098],[.576,.1415,.043,.01]],no:1},
 odil:{h:[[.54,.1,.38,.17,.54,.22]],b:[[.35,.25,.2,.13,.3,.4,2.5,3]],e:[[.42,.112,.039,.0098],[.564,.11,.041,.0095]]},
 roma:{h:[[.53,.1,.32,.19,.55,.22]],e:[[.502,.1055,.034,.007],[.621,.1035,.029,.007]],f:[.62,.437]},
 kamila:{h:[[.45,.1,.3,.17,.47,.2]],b:[[.66,.33,.2,.1,.88,.34,3,4]],e:[[.451,.1205,.037,.0078],[.573,.1195,.03,.0072]]},
 nilyufar:{h:[[.72,.1,.22,.15,.68,.2]],b:[[.33,.2,.28,.12,.6,.14,6,.95],[.92,.22,.17,.14,.9,.33,5,.95],[.1,.74,.32,.16,.36,.66,6,.95],[.2,.38,.17,.17,.22,.26,7,.95]],e:[[.781,.111,.026,.0115],[.8435,.116,.0145,.0105]],run:1},
 atabek:{h:[[.52,.1,.42,.19,.52,.21]],b:[[.65,.42,.32,.1,.5,.5,1.8,3.6]],e:[[.4865,.111,.045,.0085],[.638,.108,.039,.0082]]},
 rafa:{h:[[.67,.15,.42,.27,.68,.35]],b:[[.7,.53,.24,.15,.52,.62,3,3]],e:[[.672,.1835,.042,.0125],[.81,.186,.025,.011]],hip:.9},
 aktery:{h:[[.2,.14,.16,.2,.2,.28],[.73,.2,.12,.2,.74,.34]],b:[[.76,.5,.285,9,0,0,0,1.15,"j"],[.25,.68,.16,.2,.22,.46,4,2.6],[.07,.075,.07,.08,.11,.06,14,1.6],[.93,.3,.1,.25,.86,.1,8,1.15],[.545,.28,.08,.22,.56,.42,5,1.15]],e:[[.2107,.1575,.012,.0085],[.2625,.148,.012,.0085],[.694,.1945,.0115,.0135],[.74,.2135,.0135,.0135]],hip:.75},
 abstract:{h:[[.125,.25,.1,.2,.13,.38],[.38,.17,.075,.17,.385,.3],[.52,.25,.08,.18,.525,.38],[.665,.13,.075,.17,.67,.26],[.85,.47,.1,.19,.85,.66]],e:[[.353,.183,.0072,.0078],[.382,.182,.008,.0078],[.4875,.247,.0078,.01],[.518,.2465,.0096,.01],[.638,.133,.0078,.0092],[.6685,.132,.0088,.0092],[.829,.4755,.0102,.017],[.8695,.475,.0102,.017]],hip:1},
 clients:{h:[[.14,.17,.08,.19,.14,.29],[.3,.14,.085,.19,.3,.27],[.437,.23,.07,.17,.437,.36],[.555,.25,.07,.17,.555,.38],[.712,.15,.085,.2,.712,.28],[.863,.17,.08,.19,.863,.3]],e:[],hip:1}
};
const FPX=.08,FPY=.06,FR=12,FE=10;
function figLive(box,name){
  return; // Дамир 30.12: анимацию убрать, картинки стоят неподвижно
  const img=box.querySelector("img"),C=FIGS[name];if(!C||!img||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const cv=document.createElement("canvas"),o={alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:"low-power"},g=cv.getContext("webgl2",o);if(!g)return;
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);return x},pr=g.createProgram(),A=img.naturalWidth/img.naturalHeight;
  g.attachShader(pr,sh(g.VERTEX_SHADER,`#version 300 es
  in vec2 p;out vec2 v;uniform vec4 R[${FR}],Q[${FR}];uniform vec3 T[${FR}];uniform vec4 G;uniform float A;
  void main(){v=p;vec2 q=p;float up=1.-p.y;
    for(int i=0;i<${FR};i++){if(R[i].z<=0.)continue;float w=1.-smoothstep(T[i].z,1.,length((p-R[i].xy)/R[i].zw));if(w<=0.)continue;
      float a=Q[i].z*w,c=cos(a),s=sin(a);vec2 d=(p-Q[i].xy)*vec2(A,1.);d=vec2(d.x*c-d.y*s,d.x*s+d.y*c)-d;q+=d/vec2(A,1.)+T[i].xy*w;}
    float b=clamp((G.w-p.y)/max(G.w-.18,.2),0.,1.);b=b*b*(3.-2.*b);q.y-=G.x*b;q.x+=(p.x-.5)*G.x*.9*b*(1.-smoothstep(.0,.3,up-.75));
    q.x+=G.y*up*up;q.y-=G.z;
    vec2 z=(q+vec2(${FPX},${FPY}))/vec2(${1+2*FPX},${1+2*FPY});gl_Position=vec4(z.x*2.-1.,1.-z.y*2.,0.,1.);}`));
  g.attachShader(pr,sh(g.FRAGMENT_SHADER,`#version 300 es
  precision highp float;in vec2 v;out vec4 c;uniform sampler2D t;uniform vec4 E[${FE}];uniform float L[${FE}];uniform vec4 F;uniform float A;
  void main(){c=(v.x<0.||v.y<0.||v.x>1.||v.y>1.)?vec4(0.):texture(t,v);
    for(int i=0;i<${FE};i++){if(E[i].z<=0.||L[i]<=0.)continue;vec2 d=(v-E[i].xy)/(E[i].zw*vec2(1.08,1.15));float r=length(d);if(r>1.)continue;
      float bow=.55*(1.-d.x*d.x),y=mix(-1.,bow,L[i]);vec4 k=mix(texture(t,E[i].xy+vec2(-.25*E[i].z,E[i].w*1.75)),texture(t,E[i].xy+vec2(.3*E[i].z,E[i].w*1.75)),.5+.5*d.x);k.rgb*=.95;
      float m=(1.-smoothstep(.86,1.,r));vec4 lid=mix(k,vec4(.13,.08,.07,1.)*k.a,smoothstep(.34,.12,abs(d.y-y))*.92*smoothstep(1.,.8,abs(d.x)));
      if(d.y<y+.3)c=mix(c,lid,m*smoothstep(y+.32,y+.2,d.y));}
    if(F.z>0.){vec2 d=(v-F.xy)*vec2(A,1.);float r=length(d),s=F.z*(exp(-r*r*900.)+.55*exp(-r*r*90.)+.8*exp(-abs(d.y)*260.-abs(d.x)*16.)+.8*exp(-abs(d.x)*260.-abs(d.y)*16.));s=clamp(s,0.,1.);c=vec4(mix(c.rgb,vec3(1.,.98,.92),s),max(c.a,s));}}`));
  g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS)){console.log("fig",g.getProgramInfoLog(pr)||g.getShaderInfoLog(g.getAttachedShaders(pr)[0])||g.getShaderInfoLog(g.getAttachedShaders(pr)[1]));return}g.useProgram(pr);
  const NX=40,NY=72,V=[],I=[];for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++)V.push(-FPX/2+x/NX*(1+FPX),-FPY/2+y/NY*(1+FPY));
  for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const a=y*(NX+1)+x,b=a+NX+1;I.push(a,b,a+1,a+1,b,b+1)}
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),g.STATIC_DRAW);
  const l=g.getAttribLocation(pr,"p");g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  const U=n=>g.getUniformLocation(pr,n),u={R:U("R"),Q:U("Q"),T:U("T"),G:U("G"),A:U("A"),E:U("E"),L:U("L"),F:U("F")},ba=C.b||[],P=[...ba,...C.h],hn=ba.length;
  const R=new Float32Array(FR*4),Q=new Float32Array(FR*4),T=new Float32Array(FR*3),E=new Float32Array(FE*4),L=new Float32Array(FE);
  P.forEach((b,i)=>{R.set(b.slice(0,4),i*4);Q.set(b.slice(4,6),i*4);T[i*3+2]=b[8]==="d"?.78:b[8]==="j"?.92:.45});C.e.forEach((e,i)=>E.set(e,i*4));
  g.uniform4fv(u.R,R);g.uniform4fv(u.E,E);g.uniform1f(u.A,A);
  // голова: замирает, потом плавно поворачивается в новое положение
  const hd=C.h.map((_,i)=>({a:0,b:0,s:0,n:.8+i*.55})),bl=C.e.map((_,i)=>i>>1).filter((x,i,a)=>a.indexOf(x)===i).map(i=>({at:1.2+i*.7+Math.random()})),S=x=>x*x*(3-2*x),D=Math.PI/180,sin=(t,p,f=0)=>Math.sin(t/p*2*Math.PI+f);
  const t0=performance.now();let last=0,ok=false,dead=false,fl=2.5;
  const size=()=>{const w=box.offsetWidth*(1+2*FPX),h=box.offsetHeight*(1+2*FPY),k=Math.min(devicePixelRatio||1,2),x=Math.round(w*k),y=Math.round(h*k);if(x&&(cv.width!==x||cv.height!==y)){cv.width=x;cv.height=y;g.viewport(0,0,x,y)}};
  const draw=t=>{
    ba.forEach((b,i)=>{const k=b[8],a=sin(t,b[7],i*1.1);let r=b[6]*D*a,x=0,y=0;
      if(k==="w"){const c=t%5.2;r=c<2.6?b[6]*D*Math.sin(c/.65*Math.PI)*Math.sin(c/2.6*Math.PI)*1.5:b[6]*D*.25*a}
      if(k==="d"){r=b[6]*D*sin(t,3.7);x=.022*sin(t,5.3);y=.011*sin(t,b[7])+.0012*sin(t,.09)}
      if(k==="j"){r=0;y=-.035*Math.abs(Math.sin(t/b[7]*Math.PI))}
      Q[i*4+2]=r;T[i*3]=x;T[i*3+1]=y});
    hd.forEach((h,i)=>{if(t>h.n){h.a=h.v||0;h.b=(Math.random()*2-1)*3.4;if(Math.abs(h.b-h.a)<1.6)h.b=h.a>0?-2.6:2.6;h.s=t;h.d=.45+Math.random()*.4;h.n=t+1.6+Math.random()*2.6}
      h.v=h.a+(h.b-h.a)*S(Math.min(1,(t-h.s)/(h.d||1)));let r=h.v+.5*sin(t,4.1,i);if(C.no){const c=t%7;if(c<1.5)r+=3*Math.sin(c/.5*2*Math.PI)*Math.sin(c/1.5*Math.PI)}
      const j=hn+i;Q[j*4+2]=r*D;T[j*3+1]=C.run?.004*sin(t,.475):.0012*sin(t,3.3,i)});
    if(name==="aktery"){const j=-.035*Math.abs(Math.sin(t/1.15*Math.PI));void j}
    bl.forEach((b,i)=>{let k=0;const x=t-b.at;if(x>0){k=x<.08?x/.08:x<.13?1:x<.27?1-(x-.13)/.14:0;if(x>=.27)b.at=t+(Math.random()<.18?.12:1.8+Math.random()*3.2)}L[i*2]=L[i*2+1]=k});
    if(figLive.shut)L.fill(1);
    let f=0;if(C.f){const x=t-fl;if(x>0){f=x<.05?x/.05:Math.max(0,1-(x-.05)/.4);if(x>.45)fl=t+(Math.random()<.35?.35:3.5+Math.random()*3)}}
    g.uniform4fv(u.Q,Q);g.uniform3fv(u.T,T);g.uniform1fv(u.L,L);g.uniform4f(u.F,C.f?C.f[0]:0,C.f?C.f[1]:0,f,0);
    g.uniform4f(u.G,.0055*(1+sin(t,3.3)),.007*sin(t,5.7),C.run?.012*Math.abs(Math.sin(t/.475*Math.PI)):0,C.hip||.62);
    g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawElements(g.TRIANGLES,I.length,g.UNSIGNED_SHORT,0)};
  cv.addEventListener("webglcontextlost",e=>{e.preventDefault();dead=true;cv.remove();img.style.visibility=""});
  cv.setAttribute("aria-hidden","true");cv.style.cssText=`position:absolute;left:${-FPX*100}%;top:${-FPY*100}%;width:${100+FPX*200}%;height:${100+FPY*200}%;max-width:none`;
  const loop=n=>{if(dead)return;if(!box.isConnected){dead=true;g.getExtension("WEBGL_lose_context")?.loseContext();return}
    requestAnimationFrame(loop);if(n-last<30||document.hidden)return;last=n;size();if(!cv.width||getComputedStyle(box).opacity==="0")return;draw((n-t0)/1000);if(!ok){ok=true;box.append(cv);img.style.visibility="hidden"}};
  requestAnimationFrame(loop);
}
