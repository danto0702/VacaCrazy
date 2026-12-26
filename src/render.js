/* ============================================================
   2A. RENDER REALISTA: materiales PBR propios y cámara de cine.
   Los 12 efectos están siempre activos; según el equipo solo cambian resolución y número de muestras.
    1 ruido procedural   2 normales        3 rugosidad/metal   4 oclusión ambiental
    5 sombras suaves     6 dispersión      7 reflejo planar    8 cáusticas
    9 borde Fresnel     10 niebla y polvo 11 resplandor       12 ACES
   ============================================================ */
const T=THREE;
/* Gráficos suaves: lo normal en pantallas táctiles. Menos triángulos y texturas; los mismos efectos. */
const SUAVE=(()=>{const q=/[?&]graficos=(altos|suaves)/.exec(location.search);let g=q&&q[1];if(!g)try{g=(JSON.parse(localStorage.getItem("vacas_locas_prefs"))||{}).graf3}catch(e){}return g?g==="suaves":matchMedia("(pointer:coarse)").matches})();
const v2=(x=0,y=0)=>new T.Vector2(x,y),v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
/* atardecer en Ábrego: el sol cae detrás de la Cra. 5 (occidente) */
const SOL=v3(-.80,.43,.40).normalize();
const U={t:{value:0},sol:{value:SOL},solC:{value:v3(5.0,2.75,1.35)},
  sMapa:{value:null},sMat:{value:new T.Matrix4},rel:{value:null},
  luces:{value:null},lucesE:{value:new T.Vector4(0,0,1,1)},
  fP:{value:[v3(0,-99,0),v3(0,-99,0)]},fC:{value:[v3(),v3()]},
  espejo:{value:null},eMat:{value:new T.Matrix4},fuente:{value:new T.Vector4(0,0,0,.84)}};

const GLSL={
cielo:`
vec3 cieloB(vec3 d,vec3 sol){ // cielo sin nubes: también sirve de luz ambiente y de reflejo
  float y=max(d.y,0.),s=max(dot(d,sol),0.),h=exp(-y*5.);
  vec3 c=mix(vec3(.075,.13,.31),vec3(.42,.36,.42),h);
  float o=max(dot(normalize(vec3(d.x,.0001,d.z)),normalize(vec3(sol.x,0.,sol.z))),0.);
  c=mix(c,vec3(1.25,.56,.24),exp(-y*5.2)*(.16+1.05*o*o));
  return c+vec3(1.,.5,.2)*(pow(s,9.)*.38+pow(s,90.)*1.1);}`,
niebla:`
vec3 niebla(vec3 c,vec3 w,vec3 cam,vec3 sol,float t){ // bruma baja que se ilumina mirando al sol
  vec3 r=w-cam;float d=length(r);vec3 v=r/max(d,.001);
  float b=.0042,h=.045,k=v.y*h,e=b*exp(-max(cam.y,0.)*h)*(abs(k)>1e-4?(1.-exp(-min(d*k,60.)))/k:d);
  e*=.85+.3*sin(w.x*.07+t*.13)*sin(w.z*.06-t*.1);
  float f=1.-exp(-max(e-.05,0.)*.9),s=max(dot(v,sol),0.);
  return mix(c,vec3(.24,.25,.37)+vec3(1.05,.52,.24)*(.16+.9*pow(s,4.)),min(f,.9));}`
};
/* por capa: escala (repeticiones por metro), fuerza del relieve, variación de color, variación de brillo */
const CAPAS={panete:0,ladrillo:1,madera:2,metal:3,tela:4,piedra:5,piel:6,teja:7,corteza:8,hierba:9,pelo:10};
const VS=`
attribute vec3 color;attribute vec4 mt;
varying vec3 vP,vNo,vW,vC;varying vec4 vM,vK;varying vec2 vUv;uniform float t;uniform vec4 uMt;
const vec4 CAP[11]=vec4[11](vec4(.42,.55,.5,.35),vec4(.72,1.,1.,.5),vec4(.6,.8,.9,.5),vec4(.5,.3,.35,.9),vec4(1.7,.75,.35,.2),vec4(.5,.9,.7,.5),vec4(2.4,.35,.25,.5),vec4(.52,1.25,.8,.3),vec4(.7,1.3,1.,.3),vec4(.8,1.,.9,.2),vec4(1.3,.8,.5,.3));
void main(){
  vP=position;vNo=normal;vUv=uv;
  #ifdef MAPA
  vC=vec3(1.);vM=vec4(uMt.x,uMt.yzw);
  #else
  vC=color*color;vM=vec4(floor(mt.x*12.75+.5),mt.yzw);
  #endif
  vK=CAP[int(vM.x+.5)];
  vec4 w=modelMatrix*vec4(position,1.);
  #ifdef HOJA
  w.xyz+=vec3(sin(t*1.7+w.x*.9+w.y),.4*sin(t*2.3+w.z),cos(t*1.4+w.z*.8+w.y))*.05*step(0.,uv.x)*min(1.,w.y*.6);
  #endif
  vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
}`;
const FS=`
precision highp sampler2DArray;
#include <packing>
varying vec3 vP,vNo,vW,vC;varying vec4 vM,vK;varying vec2 vUv;
uniform mat4 modelMatrix,sMat,eMat;uniform sampler2D sMapa,luces,espejo,map,mascara;uniform sampler2DArray rel;
uniform vec4 lucesE,fuente;uniform vec3 sol,solC,fP[2],fC[2],emi;uniform float t,rim,op;
${GLSL.cielo}${GLSL.niebla}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
/* 5 · sombra direccional con penumbra: más difusa cuanto más lejos está el objeto que la hace */
float sombra(vec3 p,vec3 n){
  vec4 s=sMat*vec4(p+n*.07,1.);vec3 q=s.xyz/s.w;vec2 b=abs(q.xy-.5);if(max(b.x,b.y)>.495||q.z>1.)return 1.;
  float z=q.z-.0011,a=ign(gl_FragCoord.xy)*6.2832,m=0.,k=0.;
  for(int i=0;i<BUSCA;i++){float r=sqrt((float(i)+.5)/float(BUSCA))*.011,g=a+float(i)*2.4;float d=unpackRGBAToDepth(texture2D(sMapa,q.xy+vec2(cos(g),sin(g))*r));if(d<z){m+=d;k+=1.;}}
  if(k<.5)return 1.;
  float R=clamp((z-m/k)*.105,.0007,.0105),l=0.;
  for(int i=0;i<TOMAS;i++){float r=sqrt((float(i)+.5)/float(TOMAS))*R,g=a+float(i)*2.4;l+=step(z,unpackRGBAToDepth(texture2D(sMapa,q.xy+vec2(cos(g),sin(g))*r)));}
  return mix(l/float(TOMAS),1.,smoothstep(.42,.495,max(b.x,b.y)));}
vec3 brdf(vec3 N,vec3 V,vec3 L,vec3 al,vec3 F0,float ro,out float nl){
  vec3 H=normalize(L+V);nl=max(dot(N,L),0.);float nv=max(dot(N,V),.02),nh=max(dot(N,H),0.),a=ro*ro,a2=a*a,d=nh*nh*(a2-1.)+1.,k=(ro+1.)*(ro+1.)*.125;
  vec3 F=F0+(1.-F0)*pow(1.-max(dot(H,V),0.),5.);
  return al*(1.-F)+F*min(a2/(d*d)*.25/((nl*(1.-k)+k)*(nv*(1.-k)+k)),30.);}
/* 8 · cáusticas: red de luz que se mueve en el agua */
float caustica(vec2 p){float c=1.;vec2 i=p;for(int n=0;n<4;n++){float q=t*.7*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c=1.17-pow(c/4.,1.4);return min(pow(abs(c),8.),1.6);}
void main(){
  #ifdef LUZ
  if(distance(vW,cameraPosition)<6.2)discard; // un bombillo pegado a la cámara no puede tapar el juego
  gl_FragColor=vec4(niebla(vC*vC*rim+vC*.8,vW,cameraPosition,sol,t),1.);return;
  #endif
  if(op<.97){vec3 g=floor(vW*2.6);if(op<.03||fract(sin(dot(g,vec3(12.9898,78.233,37.719)))*43758.5453)>op)discard;} // la copa que estorba se deshoja por manojos, sin malla de puntos
  vec3 V=normalize(cameraPosition-vW),No=normalize(vNo);
  #ifndef HOJA
  if(!gl_FrontFacing)No=-No;
  #endif
  float k=floor(vM.x+.5),ro=vM.y,me=vM.z,tr=vM.w;vec4 K=vK;vec3 al=vC;
  #ifdef MAPA
  vec4 tx=texture2D(map,vUv);if(tx.a<.5)discard;al=tx.rgb*tx.rgb*(tx.rgb*.3+.7);
  #endif
  #ifdef HOJA
  if(vUv.x>=0.){vec2 z=fwidth(vUv)*512.;vec4 h=texture2D(map,vUv,-.8);if(h.a*(1.+max(0.,log2(max(z.x,z.y))-.8)*.10)<.45)discard;al*=h.rgb*1.5;}
  #endif
  #ifdef SUELO
  vec3 ms=texture2D(mascara,vUv).rgb;
  if(ms.g>.5){k=9.;K=vec4(.5,1.,1.,.2);ro=.95;tr=.3;}else if(ms.r>.5){k=1.;K=vec4(.72,1.1,1.05,.5);ro=.72;}else{k=5.;K=vec4(.4,.8,.6,.5);ro=.82;}
  #endif
  /* 1, 2 y 3 · textura procedural: relieve, color y brillo según el material, proyectada por la cara dominante */
  vec3 an=abs(No),Tn,Bn,dx=dFdx(vP),dy=dFdy(vP);vec2 q,gx,gy;
  if(an.y>an.x&&an.y>an.z||k==7.&&an.y>.35){if(k==7.&&an.x>an.z){q=vP.zx;gx=dx.zx;gy=dy.zx;Tn=vec3(0.,0.,1.);Bn=vec3(1.,0.,0.);}else{q=vP.xz;gx=dx.xz;gy=dy.xz;Tn=vec3(1.,0.,0.);Bn=vec3(0.,0.,1.);}}
  else if(an.x>an.z){q=vP.zy;gx=dx.zy;gy=dy.zy;Tn=vec3(0.,0.,1.);Bn=vec3(0.,1.,0.);}else{q=vP.xy;gx=dx.xy;gy=dy.xy;Tn=vec3(1.,0.,0.);Bn=vec3(0.,1.,0.);}
  vec4 d=textureGrad(rel,vec3(q*K.x,k),gx*K.x,gy*K.x);
  float mac=textureGrad(rel,vec3(q*.057+.31,5.),gx*.057,gy*.057).b;
  vec2 nn=(d.rg*2.-1.)*K.y;
  al*=mix(1.,d.b*2.,K.z)*(.72+.56*mac);ro=clamp(ro+(d.a-.5)*K.w,.05,1.);
  if(k==3.){float ox=smoothstep(.74,.86,d.a+(mac-.5)*.5)*step(.3,me)*step(me,.9)*.85;al=mix(al,vec3(.20,.075,.03)*(d.b+.5),ox);me*=1.-ox;ro=mix(ro,.95,ox);}
  float seco=1.;
  #ifdef SUELO
  // charcos y baldosa húmeda
  float ch=smoothstep(.500,.532,mac+(d.b-.5)*.08)*(1.-ms.g);seco=1.-ch;nn*=mix(1.,.06,ch);al*=mix(1.,.42,ch);ro=mix(ro,.06,ch);
  #endif
  #ifdef CARA
  float lu=dot(tx.rgb,vec3(.33)),e1=1./512.;nn+=clamp(vec2(lu-dot(texture2D(map,vUv+vec2(e1,0.)).rgb,vec3(.33)),lu-dot(texture2D(map,vUv+vec2(0.,e1)).rgb,vec3(.33)))*1.8,-.9,.9);
  float vi=smoothstep(.12,.3,tx.r-tx.b)*smoothstep(.8,.93,tx.r)*smoothstep(.5,.62,tx.g)*(1.-smoothstep(.75,.95,tx.r-tx.b)),os=1.-smoothstep(.16,.3,lu);
  ro=mix(ro,.08,max(vi,os*.8));nn*=1.-.9*max(vi,os);
  #endif
  vec3 N=normalize(mat3(modelMatrix)*normalize(No+Tn*nn.x+Bn*nn.y)),Ng=normalize(mat3(modelMatrix)*No);
  #ifdef SUELO
  if(ms.r>.5)al=mix(vec3(dot(al,vec3(.4,.5,.1))),al,.66)*vec3(.92,.93,.98);
  #endif
  if(k==0.||k==1.||k==5.)al*=mix(.62,1.,smoothstep(-.1,1.5,vW.y+(mac-.5)*2.)*.8+.2*step(.5,Ng.y));
  al=mix(vec3(dot(al,vec3(.3,.59,.11))),al,.86)*.82;
  /* 4 · oclusión de contacto (la de pantalla se suma en la cámara) y luz de los faroles */
  vec2 lu2=(vW.xz-lucesE.xy)*lucesE.zw;vec4 far=texture2D(luces,lu2);float ao=mix(far.a,1.,smoothstep(0.,1.6,vW.y));
  #ifdef HOJA
  ao*=.55+.45*smoothstep(-.6,.7,No.y);
  #endif
  vec3 F0=mix(vec3(.04),al,me),dif=al*(1.-me);float nl,sh=dot(N,sol)>0.||tr>.02?sombra(vW,Ng):0.;
  vec3 c=vec3(0.);if(sh>.002){c=brdf(N,V,sol,dif,F0,ro,nl);c*=nl*sh*solC;}
  /* 6 · dispersión: la luz atraviesa tela, hojas y piel */
  if(tr>.02){float at=pow(max(dot(V,-normalize(sol+N*.3)),0.),3.)*1.3+max(dot(-N,sol)*.6+.4,0.)*.55;c+=dif*mix(vec3(1.),vec3(1.25,.95,.55),.6)*solC*at*tr*mix(.25,1.,sh);}
  for(int i=0;i<2;i++){vec3 L=fP[i]-vW;float D=length(L),fa=max(1.-D/17.,0.);if(fa<=0.||fC[i].r<=0.)continue;L/=D;vec3 bb=brdf(N,V,L,dif,F0,ro,nl);c+=(bb*nl+dif*tr*.4)*fC[i]*fa*fa/(1.+D*D*.10);}
  vec3 lf=far.rgb*far.rgb*vec3(3.4,2.5,1.7)*exp(-max(vW.y-4.5,0.)*.5)*(.72+.28*N.y);c+=dif*lf*ao;
  vec3 amb=mix(vec3(.25,.18,.15),vec3(.30,.38,.62),N.y*.5+.5)*1.32;c+=dif*amb*ao;
  vec3 R=reflect(-V,N);float nv=max(dot(N,V),.16),fr=pow(1.-nv,5.);vec3 F=F0+(max(vec3(1.-ro),F0)-F0)*fr;
  vec3 ref=mix(cieloB(normalize(vec3(R.x,abs(R.y)+.02,R.z)),sol),amb,ro*ro)*mix(.35,1.,smoothstep(-.25,.15,R.y));
  ref+=lf*.35;
  #ifdef SUELO
  /* 7 · reflejo planar en charcos y piso húmedo */
  vec4 ep=eMat*vec4(vW,1.);vec3 er=texture2D(espejo,ep.xy/ep.w+nn*.03).rgb;float hu=mix(.30*(1.-ms.g),1.,ch);ref=mix(ref,er,hu);F=mix(F,vec3(.05+.95*pow(1.-max(dot(Ng,V),0.),4.)),ch);
  #endif
  #ifdef HOJA
  F*=.25;
  #endif
  c+=ref*F*mix(1.,ao,.7);
  #ifdef HOJA
  c=min(c,dif*4.5+.02); // a contraluz brilla, pero no se vuelve papel blanco
  #endif
  if(fuente.z>0.){vec2 cp=vW.xz-fuente.xy;float dc=length(cp);if(dc<fuente.z+1.5&&vW.y<5.){float bajo=step(vW.y,fuente.w)*step(dc,fuente.z),ca=caustica((bajo>.5?vW.xz:vec2(vW.x+vW.z,vW.y*.8))*2.6);c+=ca*vec3(.75,1.05,1.1)*dif*(bajo*2.6+(1.-bajo)*.55*exp(-(vW.y-fuente.w)*.75)*step(fuente.w,vW.y)*step(dc,fuente.z));}}
  /* 9 · contorno luminoso en los filos */
  c+=pow(1.-nv,3.2)*rim*(vec3(.30,.42,.75)*.8+solC*.30*max(dot(-V,sol)*.6+.4,0.))*(.35+.65*sh);
  c+=al*emi;
  #ifdef CARA
  c+=vi*tx.rgb*tx.rgb*vec3(3.1,2.3,1.35);
  #endif
  gl_FragColor=vec4(min(niebla(c,vW,cameraPosition,sol,t),vec3(30.)),1.);
}`;
const _lisa=(()=>{const t=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1,T.RGBAFormat);t.needsUpdate=true;return t})();
/* material único del juego. d: variantes · u: valores propios */
function realista(d={},u={},o={}){
  return new T.ShaderMaterial({uniforms:{...U,map:{value:_lisa},mascara:{value:_lisa},emi:{value:v3()},rim:{value:.12},op:{value:1},uMt:{value:new T.Vector4(0,.8,0,0)},...u},
    defines:{TOMAS:SUAVE?7:12,BUSCA:SUAVE?3:5,...d},vertexShader:VS,fragmentShader:FS,extensions:{derivatives:true},...o})}
/* agua de la fuente: espejo, ondas y transparencia */
const matAgua=()=>new T.ShaderMaterial({uniforms:{...U},transparent:true,depthWrite:false,
  vertexShader:"varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
  fragmentShader:`varying vec3 w;uniform float t;uniform vec3 sol,solC;uniform sampler2D espejo;uniform mat4 eMat;uniform vec4 fuente;${GLSL.cielo}
  vec2 onda(vec2 p){vec2 g=vec2(0.);float a=.05,f=2.;for(int i=0;i<5;i++){float an=float(i)*1.9+.4;vec2 d=vec2(cos(an),sin(an));g+=d*cos(dot(p,d)*f+t*(1.3+float(i)*.45))*a*f*.55;f*=1.75;a*=.55;}return g;}
  void main(){vec2 g=onda(w.xz);float r=length(w.xz-fuente.xy);vec2 rd=(w.xz-fuente.xy)/max(r,.01);g+=rd*cos(r*9.-t*6.)*.07*exp(-abs(r-fuente.z*.55)*1.5);
  vec3 N=normalize(vec3(-g.x,1.,-g.y)),V=normalize(cameraPosition-w);float F=.03+.97*pow(1.-max(dot(N,V),0.),4.);
  vec4 e=eMat*vec4(w,1.);vec3 c=texture2D(espejo,e.xy/e.w+N.xz*.07).rgb;vec3 H=normalize(V+sol);c+=solC*pow(max(dot(N,H),0.),420.)*1.6;
  float al=clamp(F+.16,0.,1.);gl_FragColor=vec4(mix(vec3(.02,.10,.12),c,clamp(F*1.25/al,0.,1.)),al);}`});

const cuadroP=new T.Mesh(new T.PlaneGeometry(2,2),null),escP=new T.Scene,camP=new T.OrthographicCamera(-1,1,1,-1,0,1);cuadroP.frustumCulled=false;escP.add(cuadroP);
const VP="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
const pase=(fs,u,d={})=>new T.ShaderMaterial({uniforms:u,defines:d,vertexShader:VP,fragmentShader:"varying vec2 v;\n"+fs,depthTest:false,depthWrite:false});
function pinta2D(ren,m,rt){cuadroP.material=m;ren.setRenderTarget(rt);ren.render(escP,camP)}

/* Fabrica al arrancar las 11 texturas de relieve en la tarjeta gráfica (repiten sin costura).
   RG: normal · B: variación de color · A: variación de brillo */
function fabricaRelieve(ren){
  const n=SUAVE?256:512,rt=new T.WebGLRenderTarget(n,n,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),k={value:0},px=new Uint8Array(n*n*44);
  const m=pase(`uniform float k;
  float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*17.);}
  float vn(vec2 p,vec2 r){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(mod(i,r)),h1(mod(i+vec2(1.,0.),r)),f.x),mix(h1(mod(i+vec2(0.,1.),r)),h1(mod(i+1.,r)),f.x),f.y);}
  float fb(vec2 u,vec2 r){float s=0.,a=.5;for(int i=0;i<5;i++){s+=vn(u*r,r)*a;r*=2.;a*=.5;u+=.0;}return s;}
  vec2 vo(vec2 u,float r){vec2 p=u*r,i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),c=mod(i+g,r);vec2 o=vec2(h1(c+3.1),h1(c+7.7));float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b-a);}
  float grieta(vec2 u,float r,float w){vec2 q=u+(vec2(fb(u,vec2(6.)),fb(u+.5,vec2(6.)))-.5)*.10;return smoothstep(0.,w,vo(q,r).y);}
  vec3 H(vec2 u){ // altura, color, brillo
    if(k<.5){float f=fb(u,vec2(5.)),g=fb(u,vec2(28.)),c=mix(1.,grieta(u,3.,.035),smoothstep(.46,.6,vn(u*3.,vec2(3.))));return vec3(f*.35+g*.3+c*.5,.40+f*.2+(c-1.)*.28,.5+(g-.5)*.8);}
    if(k<1.5){vec2 g=vec2(4.,8.),p=u*g;float r=floor(p.y);p.x+=.5*mod(r,2.);vec2 i=vec2(mod(floor(p.x),4.),mod(r,8.)),f=fract(p);vec2 e=min(f,1.-f)/g;float b=smoothstep(.0035,.012,min(e.x,e.y)+(fb(u,vec2(24.))-.5)*.006),z=h1(i+2.),x=fb(u,vec2(20.));return vec3(b*(.75+z*.3)+x*.28,mix(.30,.34+z*.24+x*.12,b),mix(.8,.32+z*.3+x*.2,b));}
    if(k<2.5){float g=fb(vec2(u.x+.03*sin(u.y*6.283),u.y),vec2(26.,2.)),v=.5+.5*sin((g*9.+u.x*6.)*6.283*.5),j=smoothstep(.0,.02,abs(fract(u.x*4.)-.5)*2.*.25);return vec3(g*.6+v*.12+(1.-smoothstep(.97,1.,abs(fract(u.x*4.)*2.-1.)))*.6,.26+g*.42+v*.08,.35+g*.4);}
    if(k<3.5){float f=fb(u,vec2(4.)),r=smoothstep(.5,.72,fb(u+.3,vec2(7.))),s=fb(u,vec2(3.,60.));return vec3(s*.15+r*fb(u,vec2(40.))*.8,.45+(s-.5)*.2+r*.1,.25+s*.2+r*.5);}
    if(k<4.5){vec2 p=u*48.;float o=mod(floor(p.x)+floor(p.y),2.);vec2 f=fract(p);float w=o>.5?sin(f.x*3.1416):sin(f.y*3.1416),g=fb(u,vec2(5.));return vec3(w*.35+g*1.7,.30+w*.10+g*.26,.5+(g-.5)*.5);}
    if(k<5.5){vec2 a=vo(u,26.),b=vo(u+.37,11.);float f=fb(u,vec2(4.)),c=mix(1.,grieta(u+.2,3.,.03),smoothstep(.42,.56,vn(u*4.+.5,vec2(4.))));return vec3((1.-a.x)*.28+f*.4+c*.55,.26+f*.42+(h1(floor(u*90.))-.5)*.08+(c-1.)*.3,.45+(f-.5)+a.x*.2);}
    if(k<6.5){vec2 a=vo(u,40.);float f=fb(u,vec2(6.));return vec3(smoothstep(0.,.35,a.y)*.35+f*.4,.44+(f-.5)*.34,.35+f*.3);}
    if(k<7.5){float c=abs(sin(u.x*3.1416*4.)),v=u.y*3.,z=h1(vec2(floor(u.x*4.),mod(floor(v),3.))),s=fract(v),f=fb(u,vec2(14.));return vec3(c*1.6+(1.-s)*.55+f*.2,.24+z*.24+f*.18*1.2-(1.-smoothstep(0.,.3,c))*.2-smoothstep(.9,1.,s)*.16,.55+f*.3);}
    if(k<8.5){float g=fb(u,vec2(14.,3.)),q=vo(vec2(u.x,u.y),9.).y,b=vn(vec2(u.x*22.+g*3.,u.y*5.),vec2(22.,5.));return vec3(g*1.2+b*.7,.22+g*.32+b*.22,.6);}
    if(k<9.5){float a=fb(u,vec2(60.,18.)),b=fb(u+.4,vec2(16.,54.)),f=fb(u,vec2(4.)),m=max(a,b);return vec3(m*1.6,.10+m*.5+f*.26,.5);}
    float a=fb(vec2(u.x+.02*sin(u.y*12.566),u.y),vec2(70.,9.)),f=fb(u,vec2(5.));return vec3(a*.9+f*.4,.24+a*.32+f*.2,.4+a*.3);}
  void main(){float e=1./${n}.;vec3 a=H(v),b=H(fract(v+vec2(e,0.))),c=H(fract(v+vec2(0.,e)));vec2 d=(a.x-vec2(b.x,c.x))*${(n/64).toFixed(1)};d/=sqrt(1.+dot(d,d));gl_FragColor=vec4(d*.5+.5,clamp(a.y,0.,1.),clamp(a.z,0.,1.));}`,{k});
  for(let i=0;i<11;i++){k.value=i;pinta2D(ren,m,rt);ren.readRenderTargetPixels(rt,0,0,n,n,px.subarray(i*n*n*4,(i+1)*n*n*4))}
  ren.setRenderTarget(null);rt.dispose();m.dispose();
  const t=new T.DataTexture2DArray(px,n,n,11);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=SUAVE?1:8;t.needsUpdate=true;U.rel.value=t}

/* Cámara de cine: imagen HDR → oclusión y rayos → enfoque y resplandor → ACES */
class Camara{
  constructor(ren,esc,cam,luz){Object.assign(this,{ren,esc,cam,luz});this.n=0;this.foco=12;
    const gl=ren.getContext();this.hdr=!!(gl.getExtension("EXT_color_buffer_float")||gl.getExtension("EXT_color_buffer_half_float"));
    const ty=this.hdr?T.HalfFloatType:T.UnsignedByteType,R=(o={})=>new T.WebGLRenderTarget(4,4,{type:ty,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,...o});
    this.a=R({depthBuffer:true});this.a.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
    this.o=new T.WebGLRenderTarget(4,4,{depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});this.q=R();this.d=R();this.b=[R(),R(),R(),R()];
    this.e=R({depthBuffer:true});U.espejo.value=this.e.texture;this.ce=new T.PerspectiveCamera;this.ce.layers.set(0);
    const P=this.P={img:{value:this.a.texture},prof:{value:this.a.depthTexture},inv:{value:new T.Matrix4},vp:{value:new T.Matrix4},cp:{value:v3()},px:{value:v2()},foco:{value:12},pr:{value:v2()},cerca:{value:v2(.3,520)},...U};
    const lin=`uniform sampler2D prof;uniform vec2 cerca;float zl(vec2 u){float z=texture2D(prof,u).r*2.-1.;return 2.*cerca.x*cerca.y/(cerca.y+cerca.x-z*(cerca.y-cerca.x));}`;
    this.mO=pase(`#include <packing>
    ${lin}uniform mat4 inv,sMat;uniform vec3 cp,sol;uniform vec2 pr,px;uniform sampler2D sMapa;uniform float t;
    vec3 pv(vec2 u){float z=zl(u);return vec3((u*2.-1.)*pr*z,z);}
    void main(){ // 4 · oclusión ambiental de pantalla (R) y 10 · polvo iluminado por el sol (G)
      vec3 p=pv(v);float r=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),ao=0.;
      vec3 dx=pv(v+vec2(px.x,0.))-p,dx2=p-pv(v-vec2(px.x,0.)),dy=pv(v+vec2(0.,px.y))-p,dy2=p-pv(v-vec2(0.,px.y));if(abs(dx2.z)<abs(dx.z))dx=dx2;if(abs(dy2.z)<abs(dy.z))dy=dy2;
      vec3 n=normalize(cross(dy,dx));if(n.z>0.)n=-n;float R=.75;vec2 e=min(vec2(R/(p.z*pr.x),R/(p.z*pr.y))*.5,vec2(.14));
      for(int i=0;i<MUE;i++){float a=(float(i)+r)*2.4,q=sqrt((float(i)+.6)/float(MUE));vec3 d=pv(v+vec2(cos(a),sin(a))*q*e)-p;float l=dot(d,d);ao+=max(dot(d,n)-.02-p.z*.0015,0.)/(l+.02)*max(1.-l/(R*R*1.6),0.);}
      ao=clamp(1.-ao/float(MUE)*2.1,0.,1.);if(p.z>90.)ao=1.;
      vec4 w=inv*vec4(v*2.-1.,.5,1.);vec3 dir=normalize(w.xyz/w.w-cp);float L=min(p.z*length(vec3((v*2.-1.)*pr,1.)),42.),s=0.;
      for(int i=0;i<PASOS;i++){vec3 x=cp+dir*L*(float(i)+r)/float(PASOS);vec4 q=sMat*vec4(x,1.);vec2 b=abs(q.xy-.5);float li=max(b.x,b.y)>.49?.8:step(q.z-.001,unpackRGBAToDepth(texture2D(sMapa,q.xy)));s+=li*exp(-max(x.y,0.)*.16)*(.75+.5*sin(x.x*.5+t*.3)*sin(x.z*.43-t*.22+x.y));}
      float c=max(dot(dir,sol),0.);s=s/float(PASOS)*L*.0060*(.10+2.0*pow(c,5.));
      gl_FragColor=vec4(ao,clamp(s,0.,1.),0.,1.);}`,P,{MUE:SUAVE?7:12,PASOS:SUAVE?6:12});
    this.mQ=pase("uniform sampler2D img;uniform vec2 px;void main(){vec3 c=vec3(0.);c+=min(texture2D(img,v+px*vec2(-1.,-1.)).rgb,vec3(14.));c+=min(texture2D(img,v+px*vec2(1.,-1.)).rgb,vec3(14.));c+=min(texture2D(img,v+px*vec2(-1.,1.)).rgb,vec3(14.));c+=min(texture2D(img,v+px).rgb,vec3(14.));gl_FragColor=vec4(c*.25,1.);}",{img:P.img,px:{value:v2()}});
    this.mD=pase("uniform sampler2D img;uniform vec2 px;void main(){vec3 c=texture2D(img,v).rgb;for(int i=0;i<10;i++){float a=float(i)*2.4;c+=texture2D(img,v+vec2(cos(a),sin(a))*sqrt((float(i)+.5)/10.)*px*2.6).rgb;}gl_FragColor=vec4(c/11.,1.);}",{img:{value:this.q.texture},px:{value:v2()}});
    this.mB=pase("uniform sampler2D img;uniform vec2 dir;uniform float um;vec3 f(vec2 u){vec3 c=texture2D(img,u).rgb;float l=max(c.r,max(c.g,c.b));return c*(um>0.?smoothstep(um,um*2.2,l):1.);}void main(){vec3 c=f(v)*.227;c+=(f(v+dir*1.385)+f(v-dir*1.385))*.316;c+=(f(v+dir*3.231)+f(v-dir*3.231))*.0703;gl_FragColor=vec4(c,1.);}",{img:{value:null},dir:{value:v2()},um:{value:0}});
    this.mF=pase(`uniform sampler2D img,oc,des,b1,b2;uniform vec2 px,po;uniform vec3 solC;uniform float foco,t;${lin}
    float lu(vec3 c){c/=1.+c;return dot(c,vec3(.3,.59,.11));}
    void main(){
      vec3 m=texture2D(img,v).rgb,a=texture2D(img,v+px*vec2(-1.,-1.)).rgb,b=texture2D(img,v+px*vec2(1.,-1.)).rgb,c=texture2D(img,v+px*vec2(-1.,1.)).rgb,d=texture2D(img,v+px).rgb;
      float la=lu(a),lb=lu(b),lc=lu(c),ld=lu(d),lm=lu(m),mi=min(lm,min(min(la,lb),min(lc,ld))),ma=max(lm,max(max(la,lb),max(lc,ld)));
      if(ma-mi>max(.03,ma*.11)){vec2 g=vec2(-((la+lb)-(lc+ld)),(la+lc)-(lb+ld));float r=1./(min(abs(g.x),abs(g.y))+max((la+lb+lc+ld)*.03,.008));g=clamp(g*r,-6.,6.)*px;vec3 A=.5*(texture2D(img,v-g/6.).rgb+texture2D(img,v+g/6.).rgb),B=A*.5+.25*(texture2D(img,v-g*.5).rgb+texture2D(img,v+g*.5).rgb);float l=lu(B);m=l<mi||l>ma?A:B;}
      if(ma-mi<.35){vec3 su=(a+b+c+d)*.25;m=max(m+(m-su)*NITIDO,min(m,su)*.5);} // devuelve filo a la imagen ampliada
      float z=zl(v),co=clamp((z-foco-20.)/60.,0.,1.)*.5+clamp((min(foco*.3,2.2)-z)/2.,0.,1.)*.8;m=mix(m,texture2D(des,v).rgb,clamp(co,0.,1.)); // profundidad de campo
      vec2 o=vec2(0.);for(int i=0;i<4;i++)o+=texture2D(oc,v+po*(vec2(mod(float(i),2.),floor(float(i)*.5))*2.-1.)).rg*.25;
      m*=mix(1.,o.r,.92*exp(-z*.012));m+=solC*o.g*vec3(.55,.5,.5);
      m+=texture2D(b1,v).rgb*.20+texture2D(b2,v).rgb*.26; // 11 · resplandor
      vec2 q=v-.5;m*=1.-dot(q,q)*.62;m*=EXPO;
      // 12 · curva ACES (ajuste de Stephen Hill)
      m=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*m;m=(m*(m+.0245786)-.000090537)/(m*(.983729*m+.432951)+.238081);m=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*m;
      m=clamp(m,0.,1.);m=mix(m*12.92,1.055*pow(m,vec3(1./2.4))-.055,step(.0031308,m));
      m+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
      gl_FragColor=vec4(m,1.);}`,{...P,oc:{value:this.o.texture},des:{value:this.d.texture},b1:{value:this.b[1].texture},b2:{value:this.b[3].texture},po:{value:v2()},px:{value:v2()}},{EXPO:"1.02",NITIDO:SUAVE?".45":".3"});
  }
  tam(w,h){w=Math.max(8,Math.round(w));h=Math.max(8,Math.round(h));const S=(r,k)=>r.setSize(Math.max(2,w/k|0),Math.max(2,h/k|0));S(this.a,1);S(this.o,2);S(this.q,4);S(this.d,4);S(this.b[0],8);S(this.b[1],8);S(this.b[2],20);S(this.b[3],20);S(this.e,SUAVE?3:2);
    this.P.px.value.set(2/w,2/h);this.mQ.uniforms.px.value.set(1/w,1/h);this.mD.uniforms.px.value.set(4/w,4/h);this.mF.uniforms.px.value.set(1/w,1/h);this.mF.uniforms.po.value.set(1/w,1/h)}
  /* 7 · la escena vista desde abajo del plano: espejo real */
  espejo(y){const c=this.cam,e=this.ce,f=c.getWorldDirection(v3());e.fov=c.fov;e.aspect=c.aspect;e.near=c.near;e.far=c.far;e.position.set(c.position.x,2*y-c.position.y,c.position.z);
    const u=v3(0,1,0).applyQuaternion(c.quaternion);e.up.set(u.x,-u.y,u.z);e.lookAt(e.position.x+f.x,e.position.y-f.y,e.position.z+f.z);e.updateMatrixWorld();e.projectionMatrix.copy(c.projectionMatrix);e.projectionMatrixInverse.copy(c.projectionMatrixInverse);
    U.eMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(e.projectionMatrix).multiply(e.matrixWorldInverse);
    this.ren.setRenderTarget(this.e);this.ren.clear();this.ren.render(this.esc,e)}
  dibuja(){const {ren,cam,P}=this;cam.updateMatrixWorld();this.n++;
    const sh=this.luz.shadow;sh.autoUpdate=false;const par=SUAVE&&this.n>4;
    if(!par||this.n%2||!sh.map){sh.needsUpdate=true;this.luz.updateMatrixWorld();this.luz.target.updateMatrixWorld();sh.updateMatrices(this.luz);U.sMat.value.copy(sh.matrix)}
    if(!sh.map){ren.setRenderTarget(this.a);ren.render(this.esc,cam);sh.needsUpdate=true}
    U.sMapa.value=sh.map.texture;
    if(!par||this.n%2===0){const f=U.fuente.value,d=Math.hypot(cam.position.x-f.x,cam.position.z-f.y),s=sh.needsUpdate;sh.needsUpdate=false;this.espejo(f.z>0&&d<15?f.w:.01);sh.needsUpdate=s}
    ren.setRenderTarget(this.a);ren.clear();ren.render(this.esc,cam);
    P.cp.value.copy(cam.position);P.inv.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert();const th=Math.tan(cam.fov*Math.PI/360);P.pr.value.set(th*cam.aspect,th);P.cerca.value.set(cam.near,cam.far);P.foco.value=this.foco;
    pinta2D(ren,this.mO,this.o);pinta2D(ren,this.mQ,this.q);pinta2D(ren,this.mD,this.d);
    const B=this.b,u=this.mB.uniforms,g=(de,a,x,y,um)=>{u.img.value=de.texture;u.dir.value.set(x/a.width,y/a.height);u.um.value=um;pinta2D(ren,this.mB,a)};
    g(this.q,B[0],1.1,0,.95);g(B[0],B[1],0,1.1,0);g(B[1],B[2],1.3,0,0);g(B[2],B[3],0,1.3,0);
    pinta2D(ren,this.mF,null)}
}
