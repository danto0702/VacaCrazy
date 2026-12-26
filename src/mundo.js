/* ============================================================
   2. MUNDO 3D: todo es geometría procedural. Las piezas de un mismo
   material se funden en una sola malla (clase Lote) para que el celular
   dibuje el parque completo en pocas llamadas.
   Unidades lógicas (0–2000) × S = metros 3D. +x = este, +z = sur.
   ============================================================ */
const S=.05,X=x=>(x-1000)*S,Z=y=>(y-800)*S;
const lin=c=>new T.Color(c).convertSRGBToLinear();
const geoms={
  caja:new T.BoxGeometry(1,1,1).toNonIndexed(),
  esf:new T.SphereGeometry(.5,SUAVE?9:14,SUAVE?6:10).toNonIndexed(),
  esfB:new T.IcosahedronGeometry(.5,1),
  esfM:new T.IcosahedronGeometry(.5,SUAVE?0:1), // piezas pequeñas o lejanas
  cil:new T.CylinderGeometry(.5,.5,1,SUAVE?8:14).toNonIndexed(),
  cil8:new T.CylinderGeometry(.5,.5,1,SUAVE?5:8).toNonIndexed(),
  cono:new T.ConeGeometry(.5,1,SUAVE?8:14).toNonIndexed(),
  prisma:(()=>{const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g.index?g.toNonIndexed():g})()
};
const _m=new T.Matrix4,_q=new T.Quaternion,_e=new T.Euler,_v=new T.Vector3,_n=new T.Matrix3;
/* De qué está hecha cada pieza: [textura, brillo (0 espejo, 1 mate), metal, translucidez]. Si no se dice con usa(), se deduce del color. */
const MATERIA={hierro:["metal",.42,.75,0],cromo:["metal",.2,1,0],oro:["metal",.26,1,0],bronce:["metal",.34,1,0],pintura:["metal",.24,.08,0],vidrio:["panete",.06,0,0],caucho:["piedra",.85,0,0],plastico:["cuero",.35,0,0],
  tela:["tela",.88,0,.35],lona:["tela",.8,0,.8],cuero:["piel",.45,0,0],piel:["piel",.5,0,.35],pelo:["pelo",.85,0,.1],hueso:["corteza",.35,0,.3],paja:["tela",.75,0,.25],madera:["madera",.62,0,0],corteza:["corteza",.92,0,0],cal:["panete",.86,0,0],
  ladrillo:["ladrillo",.75,0,0],teja:["teja",.72,0,0],piedra:["piedra",.82,0,0],hierba:["hierba",.95,0,.4],hoja:["hierba",.5,0,.9],ojo:["liso",.05,0,0],pan:["piedra",.55,0,.3]};
const _mt={};for(const k in MATERIA){const m=MATERIA[k],c=CAPAS[m[0]];_mt[k]=[(c===undefined?m[0]==="cuero"?6:0:c)*20,Math.round(m[1]*255),Math.round(m[2]*255),Math.round(m[3]*255)]}
const _inf={"#c9963a":"oro","#a87828":"oro","#d8a94c":"oro","#c9c9cf":"cromo","#d9d9de":"cromo","#8b8f98":"hierro","#9c4a2c":"teja","#7d3820":"teja","#a9552f":"teja","#c4703f":"teja","#b8623a":"teja","#5b3140":"teja","#a9502f":"ladrillo","#b0603d":"ladrillo","#c97a50":"ladrillo","#c26a42":"ladrillo","#b05a3c":"ladrillo","#8c4630":"ladrillo","#6f4a3c":"ladrillo","#b9785a":"ladrillo","#5d3d25":"corteza","#8a6a48":"corteza","#6d5236":"corteza","#6d5a48":"corteza","#6a4a33":"corteza","#4d1f19":"piedra","#56241c":"piedra","#451b15":"piedra","#50211b":"piedra","#4a1d18":"piedra","#c4bbae":"piedra","#cdb48c":"piedra"};
function deduce(c){if(_inf[c])return _inf[c];const h=new T.Color(c).getHSL({}),H=h.h*360;
  return _inf[c]=H>68&&H<175&&h.s>.18&&h.l<.62?"hierba":h.l<.2&&h.s<.3?"hierro":h.s<.14?(h.l>.72?"cal":"piedra"):H>8&&H<42&&h.l<.45&&h.s<.68?"madera":h.l>.8?"cal":"pintura"}
class Lote{
  constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.u=[];this.q=null}
  usa(k){this.q=k;return this}
  /* color: hexadecimal o función (x,y,z del modelo) → hexadecimal */
  geo(g,color,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed();
    _m.compose(new T.Vector3(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,"YXZ")),new T.Vector3(sx,sy,sz));_n.getNormalMatrix(_m);
    const f=typeof color==="function",P=g.attributes.position,N=g.attributes.normal,t=_mt[this.q||(f?"piel":deduce(color))];let c=f?null:lin(color);
    for(let i=0;i<P.count;i++){if(f)c=lin(color(P.getX(i),P.getY(i),P.getZ(i)));_v.fromBufferAttribute(P,i).applyMatrix4(_m);this.p.push(_v.x,_v.y,_v.z);
      _v.fromBufferAttribute(N,i).applyMatrix3(_n).normalize();this.n.push(_v.x,_v.y,_v.z);this.c.push(c.r,c.g,c.b);this.m.push(t[0],t[1],t[2],t[3]);this.u.push(-1,-1)}
    return this}
  caja(c,x,y,z,w,h,d,ry=0,rx=0,rz=0){return this.geo(geoms.caja,c,x,y,z,w,h,d,rx,ry,rz)}
  esf(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){return this.geo(geoms.esf,c,x,y,z,w,h,d,rx,ry,rz)}
  cil(c,x,y,z,d,h,d2=d,rx=0,ry=0,rz=0){return this.geo(geoms.cil,c,x,y,z,d,h,d2,rx,ry,rz)}
  palo(c,a,b,g){const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),d=B.clone().sub(A).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),e=new T.Euler().setFromQuaternion(q,"YXZ");
    A.add(B).multiplyScalar(.5);return this.geo(geoms.cil8,c,A.x,A.y,A.z,g,L,g,e.x,e.y,e.z)}
  tronco(c,x,y,z,r1,r2,h,n=12,rx=0,ry=0,rz=0){return this.geo(new T.CylinderGeometry(r1,r2,h,SUAVE?Math.min(n,r1>1?14:7):n),c,x,y,z,1,1,1,rx,ry,rz)}
  /* tubo orgánico: secciones [x,y,z,radio lateral,radio frontal]. Con él se modelan cuerpos, extremidades, cachos y hocicos. */
  tubo(c,ss,seg=SUAVE?8:14,x=0,y=0,z=0,ry=0,e=1){return this.geo(tubo(ss,seg),c,x,y,z,e,e,e,0,ry,0)}
  /* hoja: tarjeta con textura recortada; la normal sale de la copa para que se sombree como un volumen */
  hoja(c,x,y,z,t,nx,ny,nz,celda=0,ry=0,rx=0,rz=0,al=t){
    _q.setFromEuler(_e.set(rx,ry,rz,"YXZ"));const k=lin(c),m=_mt.hoja,U0=(celda&1)*.5,V0=(celda>>1)*.5;
    for(const [a,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,-.5],[.5,.5],[-.5,.5]]){_v.set(a*t,b*al,0).applyQuaternion(_q);this.p.push(x+_v.x,y+_v.y,z+_v.z);this.n.push(nx,ny,nz);this.c.push(k.r,k.g,k.b);this.m.push(...m);this.u.push(U0+(a+.5)*.49+.005,V0+(b+.5)*.49+.005)}return this}
  /* masa de follaje: elipsoide de hojas sueltas con corazón oscuro */
  mata(cs,x,y,z,w,h=w*.8,d=w,{den=6.2,t=0,celda=0}={}){
    const n=Math.max(12,Math.round((w*d+w*h)*.5*den*(SUAVE?.66:1.3)*(celda===2?2.6:1))),T1=t||(celda===2?.52:lim(w*.27,.3,.82));
    const nu="#"+new T.Color(cs[0]).multiplyScalar(celda===2?.62:.42).getHexString();this.usa("hierba").geo(geoms.esfM,nu,x,y,z,w*.58,h*.56,d*.58).usa(null);
    for(let i=0;i<n;i++){const v=1-(i+.5)/n*1.86,a=i*2.39996+x,r=Math.sqrt(Math.max(0,1-v*v)),q=azar(.78,1.04),nx=Math.cos(a)*r,nz=Math.sin(a)*r;
      this.hoja(cs[i%cs.length],x+nx*w*.5*q,y+v*h*.5*q,z+nz*d*.5*q,T1*azar(.8,1.25),nx,v*.85+.2,nz,celda,Math.atan2(nx,nz)+azar(-.7,.7),-Math.asin(lim(v,-1,1))*.6+azar(-.5,.5),azar(0,TAU))}return this}
  /* normales, colores y materiales en bytes: la malla ocupa casi la mitad */
  malla(mat,sombra=true,recibe=true,ids){
    const N=ids?ids.length*3:this.p.length/3,p=new Float32Array(N*3),n=new Int8Array(N*4),c=new Uint8Array(N*4),mt=new Uint8Array(N*4),u=new Float32Array(N*2);
    for(let i=0;i<N;i++){const o=ids?ids[i/3|0]*3+i%3:i;for(let k=0;k<3;k++){p[i*3+k]=this.p[o*3+k];n[i*4+k]=Math.round(lim(this.n[o*3+k],-1,1)*127);c[i*4+k]=Math.round(Math.min(1,Math.sqrt(this.c[o*3+k]))*255)}for(let k=0;k<4;k++)mt[i*4+k]=this.m[o*4+k];u[i*2]=this.u[o*2];u[i*2+1]=this.u[o*2+1]}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("normal",new T.BufferAttribute(n,4,true));g.setAttribute("color",new T.BufferAttribute(c,4,true));g.setAttribute("mt",new T.BufferAttribute(mt,4,true));if(mat.defines&&mat.defines.HOJA!==undefined)g.setAttribute("uv",new T.BufferAttribute(u,2));
    const m=new T.Mesh(g,mat);m.castShadow=sombra;m.receiveShadow=recibe;if(mat.defines&&mat.defines.HOJA!==undefined)m.customDepthMaterial=sombraHoja();return m}
  /* parte la malla en losas del mapa: solo se dibujan las que se ven y ninguna es enorme */
  losas(mat,sombra,recibe,lado=30){
    const z=new Map;for(let t=0;t<this.p.length/9;t++){const i=t*9,k=Math.floor((this.p[i]+this.p[i+3]+this.p[i+6])/3/lado)+","+Math.floor((this.p[i+2]+this.p[i+5]+this.p[i+8])/3/lado);if(!z.has(k))z.set(k,[]);z.get(k).push(t)}
    const r=[...z.values()].map(ids=>this.malla(mat,sombra,recibe,ids));this.p=this.n=this.c=this.m=this.u=[];return r}
}
function tubo(ss,seg){ // anillos perpendiculares al recorrido, cerrados en las puntas
  const v=[],ix=[],n=ss.length,C=ss.map(s=>new T.Vector3(s[0],s[1],s[2]));
  for(let i=0;i<n;i++){const t=C[Math.min(n-1,i+1)].clone().sub(C[Math.max(0,i-1)]).normalize(),ref=Math.abs(t.z)>.8?new T.Vector3(0,1,0):new T.Vector3(0,0,1),a=new T.Vector3().crossVectors(ref,t).normalize(),b=new T.Vector3().crossVectors(t,a),r=ss[i][3],q=ss[i][4]===undefined?r:ss[i][4];
    for(let k=0;k<seg;k++){const g=k/seg*TAU,c=Math.cos(g)*r,s=Math.sin(g)*q;v.push(C[i].x+a.x*c+b.x*s,C[i].y+a.y*c+b.y*s,C[i].z+a.z*c+b.z*s);if(i<n-1){const p=i*seg+k,o=i*seg+(k+1)%seg;ix.push(p,o,p+seg,o,o+seg,p+seg)}}}
  for(const [i,s] of [[0,1],[n-1,-1]]){const c=v.length/3;v.push(C[i].x,C[i].y,C[i].z);for(let k=0;k<seg;k++){const p=i*seg+k,o=i*seg+(k+1)%seg;s>0?ix.push(c,o,p):ix.push(c,p,o)}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g.toNonIndexed()}
/* material con dibujo propio (telas, letreros) */
const mate=(o,k="tela",u={})=>{const t=_mt[k];return realista({MAPA:"",...(o.cara?{CARA:""}:{})},{map:{value:o.map},emi:{value:new T.Color(o.emissive||0)},uMt:{value:new T.Vector4(t[0]/20,t[1]/255,t[2]/255,t[3]/255)},...u},{side:o.side||T.FrontSide})};
const MAT={solido:realista(),chibi:realista({},{rim:{value:.62}},{side:T.DoubleSide}),luz:realista({LUZ:""},{rim:{value:7}}),estrella:realista({},{rim:{value:1.2},emi:{value:v3(.85,.55,.2)}}),objeto:realista({},{rim:{value:.9}})};
const DOBLE=o=>{o.side=T.DoubleSide;return o};
function lienzo(w,h,f){const c=document.createElement("canvas"),e=SUAVE&&w*h>1e5?(w>2100?.7:.6):1,g=c.getContext("2d");c.width=w*e;c.height=h*e;g.scale(e,e);f(g,w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=SUAVE?2:8;return t}
/* hojas dibujadas una por una: 0 ramillete · 1 fronda · 2 flores · 3 pasto. El color lo pone cada copa. */
const _hojas=()=>_hojas.t||(_hojas.t=(()=>{
  const N=512,c=document.createElement("canvas"),g=c.getContext("2d",{willReadFrequently:true});c.width=c.height=N;
  const hoja=(x,y,l,a,l0)=>{g.save();g.translate(x,y);g.rotate(a);const v=l0*255|0,k=g.createLinearGradient(0,-l*.2,0,l*.2);k.addColorStop(0,`rgb(${v*1.05|0},${v*1.08|0},${v*.9|0})`);k.addColorStop(.5,`rgb(${v*.7|0},${v*.75|0},${v*.6|0})`);k.addColorStop(1,`rgb(${v*.9|0},${v*.92|0},${v*.72|0})`);g.fillStyle=k;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.4,-l*.34,l,0);g.quadraticCurveTo(l*.4,l*.34,0,0);g.fill();g.strokeStyle=`rgba(${v},${v},${v*.7|0},.7)`;g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(l*.9,0);g.stroke();g.restore()};
  const en=(i,j,f)=>{g.save();g.beginPath();g.rect(i*256,j*256,256,256);g.clip();g.translate(i*256,j*256);f();g.restore()};
  en(0,1,()=>{for(let k=0;k<74;k++){const r=Math.random()<.35?azar(60,112):azar(0,80),a=azar(0,TAU);hoja(128+Math.cos(a)*r*.86,128+Math.sin(a)*r*.86,azar(24,46),azar(0,TAU),.36+k/74*.42+azar(0,.14))}});
  en(1,1,()=>{for(let k=0;k<30;k++){const y=250-k*8,l=108*Math.sin(Math.min(1,(k+4)/16)*1.57)*(1-Math.max(0,k-16)/17);for(const s of [-1,1]){g.fillStyle=`rgb(${[150,165,120].map(q=>q*azar(.75,1.2)|0)})`;g.beginPath();g.moveTo(128,y);g.lineTo(128+s*l,y-l*.42);g.lineTo(128,y-7);g.fill()}}g.strokeStyle="rgb(170,170,110)";g.lineWidth=4;g.beginPath();g.moveTo(128,255);g.lineTo(128,8);g.stroke()});
  en(0,0,()=>{for(let k=0;k<26;k++){const r=azar(10,108),a=azar(0,TAU),x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,v=.42+k/26*.4;for(let p=0;p<5;p++){const b=p/5*TAU+k;g.fillStyle=`rgb(${[255,250,255].map(q=>q*v*azar(.9,1)|0)})`;g.beginPath();g.ellipse(x+Math.cos(b)*10,y+Math.sin(b)*10,12,8,b,0,TAU);g.fill()}g.fillStyle="rgb(250,220,110)";g.beginPath();g.arc(x,y,4,0,TAU);g.fill()}});
  en(1,0,()=>{for(let k=0;k<22;k++){const x=azar(50,206),l=azar(80,244),d=azar(-66,66),v=azar(.5,.95);g.strokeStyle=`rgb(${[230,235,150].map(q=>q*v|0)})`;g.fillStyle=g.strokeStyle;const q=azar(4,7);g.beginPath();g.moveTo(x-q,256);g.quadraticCurveTo(x+d*.2-q,256-l*.6,x+d,256-l);g.quadraticCurveTo(x+d*.2+q,256-l*.6,x+q,256);g.fill()}});
  // se rellena el fondo transparente con el tono medio para que los bordes no se vean negros
  const d=g.getImageData(0,0,N,N),o=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=((N-1-y)*N+x)*4,b=(y*N+x)*4,q=d.data[a+3];for(let k=0;k<3;k++)o[b+k]=q>40?d.data[a+k]:[128,134,104][k];o[b+3]=q}
  const t=new T.DataTexture(o,N,N,T.RGBAFormat);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=SUAVE?1:4;t.needsUpdate=true;return t})());
const matHoja=()=>realista({HOJA:""},{map:{value:_hojas()},rim:{value:.10}},{side:T.DoubleSide});
const sombraHoja=()=>sombraHoja.m||(sombraHoja.m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:_hojas(),alphaTest:.4,side:T.DoubleSide}));
const LETRA='"Lilita One","Arial Black",Impact,sans-serif';
function ajusta(g,txt,x,y,w,px){g.font=`${px}px ${LETRA}`;const m=g.measureText(txt).width;if(m>w){px*=w/m;g.font=`${px}px ${LETRA}`}g.fillText(txt,x,y);return px}
const texBrillo=lienzo(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(.25,"rgba(255,255,255,.55)");r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});

/* ---------- Fachadas pintadas ---------- */
function ventana(g,x,y,w,h,{luz=true,marco="#5b3218",arco=false,reja=false}={}){
  g.fillStyle=marco;g.beginPath();
  if(arco){g.moveTo(x-5,y+h+4);g.lineTo(x-5,y+w/2);g.arc(x+w/2,y+w/2,w/2+5,Math.PI,0);g.lineTo(x+w+5,y+h+4)}else g.rect(x-5,y-5,w+10,h+10);g.fill();
  const k=g.createLinearGradient(0,y,0,y+h);if(luz){k.addColorStop(0,"#ffd98a");k.addColorStop(1,"#f29b3a")}else{k.addColorStop(0,"#2b3a57");k.addColorStop(1,"#182238")}
  g.fillStyle=k;g.beginPath();if(arco){g.moveTo(x,y+h);g.lineTo(x,y+w/2);g.arc(x+w/2,y+w/2,w/2,Math.PI,0);g.lineTo(x+w,y+h)}else g.rect(x,y,w,h);g.fill();
  g.fillStyle=marco;g.fillRect(x+w/2-2,y,4,h);g.fillRect(x,y+h*.45,w,4);
  if(reja){g.strokeStyle="#1b1b22";g.lineWidth=2;for(let i=0;i<=w;i+=7){g.beginPath();g.moveTo(x+i,y+h*.5);g.lineTo(x+i,y+h+3);g.stroke()}g.fillStyle="#1b1b22";g.fillRect(x-6,y+h*.5,w+12,4)}
}
function puerta(g,x,y,w,h,c="#6b3a1c",arco=false){
  g.fillStyle="#2a150a";g.beginPath();if(arco){g.moveTo(x-6,y+h);g.lineTo(x-6,y+w/2);g.arc(x+w/2,y+w/2,w/2+6,Math.PI,0);g.lineTo(x+w+6,y+h)}else g.rect(x-6,y-6,w+12,h+6);g.fill();
  g.fillStyle=c;g.beginPath();if(arco){g.moveTo(x,y+h);g.lineTo(x,y+w/2);g.arc(x+w/2,y+w/2,w/2,Math.PI,0);g.lineTo(x+w,y+h)}else g.rect(x,y,w,h);g.fill();
  g.strokeStyle="rgba(0,0,0,.35)";g.lineWidth=3;g.strokeRect(x+w*.1,y+h*.35,w*.33,h*.25);g.strokeRect(x+w*.57,y+h*.35,w*.33,h*.25);g.strokeRect(x+w*.1,y+h*.66,w*.33,h*.25);g.strokeRect(x+w*.57,y+h*.66,w*.33,h*.25);
  g.fillStyle="rgba(0,0,0,.45)";g.fillRect(x+w/2-1.5,y+(arco?0:0),3,h);
}
function vitrina(g,x,y,w,h){const k=g.createLinearGradient(0,y,0,y+h);k.addColorStop(0,"#fff3cf");k.addColorStop(1,"#ffc766");g.fillStyle="#2b2b33";g.fillRect(x-5,y-5,w+10,h+5);g.fillStyle=k;g.fillRect(x,y,w,h);
  const cs=["#d8322a","#16a79a","#f6b81a","#3d6fd1","#fff","#e77f2e"];for(let f=0;f<3;f++){const yy=y+h*(.36+f*.27);g.fillStyle="rgba(90,50,20,.6)";g.fillRect(x+4,yy,w-8,4);for(let i=x+8;i<x+w-14;i+=13){g.fillStyle=cs[(i*7+f*3|0)%6];const H=9+(i*13%9);g.fillRect(i,yy-H,9,H)}}}
/* o: {base, zocalo, letrero, fondo, tinta, pisos, tipo:"tienda"|"casa"} */
function fachada(o){
  const w=Math.round(lim(o.w*24,256,1024)),h=Math.round(o.h*48);
  return lienzo(w,h,(g)=>{
    const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,o.base);k.addColorStop(1,o.base);g.fillStyle=k;g.fillRect(0,0,w,h);
    for(let i=0;i<w*h/900;i++){g.fillStyle=`rgba(${Math.random()<.5?"0,0,0":"255,255,255"},.04)`;g.fillRect(Math.random()*w,Math.random()*h,azar(4,30),azar(2,8))}
    const pb=h-168;                                   // línea superior de la planta baja
    g.fillStyle=o.zocalo||"#8c3b22";g.fillRect(0,h-34,w,34);
    if(o.pisos>1){g.fillStyle="rgba(0,0,0,.18)";g.fillRect(0,pb-26,w,5);
      const n=Math.max(2,Math.round(w/150));for(let i=0;i<n;i++)ventana(g,(i+.5)*w/n-26,Math.max(16,pb-138),52,88,{luz:(i*7+w)%3!==0,reja:o.reja!==false})}
    if(o.tipo==="tienda"){
      const n=Math.max(2,Math.round(w/190));for(let i=0;i<n;i++){const cx=(i+.5)*w/n,a=w/n*.78;(i===(n>>1))?(vitrina(g,cx-a/2,pb+30,a,138),g.fillStyle="#1d1d26",g.fillRect(cx-3,pb+30,6,138)):vitrina(g,cx-a/2,pb+30,a,104)}
      g.fillStyle=o.fondo;g.fillRect(8,pb-34,w-16,56);g.fillStyle="rgba(255,255,255,.18)";g.fillRect(8,pb-34,w-16,8);
      g.fillStyle=o.tinta||"#fff";g.textAlign="center";g.textBaseline="middle";ajusta(g,o.letrero,w/2,pb-4,w-60,42);
    }else{
      const n=Math.max(2,Math.round(w/130));for(let i=0;i<n;i++){const cx=(i+.5)*w/n;i%2?puerta(g,cx-26,pb+34,52,134,o.puerta||"#7a3d18"):ventana(g,cx-26,pb+44,52,72,{luz:(i+w)%4!==1,reja:true})}
      if(o.letrero){g.fillStyle=o.fondo;g.fillRect(w*.2,pb-30,w*.6,44);g.fillStyle=o.tinta||"#fff";g.textAlign="center";g.textBaseline="middle";ajusta(g,o.letrero,w/2,pb-7,w*.55,34)}
    }
    if(o.pinta)o.pinta(g,w,h,pb);
  });
}
const matCara=t=>mate({map:t,cara:1},"cal");

/* Trazado del parque según la vista satelital. Con `ladrillo` pinta el piso real; sin él, el minimapa. */
function pintaParque(g,d,ladrillo,M=0,zonas=0){
  const L=d.lim,{borde,jardin:J,centro:[cx,cy,cr],sendas,llano}=d.plaza;
  const poli=(p,r)=>{g.beginPath();p.forEach(([x,y],i)=>{const q=p[(i+1)%p.length],o=p[(i+p.length-1)%p.length];if(r&&i===p.length-1){g.lineTo(x,y);g.quadraticCurveTo(o[0],y-93,p[0][0],p[0][1])}else i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()};
  const rayos=(w,c)=>{g.strokeStyle=c;g.lineWidth=w;for(const q of sendas){g.beginPath();g.moveTo(cx,cy);g.lineTo(q[0],q[1]);g.stroke()}};
  const T0="#b0583a",gris="#77747a";
  if(zonas){g.fillStyle="#f00";poli(borde.map(([x,y])=>[cx+(x-cx)*.957,cy+(y-cy)*.957]),1);g.fill();g.fillStyle="#0f0";g.fillRect(J[0],J[1],J[2]-J[0],J[3]-J[1]);rayos(76,"#000");rayos(60,"#f00");poli(llano);g.fillStyle="#f00";g.fill();g.beginPath();g.arc(cx,cy,cr,0,TAU);g.fill();return}
  if(!ladrillo){g.fillStyle="#54506a";g.fillRect(L[0],L[1],L[2]-L[0],L[3]-L[1]);poli(borde,1);g.fillStyle="#b0674a";g.fill();g.fillStyle="#39693f";g.fillRect(J[0],J[1],J[2]-J[0],J[3]-J[1]);rayos(60,"#b0674a");poli(llano);g.fillStyle="#b0674a";g.fill();g.beginPath();g.arc(cx,cy,cr,0,TAU);g.fill();return}
  // calles que siguen más allá del cuadro
  g.fillStyle="#45434f";g.fillRect(L[0],-M,110,ALTO+2*M);g.fillRect(L[2]-100,-M,100,ALTO+2*M);g.fillRect(-M,L[1],ANCHO+2*M,120);g.fillRect(-M,L[3]-92,ANCHO+2*M,92);
  g.fillStyle="#8d8783";g.fillRect(L[0]-34,L[1]+105,34,L[3]-L[1]-210);g.fillRect(L[2],L[1]+105,34,L[3]-L[1]-210);g.fillRect(L[0]+110,L[3],L[2]-L[0]-210,34);g.fillRect(L[0]+110,L[1]-34,L[2]-L[0]-210,44);
  g.save();g.globalAlpha=.5;g.fillStyle="#efe9dc";g.font="800 46px Nunito,sans-serif";g.textAlign="center";for(const [t,x,y,r] of [["Cra. 5",322,1110,-Math.PI/2],["Cra. 6",1662,700,-Math.PI/2]]){g.save();g.translate(x,y);g.rotate(r);g.fillText(t,0,0);g.restore()}g.restore();
  // andén de concreto y gradas
  poli(borde,1);g.lineJoin="round";g.strokeStyle="#6a6664";g.lineWidth=16;g.stroke();g.fillStyle="#a59c92";g.fill();
  g.strokeStyle="rgba(60,50,50,.55)";g.lineWidth=2;for(const x of [1597,1589,1581]){g.beginPath();g.moveTo(x,250);g.lineTo(x,1400);g.stroke()}
  g.save();poli(borde.map(([x,y])=>[cx+(x-cx)*.957,cy+(y-cy)*.957]),1);g.clip();
  const cs=["#b45c3c","#bd6643","#a95336","#c26c49","#b05a40"];ladrillo(J[0]-130,220,1620,1420,cs,17,17);
  g.fillStyle=gris;for(let x=J[0]-60;x<1620;x+=122)g.fillRect(x,220,15,1200);for(let y=262;y<1420;y+=122)g.fillRect(360,y,1260,15);
  g.fillStyle="rgba(0,0,0,.16)";for(let x=360;x<1620;x+=15)for(let y=262;y<1420;y+=122)g.fillRect(x,y,1.5,15);
  g.restore();
  // jardines con bordillo blanco y rojo
  const verde=(f)=>{g.fillStyle="#3f6e34";f();};
  const m=9;g.fillStyle="#efe8da";g.fillRect(J[0]-m,J[1]-m,J[2]-J[0]+2*m,J[3]-J[1]+2*m);g.fillStyle="#a63a2a";g.fillRect(J[0]-3,J[1]-3,J[2]-J[0]+6,J[3]-J[1]+6);verde(()=>g.fillRect(J[0],J[1],J[2]-J[0],J[3]-J[1]));
  for(let i=0;i<9000;i++){g.fillStyle=elige(["rgba(120,170,70,.35)","rgba(30,60,25,.35)","rgba(160,120,70,.25)","rgba(80,130,50,.4)"]);g.fillRect(azar(J[0],J[2]),azar(J[1],J[3]),azar(2,7),azar(2,6))}
  for(let i=0;i<420;i++){g.fillStyle=elige(["#e88bb5","#f2c14a","#f5efe0"]);g.fillRect(azar(J[0],J[2]),azar(J[1],J[3]),3.4,3.4)}
  const zona=(p)=>{p(12,"#efe8da");p(5,"#a63a2a")};
  const llanoR=(q,c)=>{poli(llano);g.strokeStyle=c;g.lineWidth=q*2;if(q)g.stroke();g.fillStyle=c;g.fill()},cir=(q,c)=>{g.beginPath();g.arc(cx,cy,cr+q,0,TAU);g.fillStyle=c;g.fill()};
  zona((q,c)=>{rayos(60+q*2,c);llanoR(q,c);cir(q,c)});
  rayos(60,T0);llanoR(0,T0);cir(0,T0);
  // baldosa dentro de sendas, plazoleta y ruedo central (recorte = unión de las tres)
  g.save();g.beginPath();for(const q of sendas){const a=Math.atan2(q[1]-cy,q[0]-cx),u=-Math.sin(a)*30,v=Math.cos(a)*30;g.moveTo(cx+u,cy+v);g.lineTo(q[0]+u,q[1]+v);g.lineTo(q[0]-u,q[1]-v);g.lineTo(cx-u,cy-v);g.closePath()}g.clip();ladrillo(400,250,1600,1400,cs,17,17);g.restore();
  g.save();poli(llano);g.clip();ladrillo(480,840,830,1400,["#c07450","#b96a48","#c67c58"],17,17);g.strokeStyle="#cdbfa8";g.lineWidth=9;for(let k=0;k<5;k++){g.beginPath();g.moveTo(460+k*95,860);g.lineTo(760+k*95,1340);g.moveTo(820-k*95,860);g.lineTo(500-k*30,1340);g.stroke()}g.restore();
  g.save();g.beginPath();g.arc(cx,cy,cr,0,TAU);g.clip();const f=["#a8543c","#b45f45","#9d4c37","#b96a50"],R0=d.items.find(i=>i.k==="fuente");for(let r=215;r>95;r-=15){const n=Math.round(TAU*r/19);for(let i=0;i<n;i++){g.beginPath();g.arc(R0.x,R0.y,r,i*TAU/n,(i+.93)*TAU/n);g.strokeStyle=elige(f);g.lineWidth=13.4;g.stroke()}}
  g.strokeStyle=gris;g.lineWidth=6;for(let k=0;k<8;k++){const a=k*TAU/8+.39;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*230,cy+Math.sin(a)*230);g.stroke()}g.restore();
  // atrio de la iglesia y cebras
  g.fillStyle="#c9c0b2";g.fillRect(412,L[1]-34,520,64);g.fillStyle="rgba(70,60,60,.5)";for(const y of [116,123,130])g.fillRect(412,y,520,2);
  g.fillStyle="rgba(240,236,225,.6)";for(let i=0;i<7;i++){g.fillRect(960+i*14,150,8,70);g.fillRect(314+i*12,1160,7,56);g.fillRect(960+i*14,1424,8,60)}
}

/* Mundo: grupo + cosas que se animan */
class Mundo{
  constructor(id){
    this.def=MAPAS[id];this.g=new T.Group();this.sol=new Lote;this.luz=new Lote;this.ver=new Lote;this.anim=[];this.halos=[];this.copas=[];this.ptos=[];
    this.suelo();
    for(const i of this.def.items)(this["k_"+i.k]||(()=>{})).call(this,i,X(i.x),Z(i.y));
    this[id==="parque"?"bordeParque":"bordeCalle"]();
    this.cielo();
    this.pintaLuces();this.g.add(...this.sol.losas(DOBLE(MAT.solido),true,true),...this.luz.losas(MAT.luz,false,false,60),...this.ver.losas(matHoja(),true,true));this.polvo();
    this.haloPuntos();
    this.cola=SUAVE?this.g.children.filter(o=>o.visible):[];for(const o of this.cola)o.visible=false; // entran de a tres por cuadro
  }
  add(o){this.g.add(o);return o}
  plano(t,x,y,z,w,h,ry=0,mat){const m=new T.Mesh(new T.PlaneGeometry(w,h),mat||matCara(t));m.position.set(x,y,z);m.rotation.y=ry;return this.add(m)}
  halo(x,y,z,c,t=2.6,parp=0){this.halos.push([x,y,z,c,t,parp])}
  haloPuntos(){
    const p=[],c=[],s=[],f=[];for(const h of this.halos){p.push(h[0],h[1],h[2]);const k=lin(h[3]);c.push(k.r,k.g,k.b);s.push(h[4]);f.push(h[5]?Math.random()*6+1:0)}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setAttribute("tam",new T.Float32BufferAttribute(s,1));g.setAttribute("fase",new T.Float32BufferAttribute(f,1));
    this.matHalo=new T.ShaderMaterial({uniforms:{t:{value:0},alto:{value:600},m:{value:texBrillo}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`attribute vec3 color;attribute float tam,fase;uniform float t,alto;varying vec3 c;void main(){float k=fase>0.?.65+.35*sin(t*2.6+fase*5.):1.;c=color*k;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(${SUAVE?"80.":"220."},tam*.7*alto/-p.z);gl_Position=projectionMatrix*p;}`,
      fragmentShader:"uniform sampler2D m;varying vec3 c;void main(){float a=texture2D(m,gl_PointCoord).a;gl_FragColor=vec4(c*a*a*.5,1.);}"});
    const m=new T.Points(g,this.matHalo);m.frustumCulled=false;this.add(m)}
  /* mapa cenital de luz de faroles (color) y contacto con el piso (alfa): lo leen todos los materiales */
  pintaLuces(){
    const W=SUAVE?192:320,H=W,x0=X(0)-14,z0=Z(0)-14,w=ANCHO*S+28,h=ALTO*S+28,c=document.createElement("canvas"),g=c.getContext("2d",{willReadFrequently:true});c.width=W;c.height=H;const sx=W/w,sz=H/h;
    g.fillStyle="#000";g.fillRect(0,0,W,H);g.setTransform(sx,0,0,sz,-x0*sx,-z0*sz);g.globalCompositeOperation="lighter";
    for(const [x,y,z,k,t] of this.halos){if(Math.abs(x)>ANCHO*S*.5+9||Math.abs(z)>ALTO*S*.5+9||y>11)continue;const r=t<2?2.6:Math.min(9.5,t*1.35),q=new T.Color(k),a=t<2?.10:.62*Math.min(1,t/6),s=g.createRadialGradient(x,z,0,x,z,r),C=f=>`rgba(${q.r*255|0},${q.g*255|0},${q.b*255|0},${a*f})`;s.addColorStop(0,C(1));s.addColorStop(.35,C(.5));s.addColorStop(1,C(0));g.fillStyle=s;g.fillRect(x-r,z-r,2*r,2*r)}
    const L=g.getImageData(0,0,W,H).data;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation="source-over";g.fillStyle="#fff";g.fillRect(0,0,W,H);g.setTransform(sx,0,0,sz,-x0*sx,-z0*sz);g.globalCompositeOperation="multiply";
    for(const i of this.def.items){const r=(i.r||Math.max(i.w||0,i.h||0)/2)*S*1.55;if(!r)continue;const x=X(i.x),z=Z(i.y),q=g.createRadialGradient(x,z,r*.4,x,z,r);q.addColorStop(0,"rgba(0,0,0,.72)");q.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=q;g.fillRect(x-r,z-r,2*r,2*r)}
    const B=this.def.lim;g.globalCompositeOperation="multiply";for(const [a,b,dx,dz] of [[X(B[0])-1.6,0,1,0],[X(B[2])+1.6,0,-1,0],[0,Z(B[1])-1.6,0,1],[0,Z(B[3])+1.6,0,-1]]){const q=g.createLinearGradient(a,b,a+dx*2.2,b+dz*2.2);q.addColorStop(0,"rgba(0,0,0,.6)");q.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=q;dx?g.fillRect(dx>0?a:a-2.2,z0,2.2,h):g.fillRect(x0,dz>0?b:b-2.2,w,2.2)}
    const A=g.getImageData(0,0,W,H).data,o=new Uint8Array(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,b=x<1||y<1||x>W-2||y>H-2;for(let k=0;k<3;k++)o[i+k]=b?0:L[i+k];o[i+3]=b?255:A[i]}
    const t=new T.DataTexture(o,W,H,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;if(U.luces.value)U.luces.value.dispose();U.luces.value=t;U.lucesE.value.set(x0,z0,1/w,1/h)}
  /* 10 · motas de polvo que flotan alrededor de la cámara */
  polvo(){
    const N=SUAVE?170:420,p=new Float32Array(N*3);for(let i=0;i<N*3;i++)p[i]=Math.random()*30;const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));
    const m=new T.Points(g,new T.ShaderMaterial({uniforms:{t:U.t,sol:U.sol,alto:this.matHaloAlto||(this.matHaloAlto={value:600})},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:"uniform float t,alto;uniform vec3 sol;varying float a;void main(){vec3 q=position+vec3(sin(t*.3+position.y)*.6+t*.35,sin(t*.4+position.x)*.5+t*.05,cos(t*.27+position.x)*.6);vec3 w=mod(q-cameraPosition,30.)-15.+cameraPosition;w.y=mod(q.y,7.);vec4 v=viewMatrix*vec4(w,1.);float s=max(dot(normalize(w-cameraPosition),sol),0.);a=(.10+1.3*s*s)*smoothstep(1.,4.,-v.z)*smoothstep(15.,9.,-v.z);gl_PointSize=clamp(.035*alto/-v.z,1.,5.);gl_Position=projectionMatrix*v;}",
      fragmentShader:"varying float a;void main(){vec2 d=gl_PointCoord-.5;gl_FragColor=vec4(vec3(1.5,.95,.55)*a*smoothstep(.25,.0,dot(d,d)),1.);}"}));m.frustumCulled=false;m.layers.set(1);this.add(m)}
  /* ---------- suelo pintado con luces cálidas incluidas ---------- */
  suelo(){
    const d=this.def,E=1.024,M=d.plaza?300:200,w=Math.round((ANCHO+2*M)*E*.85),h=Math.round((ALTO+2*M)*E*.85),k=w/(ANCHO+2*M);
    const t=lienzo(w,h,(g)=>{
      g.scale(k,k);g.translate(M,M);
      g.fillStyle="#3b3a47";g.fillRect(-M,-M,ANCHO+2*M,ALTO+2*M);
      for(let i=0;i<5000;i++){g.fillStyle=Math.random()<.5?"rgba(255,255,255,.03)":"rgba(0,0,0,.07)";g.fillRect(azar(-M,ANCHO+M),azar(-M,ALTO+M),azar(3,16),azar(2,7))}
      const ladrillo=(x0,y0,x1,y1,cs)=>{g.fillStyle=cs[0];g.fillRect(x0,y0,x1-x0,y1-y0);g.globalAlpha=.10;for(let i=0;i<(x1-x0)*(y1-y0)/9000;i++){g.fillStyle=elige(cs);g.beginPath();g.ellipse(azar(x0,x1),azar(y0,y1),azar(20,90),azar(20,70),azar(0,3),0,TAU);g.fill()}g.globalAlpha=1};
      if(d.plaza){
        pintaParque(g,d,ladrillo,M);
      }else{
        const L=d.lim;ladrillo(-M,L[1],ANCHO+M,L[3],["#6d6672","#75707c","#645e6b","#7c7480"],34,20);
        g.fillStyle="#9b9088";g.fillRect(-M,L[1]-90,ANCHO+2*M,90);g.fillRect(-M,L[3],ANCHO+2*M,90);g.fillStyle="#5a5560";g.fillRect(-M,L[1]-3,ANCHO+2*M,6);g.fillRect(-M,L[3]-3,ANCHO+2*M,6);
        for(let i=0;i<900;i++){g.fillStyle=elige(["#f6b81a","#e2352b","#3d6fd1","#fff","#16a79a"]);g.globalAlpha=.55;g.fillRect(azar(0,ANCHO),azar(L[1],L[3]),4,3)}g.globalAlpha=1;
      }
    });
    // qué hay en cada punto: rojo ladrillo, verde jardín, negro asfalto o concreto
    const mk=lienzo(1024,820,(g,W,H)=>{const a=W/(ANCHO+2*M),b=H/(ALTO+2*M);g.fillStyle="#000";g.fillRect(0,0,W,H);g.setTransform(g.getTransform().multiply(new DOMMatrix([a,0,0,b,M*a,M*b])));if(d.plaza)pintaParque(g,d,null,M,1);else{const L=d.lim;g.fillStyle="#f00";g.fillRect(-M,L[1],ANCHO+2*M,L[3]-L[1])}});mk.encoding=T.LinearEncoding;
    const m=new T.Mesh(new T.PlaneGeometry((ANCHO+2*M)*S,(ALTO+2*M)*S).rotateX(-Math.PI/2),realista({MAPA:"",SUELO:""},{map:{value:t},mascara:{value:mk},rim:{value:0}}));m.receiveShadow=true;m.layers.set(1);m.renderOrder=8;this.add(m);
    const l=new Lote;l.usa("hierba").geo(new T.PlaneGeometry(620,620).rotateX(-Math.PI/2),"#3a4327",0,-.06,0);const f=l.malla(MAT.solido,false);f.layers.set(1);f.renderOrder=8;this.add(f);
    if(d.plaza){ // pasto de verdad en los jardines
      const c=mk.image,q=c.getContext("2d").getImageData(0,0,c.width,c.height).data,J=d.plaza.jardin;for(let i=0;i<(SUAVE?2600:6500);i++){const x=azar(J[0],J[2]),y=azar(J[1],J[3]),k=((y+M)/(ALTO+2*M)*c.height|0)*c.width+((x+M)/(ANCHO+2*M)*c.width|0);if(q[k*4+1]<200)continue;const h=azar(.22,.42);this.ver.hoja(elige(["#6f8a35","#56752c","#829a45","#4a6a28"]),X(x),h*.46,Z(y),azar(.35,.6),0,1,0,3,Math.random()*Math.PI,0,0,h)}}
  }
  /* ---------- objetos ---------- */
  /* Fuente y monumento: pileta azul de borde blanco, anillo de césped con muro de ladrillo,
     pórtico blanco con ventana y la mujer dorada que mira hacia la iglesia a través de él. */
  k_fuente(i,x,z){
    const s=this.sol,R=i.r*S,r=R*.72;
    s.geo(new T.CylinderGeometry(R,R+.05,.62,44,1,true),"#a9502f",x,.31,z);s.geo(new T.RingGeometry(R-.42,R+.08,44),"#c26a42",x,.63,z,1,1,1,-Math.PI/2);
    for(let k=0;k<44;k++){const a=k/44*TAU;s.caja(k%2?"#b75f3b":"#8f3f26",x+Math.cos(a)*(R-.16),.6,z+Math.sin(a)*(R-.16),.52,.12,.6,-a)}
    s.geo(new T.RingGeometry(r,R-.4,44),"#4f8f3c",x,.55,z,1,1,1,-Math.PI/2);
    s.geo(new T.CylinderGeometry(r,r+.05,.4,44,1,true),"#f4f2ec",x,.72,z);s.geo(new T.RingGeometry(r-.34,r+.02,44),"#ffffff",x,.93,z,1,1,1,-Math.PI/2);
    s.geo(new T.CylinderGeometry(r-.32,r-.32,.5,44,1,true),"#1f4f9c",x,.7,z,-1,1,1);
    s.usa("cal").geo(new T.CircleGeometry(r-.32,40),"#5f9fb4",x,.47,z,1,1,1,-Math.PI/2);s.usa(null);
    const a=new T.Mesh(new T.CircleGeometry(r-.3,44).rotateX(-Math.PI/2),matAgua());a.position.set(x,.84,z);a.renderOrder=2;a.layers.set(1);this.add(a);U.fuente.value.set(x,z,r-.3,.84);
    // pórtico (al norte) con base vinotinto
    const pz=z-.75,W=2.3,H=8.6,b="#f3f3f6",G=.75,v0=4.7,v1=7.7,a0=.5;
    s.caja("#4a1d18",x,.95,pz,W+.06,.9,G+.06);for(const k of [-1,1])s.caja(b,x+k*(W/2+a0/2)/2,H/2+.6,pz,(W-a0*2+.0)/2,H-1.2,G);
    s.caja(b,x,(v0+1.2)/2+.1,pz,a0*2,v0-1.2,G);s.caja(b,x,(H+v1)/2,pz,a0*2,H-v1,G);
    // pedestal quebrado de tableta vinotinto (al sur)
    const p=[[1.0,0,"#4d1f19"],[1.12,.06,"#56241c"],[1.0,.14,"#451b15"],[1.12,.04,"#50211b"]];for(let k=0;k<4;k++){s.caja(p[k][2],x+p[k][1]*2-.12,.7+k*1.05+.52,z+.75,p[k][0]*1.35,1.04,1.35);s.caja("#2e100c",x+p[k][1]*2-.12,.7+k*1.05+1.03,z+.75,p[k][0]*1.36,.035,1.36);s.caja("#2e100c",x+p[k][1]*2-.12,.7+k*1.05+.52,z+.75,.035,1.04,1.37)}
    // escultura dorada: vestido largo, manos atrás, mirada al norte
    const o="#c9963a",o2="#a87828",y=4.9,q=z+.72,l=new Lote;
    l.geo(new T.CylinderGeometry(.27,.62,1.75,14),o,x,y+.87,q,1.05,1,.85);for(let k=0;k<9;k++){const g0=k/9*TAU;l.palo(k%2?o2:"#d8a94c",[x+Math.cos(g0)*.27,y+1.7,q+Math.sin(g0)*.22],[x+Math.cos(g0)*.62,y+.03,q+Math.sin(g0)*.5],.1)}
    l.geo(new T.CylinderGeometry(.3,.26,.75,12),o,x,y+2.05,q,1.05,1,.75);l.caja(o2,x,y+1.76,q,.56,.09,.44);l.geo(geoms.esf,o,x,y+2.36,q,.86,.34,.5);
    l.tronco(o,x,y+2.62,q,.09,.11,.28,8);l.esf(o,x,y+2.9,q-.03,.36,.44,.38);l.esf(o2,x,y+2.94,q+.07,.46,.5,.4);l.esf(o2,x,y+2.6,q+.17,.5,.6,.26);
    for(const k of [-1,1]){l.palo(o,[x+k*.4,y+2.36,q],[x+k*.42,y+1.95,q+.22],.15);l.palo(o,[x+k*.42,y+1.95,q+.22],[x+k*.08,y+1.62,q+.4],.12)}
    l.usa("oro");this.add(l.malla(MAT.objeto));
    // surtidores bajos alrededor
    const N=140,pos=new Float32Array(N*3),g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(pos,3));
    const pt=new T.Points(g,new T.PointsMaterial({color:lin("#d5f3ff"),size:.11,map:texBrillo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));pt.frustumCulled=false;this.add(pt);
    this.anim.push(t=>{for(let k=0;k<N;k++){const u=(t*.8+k/N*7)%1,an=(k%10)/10*TAU+.3,rr=r-.7-u*1.1;pos[k*3]=x+Math.cos(an)*rr;pos[k*3+1]=.8+u*3.6-u*u*3.6;pos[k*3+2]=z+Math.sin(an)*rr}g.attributes.position.needsUpdate=true});
    for(const [u,v] of [[-1,1],[1,1],[1,-1],[-1,-1]]){this.luz.caja("#fff0c0",x+u*(R-.9)*.7,.7,z+v*(R-.9)*.7,.3,.2,.3);this.halo(x+u*(R-.9)*.7,1,z+v*(R-.9)*.7,"#ffdf9a",4)}
    this.halo(x,5.8,z+1.5,"#ffca70",6);this.halo(x,1.2,z,"#3aa0e0",7);
  }
  /* pieza girada: u a lo largo, v de lado */
  gira(x,z,ry,l=this.sol){const c=Math.cos(ry),k=Math.sin(ry),P=(u,v)=>[x+u*c+v*k,z-u*k+v*c];return {P,caja:(co,u,y,v,w,h,d,rx=0,rz=0)=>{const p=P(u,v);l.caja(co,p[0],y,p[1],w,h,d,ry,rx,rz)},cil:(co,u,y,v,d,h,rx=0)=>{const p=P(u,v);l.cil(co,p[0],y,p[1],d,h,d,rx,ry)},esf:(co,u,y,v,w,h=w,d=w)=>{const p=P(u,v);l.esf(co,p[0],y,p[1],w,h,d,0,ry)}}}
  /* casa del árbol: caseta pintada abajo, mirador de madera roja arriba y escalera */
  k_casita(i,x,z){
    const s=this.sol,w=i.w*S,d=i.h*S,m="#8e3a26",m2="#6d2a1b";s.caja("#efe9dc",x,1.35,z,w-.9,2.7,d-.9);s.caja("#c9c1b4",x,.15,z,w-.6,.3,d-.6);
    for(const [a,y,c] of [[-1.1,.9,"#2b62c4"],[.2,1.8,"#1b1b22"],[1.1,.8,"#16a79a"],[-.5,2.1,"#e2352b"]])for(const b of [-1,1])s.caja(c,x+a,y,z+b*(d/2-.44),.6,.5,.05,0,0,a);
    s.caja("#3a2012",x+w/2-.44,1.1,z,.06,2,1);
    for(const a of [-1,1])for(const b of [-1,1])s.tronco(m2,x+a*(w/2-.15),2.3,z+b*(d/2-.15),.13,.16,4.6,7);
    s.caja(m,x,2.95,z,w+.5,.18,d+.5);for(let k=0;k<8;k++)s.caja(m2,x-w/2+k*w/7,3.05,z,.06,.03,d+.5);
    for(const y of [3.5,4.05])for(const b of [-1,1]){s.caja(m,x,y,z+b*(d/2+.15),w+.5,.13,.1);s.caja(m,x+b*(w/2+.15),y,z,.1,.13,d+.5)}for(let k=0;k<9;k++)for(const b of [-1,1])s.caja(m,x-w/2-.1+k*(w+.2)/8,3.55,z+b*(d/2+.15),.1,1.1,.08);
    const e=[x-w/2-2.2,0,z+d/2-.5],f=[x-w/2-.1,2.95,z+d/2-.5];for(const o of [0,-.9])s.palo(m2,[e[0],e[1],e[2]+o],[f[0],f[1],f[2]+o],.16);for(let k=1;k<9;k++)s.caja(m,e[0]+(f[0]-e[0])*k/9,2.95*k/9,z+d/2-.95,.4,.09,.95);
    this.luz.esf("#ffdf9a",x,4.3,z,.35);s.palo("#17171d",[x,3,z],[x,4.2,z],.07);this.halo(x,4.2,z,"#ffb450",8);
  }
  k_seto(i,x,z){const s=this.sol,v=i.al>i.an,L=Math.max(i.an,i.al)*S,n=Math.round(L/.62);for(let k=0;k<n;k++){const a=-L/2+(k+.5)*L/n;this.ver.mata(["#4d7a2c","#3d6a26","#5d8a34"],v?x:x+a,.45,v?z+a:z,.95,azar(.85,1),.95,{t:.46,den:24})}}
  k_guayacan(i,x,z){
    const s=this.sol,h=2.7,m="#6a4a33";s.caja("#8fc4d6",x,.22,z,2.5,.44,2.5);s.caja("#dbeef3",x,.45,z,2.6,.06,2.6);s.caja("#4b8a38",x,.47,z,2.2,.06,2.2);
    s.tronco("#f2efe8",x,1.3,z,.15,.2,1.7,8);s.tronco(m,x,2.5,z,.13,.15,.9,8);const P=[];
    for(let k=0;k<7;k++){const a=k/7*TAU+x,r=azar(1.3,2),y=h+azar(1.3,2.3),q=[x+Math.cos(a)*r,y,z+Math.sin(a)*r];s.palo(m,[x,h,z],q,.1);P.push([["#e59ac0","#eab0cf","#d684b0"][k%3],q[0]-x,y-h-2+.3,q[2]-z,1.75,1.35]);P.push([["#eab0cf","#6f8f42","#e59ac0"][k%3],(q[0]-x)*.55,y-h-1.6,(q[2]-z)*.55,1.4,1.1])}
    P.unshift(["#e59ac0",0,.5,0,2,1.5]);this.copa(x,h+2,z,P,2)}
  k_plateada(i,x,z){ // palma plateada (Bismarckia): hojas en abanico gris azulado
    const s=this.sol,h=1.5;s.tronco("#6d5a48",x,h/2,z,.34,.42,h,9);for(let k=0;k<13;k++){const a=k*2.4,e=.2+k/13*1.15,l=1.15,c=[x+Math.cos(a)*Math.cos(e)*l,h+Math.sin(e)*l,z+Math.sin(a)*Math.cos(e)*l];s.palo("#8ba39a",[x,h,z],c,.09);
      // abanico plegado: 12 pliegues entre el eje de la hoja y el costado
      const D=[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)],U=[-Math.sin(a),0,Math.cos(a)],O=[-Math.cos(a)*Math.sin(e),Math.cos(e),-Math.sin(a)*Math.sin(e)],v=[],q=(t,r,o)=>[0,1,2].map(m=>c[m]+D[m]*Math.cos(t)*r+U[m]*Math.sin(t)*r+O[m]*o);
      for(let j=0;j<12;j++){const t0=-1.9+j*3.8/12,t1=t0+3.8/12,tm=(t0+t1)/2,A=q(t0,.72,-.05),B=q(tm,1,.05),C=q(t1,.72,-.05);v.push(...c,...A,...B,...c,...B,...C,...c,...B,...A,...c,...C,...B)}
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.computeVertexNormals();s.usa("hoja").geo(g,["#6f8c80","#869f94","#5d7a6e"][k%3],0,0,0);s.usa(null)}}
  k_bolo(i,x,z){const s=this.sol;s.tronco("#efe8da",x,.25,z,i.r*S,i.r*S+.06,.5,18);s.tronco("#a63a2a",x,.51,z,i.r*S,i.r*S,.05,18);s.tronco("#4b8a38",x,.54,z,i.r*S-.15,i.r*S-.15,.05,18);s.tronco("#efe8da",x,1.1,z,.14,.16,1.2,8);this.ver.mata(["#3a6b2a","#4c8034","#2f5a24"],x,2.35,z,2.5,1.6,2.5,{t:.62,den:6})}
  k_jardinera(i,x,z){const s=this.sol,D=[[-1.05,.22,.72],[-.35,-.08,.75],[.4,-.05,.78],[1.1,.3,.74]];for(const [a,b,r] of D)s.tronco("#efe8da",x+a,.16,z+b,r,r+.05,.32,18);for(const [a,b,r] of D){s.tronco("#4b8a38",x+a,.33,z+b,r-.13,r-.13,.06,18);for(let k=0;k<4;k++)this.ver.mata([["#5f8f38"],["#6c9a3c"],["#e88bb5","#f0b0cc"],["#4c7a30"]][k],x+a+Math.cos(k*1.6+a)*r*.45,.5,z+b+Math.sin(k*1.6+a)*r*.45,.5,.44,.5,{t:.3,den:26,celda:k===2?2:0})}}
  k_carro(i,x,z){ // los Renault de la plaza
    const g=this.gira(x,z,i.h>i.w?Math.PI/2:0),L=Math.max(i.w,i.h)*S,W=Math.min(i.w,i.h)*S*.95,n="#17181f";
    const ry=i.h>i.w?Math.PI/2:0,pf=(q,an,c,m,b=.05)=>{const f=new T.Shape();q.forEach(([a,b2],k)=>f[k?"lineTo":"moveTo"](a,b2));const e=new T.ExtrudeGeometry(f,{depth:an-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2});e.translate(0,0,-an/2+b);this.sol.usa(m).geo(e,c,x,0,z,1,1,1,0,ry);this.sol.usa(null)},H=L/2;
    pf([[-H+.05,.36],[H-.06,.36],[H-.02,.62],[H-.10,.90],[H*.42,1.03],[-H+.05,1.03],[-H,.7]],W,i.c,"pintura",.07);
    pf([[H*.40,1.02],[H*.14,1.50],[-H+.32,1.52],[-H+.08,1.02]],W-.22,"#0d1118","vidrio",.05);
    pf([[H*.15,1.47],[H*.10,1.57],[-H+.40,1.58],[-H+.28,1.48]],W-.16,i.c,"pintura",.05);
    for(const [u,t] of [[H*.27,-.5],[-.12*H,0],[-.52*H,0],[-H+.22,.22]])for(const v of [-1,1]){const p=g.P(u,v*(W/2-.12));this.sol.usa("pintura").caja(i.c,p[0],1.26,p[1],.07,.54,.05,ry,0,t);this.sol.usa(null)}
    g.caja("#c9c9cf",0,.62,W/2+.005,L*.86,.035,.03);g.caja("#c9c9cf",0,.62,-W/2-.005,L*.86,.035,.03);g.caja("#17181f",H+.0,.70,0,.04,.16,W*.55);
    for(const u of [-L*.31,L*.31])for(const v of [-1,1]){const p=g.P(u,v*(W/2-.08));this.sol.geo(new T.CylinderGeometry(.36,.36,.24,12),n,p[0],.36,p[1],1,1,1,Math.PI/2,ry);const q=g.P(u,v*(W/2+.045));this.sol.geo(new T.CylinderGeometry(.2,.2,.03,12),"#c9c9cf",q[0],.36,q[1],1,1,1,Math.PI/2,ry)}
    g.caja("#c9c9cf",L/2+.03,.46,0,.09,.12,W);g.caja("#c9c9cf",-L/2-.03,.46,0,.09,.12,W);for(const v of [-1,1]){const p=g.P(L/2,v*W*.34),q=g.P(-L/2,v*W*.36);this.luz.esf("#fff0c0",p[0],.8,p[1],.26);this.luz.esf("#ff5040",q[0],.8,q[1],.2)}
    if(i.c2){for(const v of [-.7,0,.7])g.caja(n,-.35,1.66,v,2.4,.04,.04);for(const u of [-1.5,-.35,.8])g.caja(n,u,1.72,0,.06,.06,1.5);g.cil(n,-.7,1.86,0,.8,.24)}}
  k_letrero(i,x,z){
    this.sol.caja("#d9d2c6",x,.18,z,i.w*S+.4,.36,1.5);
    const txt="YO♥AMO ÁBREGO",cs=["#e2352b","#f6b81a","#16a79a","#3d6fd1","#e77f2e"];
    const t=lienzo(1024,150,(g)=>{g.textBaseline="alphabetic";g.lineJoin="round";g.font=`118px ${LETRA}`;let p=[...txt],an=p.map(c=>c==="♥"?104:g.measureText(c).width+5),tt=an.reduce((a,b)=>a+b,0),e=Math.min(1,1000/tt),px=12;g.setTransform(e,0,0,1,0,0);
      p.forEach((c,k)=>{if(c==="♥"){const cx=px/e+50;g.fillStyle="#fff";const f=(q)=>{g.beginPath();g.moveTo(cx,132+q);g.bezierCurveTo(cx-85-q,72,cx-50,8-q,cx,48-q);g.bezierCurveTo(cx+50,8-q,cx+85+q,72,cx,132+q);g.fill()};f(7);g.fillStyle="#e2352b";f(0)}
        else{g.lineWidth=14;g.strokeStyle="#fff";g.strokeText(c,px/e,130);g.fillStyle=cs[k%5];g.fillText(c,px/e,130)}px+=an[k]*e})});
    for(let k=0;k<7;k++){const f=k===0||k===6,m=new T.Mesh(new T.PlaneGeometry(i.w*S,2.45),mate({map:t,side:T.DoubleSide},"pintura"));m.position.set(x,1.55,z-.36+k*.12);if(k===0)m.rotation.y=Math.PI;this.add(m)}
    this.halo(x-4,.6,z+1,"#ff9a50",4);this.halo(x+4,.6,z+1,"#ff9a50",4)}
  copa(x,y,z,partes,flor){ // copa aparte: se vuelve translúcida si tapa al jugador
    const l=new Lote;for(const [c,a,b,d,t,al] of partes){const k=new T.Color(c),h=k.getHSL({}),vs=[0,1,2].map(i=>"#"+new T.Color().setHSL(h.h+[-.02,.015,.03][i],h.s*[.9,.75,.85][i],lim(h.l*[.8,1.05,1.3][i],0,.92)).getHexString());l.mata(vs,x+a,y+b,z+d,t,al||t*.8,t,{celda:flor&&h.h>.8?2:0})}
    const mat=matHoja(),m=l.malla(mat);this.add(m);this.copas.push({m,x,y,z,mat,r:partes[0][4]*.62,o:1})}
  matera(i,x,z,R){const s=this.sol;if(i.m){s.tronco("#efe8da",x,.25,z,R,R+.06,.5,20);s.tronco("#a63a2a",x,.52,z,R,R,.06,20);s.tronco("#4b8a38",x,.56,z,R-.18,R-.18,.04,20)}else{s.caja("#efe8da",x,.22,z,R*1.8,.44,R*1.8);s.caja("#a63a2a",x,.48,z,R*1.8,.1,R*1.8);s.caja("#4b8a38",x,.54,z,R*1.8-.36,.06,R*1.8-.36)}}
  k_arbol(i,x,z){
    const s=this.sol,R=i.r*S,h=i.p?azar(5.2,6.4):azar(4.3,5.2);if(i.p)s.tronco("#f2efe8",x,.4,z,.42,.5,.85,9);else this.matera(i,x,z,R);
    s.tronco("#5d3d25",x,h/2+1.2,z,.26,.34,h,9);s.tronco("#f2efe8",x,1.45,z,.36,.42,1.5,9);s.tronco("#d6322a",x,2.3,z,.355,.36,.24,9);
    s.palo("#5d3d25",[x,h,z],[x+1.2,h+1.5,z+.5],.22);s.palo("#5d3d25",[x,h,z],[x-1.1,h+1.4,z-.6],.22);
    const v=["#2f7a3e","#3b8f49","#276a37","#4aa052"],e=i.p?1.28:1.08;this.copa(x,h+2,z,[[v[0],0,.4,0,4.6],[v[1],1.6,.1,.7,3.2],[v[2],-1.5,0,-.8,3.3],[v[3],.2,1.5,-.4,3],[v[1],-.7,.3,1.5,2.8],[v[2],1,.2,-1.6,2.7]].map(([c,a,b,d,t])=>[c,a*e,b*e,d*e,t*e]))}
  k_arbolon(i,x,z){
    const s=this.sol,R=i.r*S;s.tronco("#b0603d",x,.4,z,R,R+.1,.8,26);s.tronco("#c97a50",x,.82,z,R+.04,R+.04,.08,26);s.tronco("#4b8a38",x,.87,z,R-.3,R-.3,.04,26);
    s.tronco("#5d3d25",x,4,z,.75,1.15,6.6,12);s.tronco("#f2efe8",x,1.7,z,1.02,1.2,1.8,12);s.tronco("#d6322a",x,2.75,z,1,1.02,.32,12);
    for(let k=0;k<6;k++){const a=k/6*TAU;s.palo("#5d3d25",[x,6,z],[x+Math.cos(a)*3.2,8.6,z+Math.sin(a)*3.2],.4)}
    // capillita blanca en el tronco (mira hacia el parque)
    const cx=x-1.1;s.caja("#fbfaf5",cx,3.6,z,.55,1,.85);s.geo(geoms.prisma,"#e8e2d4",cx,4.1,z,1.1,.5,.7,0,Math.PI/2);s.caja("#fbfaf5",cx,4.85,z,.07,.5,.07);s.caja("#fbfaf5",cx,4.9,z,.07,.07,.3);this.luz.caja("#ffd57a",cx-.28,3.6,z,.04,.65,.5);s.caja("#3d6fd1",cx-.32,3.5,z,.06,.42,.2);this.halo(cx-.6,3.6,z,"#ffc861",3.4,1);
    const v=["#256b36","#2f7a3e","#388a46","#1f5c2f"],P=[[v[0],0,1,0,8,5.6]];for(let k=0;k<8;k++){const a=k/8*TAU;P.push([v[k%4],Math.cos(a)*3.8,azar(-.3,1),Math.sin(a)*3.8,4.4,3.4])}P.push([v[2],0,3.2,0,5,3.4]);this.copa(x,8.8,z,P)}
  k_palma(i,x,z){
    const s=this.sol,h=azar(4.4,5.4);this.matera({m:1},x,z,i.r*S);s.tronco("#8a6a48",x,h/2+.6,z,.2,.3,h,8);for(let k=0;k<7;k++)s.tronco("#6d5236",x,1+k*h/8,z,.27,.24,.1,8);
    const y0=h+.7,y=u=>y0+Math.sin(u*2.4)*.75-u*u*.95;
    for(let k=0;k<16;k++){const a=k*2.4,l=azar(2.3,2.9),cae=k/16; // cada fronda: tres tramos que se arquean
      let r=0,h0=y0;for(let j=0;j<3;j++){const e=1.05-cae*.9-j*.75,L=l/3;const cx=x+Math.cos(a)*(r+Math.cos(e)*L/2),cz=z+Math.sin(a)*(r+Math.cos(e)*L/2),cy=h0+Math.sin(e)*L/2;
        const ry=Math.atan2(Math.cos(a),Math.sin(a)),V=[(j)/3,(j+1)/3],n0=this.ver.u.length;this.ver.hoja(["#4f7a30","#5d8a38","#45702c"][k%3],cx,cy,cz,[1.15,1.35,1][j],Math.cos(a)*.3,.9,Math.sin(a)*.3,1,ry,Math.PI/2-e,0,L*1.08);for(let q=n0+1;q<this.ver.u.length;q+=2){const v=this.ver.u[q]/.5;this.ver.u[q]=(V[0]+(V[1]-V[0])*v)*.49+.005}r+=Math.cos(e)*L;h0+=Math.sin(e)*L}}
    for(let k=0;k<4;k++)s.esf("#a8713c",x+Math.cos(k*1.6)*.28,h+.42,z+Math.sin(k*1.6)*.28,.3)}
  k_farol(i,x,z){const s=this.sol,n="#17171d";s.caja("#b05a3c",x,.35,z,.85,.7,.85);s.caja("#8c4630",x,.72,z,1,.1,1);s.tronco(n,x,2.4,z,.07,.12,3.4,8);s.esf(n,x,4.05,z,.3);
    for(const a of [-1,1]){s.palo(n,[x,3.6,z],[x+a*.7,3.85,z],.07);this.luz.caja("#ffe2a0",x+a*.7,4.2,z,.3,.5,.3);s.geo(new T.ConeGeometry(.32,.3,4),n,x+a*.7,4.62,z,1,1,1,0,Math.PI/4);s.caja(n,x+a*.7,3.93,z,.38,.06,.38)}
    this.luz.caja("#ffe2a0",x,4.5,z,.36,.6,.36);s.geo(new T.ConeGeometry(.38,.36,4),n,x,5,z,1,1,1,0,Math.PI/4);s.tronco(n,x,6.7,z,.035,.05,3.4,6);this.halo(x,4.4,z,"#ffb04a",6);this.ptos.push([x,4.9,z])}
  k_poste(i,x,z){const s=this.sol,n="#8b8f98",d=z<0?1:-1;s.tronco(n,x,3.6,z,.12,.2,7.2,8);s.palo(n,[x,6.6,z],[x,7,z+d*1.8],.12);s.caja("#5b5f68",x,7,z+d*2,.4,.16,.8);this.luz.caja("#ffe2a0",x,6.9,z+d*2,.32,.06,.65);s.caja("#5a4632",x,6.9,z,.12,.12,1.6);this.halo(x,6.8,z+d*2,"#ffb04a",9);this.ptos.push([x,7,z])}
  k_banca(i,x,z){const s=this.sol,v=i.h>i.w,L=Math.max(i.w,i.h)*S,r=v?Math.PI/2:0,c=Math.cos(r),q=Math.sin(r),P=(a,y,b,w,h,d,k)=>s.caja(k,x+a*c+b*q,y,z-a*q+b*c,w,h,d,r);
    for(let k=0;k<3;k++)P(0,.62,-.3+k*.28,L,.08,.22,"#3f6f58");for(let k=0;k<2;k++)P(0,.98+k*.28,-.46,L,.2,.07,"#3f6f58");for(const e of [-1,1]){P(e*(L/2-.25),.3,-.05,.1,.6,.8,"#1d1d24");P(e*(L/2-.25),.95,-.5,.1,.8,.08,"#1d1d24")}}
  k_carrito(i,x,z){const s=this.sol,r=azar(-.3,.3);s.caja(i.c,x,1,z,2.4,.9,1.4,r);s.caja("#fff6e0",x,1.5,z,2.6,.12,1.6,r);for(const a of [-1,1])for(const b of [-1,1])s.cil("#1d1d24",x+a*.8,.36,z+b*.72,.72,.12,.72,Math.PI/2);
    s.palo("#c9c9cf",[x,1.4,z],[x,3.5,z],.09);const g=new T.ConeGeometry(2.05,.95,12,1,false).toNonIndexed(),P=g.attributes.position;
    for(let k=0;k<12;k++){const a0=k/12*TAU,a1=(k+1)/12*TAU,t=new T.BufferGeometry();t.setAttribute("position",new T.Float32BufferAttribute([0,.95,0,Math.sin(a0)*2.05,0,Math.cos(a0)*2.05,Math.sin(a1)*2.05,0,Math.cos(a1)*2.05,0,.9,0,Math.sin(a1)*2.05,-.02,Math.cos(a1)*2.05,Math.sin(a0)*2.05,-.02,Math.cos(a0)*2.05],3));t.computeVertexNormals();s.usa("lona").geo(t,k%2?"#efe6cf":i.c,x,3.3,z);s.usa(null)}
    const cs=i.t==="EMPANADAS"?["#e8a33a","#d98e28"]:i.t==="GORRAS"?["#e2352b","#3d6fd1","#fff","#f6b81a"]:["#f6b81a","#e2352b","#4aa052","#e77f2e"];for(let k=0;k<12;k++)s.esf(cs[k%cs.length],x-1+(k%6)*.4,1.68+(k>5?.14:0),z-.35+(k>5?.45:0),.34,.26,.3);
    const t=lienzo(256,64,(g)=>{g.fillStyle="#fff6e0";g.fillRect(0,0,256,64);g.fillStyle=i.c;g.textAlign="center";g.textBaseline="middle";ajusta(g,i.t,128,35,236,46)});for(const a of [0,1])this.plano(t,x+Math.sin(r+a*Math.PI)*.72,1,z+Math.cos(r+a*Math.PI)*.72,2.1,.55,r+a*Math.PI);
    this.luz.esf("#ffe7ae",x,3,z,.22);this.halo(x,2.9,z,"#ffb450",6)}
  k_puesto(i,x,z){const s=this.sol,w=i.w*S,d=i.h*S;s.caja("#8a5a30",x,.6,z,w,1.2,d);s.caja("#fff6e0",x,1.25,z,w+.2,.12,d+.2);for(const a of [-1,1])for(const b of [-1,1])s.caja("#5a3216",x+a*w/2,1.9,z+b*d/2,.16,3.8,.16);
    const n=8;for(let k=0;k<n;k++)for(const b of [-1,1])s.usa("lona").caja(k%2?"#efe6cf":i.c,x-w/2+(k+.5)*w/n,4.05,z+b*d*.29,w/n,.03,d*.68,0,b*.42);s.usa(null);
    for(let k=0;k<16;k++)s.esf(["#e8a33a","#e2352b","#4aa052","#f6b81a"][k%4],x-w/2+.5+(k%8)*(w-1)/7,1.5,z-.7+(k>7?1.2:0),.45,.36,.45);
    const t=lienzo(512,96,(g)=>{g.fillStyle=i.c;g.fillRect(0,0,512,96);g.strokeStyle="#ffe9b0";g.lineWidth=8;g.strokeRect(6,6,500,84);g.fillStyle="#fff";g.textAlign="center";g.textBaseline="middle";ajusta(g,i.t,256,52,460,62)});for(const a of [1,-1])this.plano(t,x,3.35,z+a*(d/2+.12),w*.92,1,a>0?0:Math.PI);
    for(let k=0;k<6;k++){this.luz.esf("#fff0c0",x-w/2+(k+.5)*w/6,2.95,z,.2)}this.halo(x-1.5,2.8,z,"#ffb450",7);this.halo(x+1.5,2.8,z,"#ffb450",7)}
  k_motos(i,x,z){const s=this.sol,v=i.h>i.w,L=Math.max(i.w,i.h)*S,n=Math.floor(L/1.35),cs=["#d6322a","#22252e","#2b62c4","#22252e","#e7e7ea","#f6b81a"];
    for(let k=0;k<n;k++){const a=-L/2+(k+.5)*L/n,px=v?x:x+a,pz=v?z+a:z,r=(v?Math.PI/2:0)+.25,c=Math.cos(r),q=Math.sin(r),Q=(u,w)=>[px+u*q+w*c,pz+u*c-w*q],col=cs[(k*5+i.x)%6];
      for(const u of [-.68,.68]){const [a1,b1]=Q(u,0);s.geo(new T.TorusGeometry(.32,.09,SUAVE?4:6,SUAVE?9:14),"#15151a",a1,.4,b1,1,1,1,0,r+Math.PI/2)}
      let p=Q(0,0);s.caja("#3a3c46",p[0],.55,p[1],.28,.4,.7,r);p=Q(.18,0);s.esf(col,p[0],.95,p[1],.4,.36,.75,0,r);p=Q(-.42,0);s.caja("#15151a",p[0],.95,p[1],.3,.14,.8,r);p=Q(-.75,0);s.caja(col,p[0],.85,p[1],.2,.16,.4,r);p=Q(.6,0);s.caja("#c9c9cf",p[0],.85,p[1],.08,.9,.08,r);s.caja("#15151a",p[0],1.28,p[1],.8,.07,.07,r);p=Q(.72,0);s.esf("#fff3c4",p[0],1.08,p[1],.22)}}
  k_buseta(i,x,z){ // van blanca de Coopmotilón con franjas roja, negra y verde
    const v=i.h>i.w,ry=v?Math.PI/2:0,g=this.gira(x,z,ry),L=Math.max(i.w,i.h)*S,W=Math.min(i.w,i.h)*S*.86,n="#17181f";
    g.caja("#f5f4f0",-.25,1.45,0,L-.5,1.9,W);g.caja("#f5f4f0",L/2-.35,1,0,.8,1,W-.05);this.sol.usa("vidrio");g.caja("#0d1118",L/2-.42,1.95,0,.5,.75,W-.3,0,-.5);this.sol.usa(null);g.caja("#e9e7e0",-.3,2.45,0,L-.9,.14,W-.2);
    for(const u of [-L/2+1.1,-.6,1.1])this.sol.usa("vidrio"),g.caja("#0d1118",u,1.9,0,1.4,.66,W+.03);this.sol.usa(null);g.caja("#d3281f",-.2,1.32,0,L-.6,.1,W+.04);g.caja(n,-.5,1.16,0,L*.55,.16,W+.05);g.caja("#1f8a4c",-1.2,1.02,0,L*.4,.13,W+.06);
    for(const a of [-.8,0,.8])g.caja("#c9c9cf",-.4,2.62,a,L-1.6,.05,.05);g.caja("#22242c",-1,2.85,0,2.2,.55,1.5);g.caja("#33343c",L/2+.02,.6,0,.14,.3,W);
    for(const u of [-L*.3,L*.3])for(const a of [-1,1]){const p=g.P(u,a*(W/2-.08));this.sol.geo(new T.CylinderGeometry(.42,.42,.28,12),n,p[0],.42,p[1],1,1,1,Math.PI/2,ry)}
    for(const a of [-1,1]){const p=g.P(L/2+.05,a*W*.36),q=g.P(-L/2,a*W*.4);this.luz.esf("#fff0c0",p[0],.95,p[1],.28);this.luz.esf("#ff5040",q[0],1.1,q[1],.24)}
    const t=lienzo(512,64,(c)=>{c.fillStyle="#f5f4f0";c.fillRect(0,0,512,64);c.fillStyle="#d3281f";c.textAlign="center";c.textBaseline="middle";ajusta(c,"COOPMOTILÓN",256,35,480,50)});for(const a of [-1,1]){const p=g.P(-.3,a*(W/2+.05));this.plano(t,p[0],.78,p[1],3.4,.36,ry+(a>0?0:Math.PI))}}

  /* ---------- edificios ---------- */
  /* lado: N,S,O,E · a,b = tramo sobre ese lado (unidades lógicas) */
  casa(lado,a,b,o){
    const L=this.def.lim,w=(b-a)*S-.12,h=o.h,D=o.d||7,m=(a+b)/2,s=this.sol,av=o.av||1.6,q={N:[X(m),Z(L[1])-av,0],S:[X(m),Z(L[3])+av,Math.PI],O:[X(L[0])-av,Z(m),Math.PI/2],E:[X(L[2])+av,Z(m),-Math.PI/2]}[lado];
    const ry=q[2],c=Math.cos(ry),k=Math.sin(ry),P=(u,v)=>[q[0]+u*c+v*k,q[1]-u*k+v*c]; // u a lo largo, v hacia el frente
    const f=P(0,.0),ctr=P(0,-D/2);
    s.caja(o.lat||o.base,ctr[0],h/2,ctr[1],w,h,D-.1,ry);
    if(!o.sinCara)this.plano(fachada({w,h,...o}),f[0],h/2,f[1],w,h,ry);
    if(o.teja!==false){const r=P(0,-D/2+.35);const g=geoms.prisma;s.geo(g,"#9c4a2c",r[0],h,r[1],D+1.7,1.9,w+.3,0,ry+Math.PI/2);
      const al=P(0,.6);s.caja("#7d3820",al[0],h+.02,al[1],w+.3,.14,.9,ry)}
    else{const r=P(0,-.1);s.caja(o.remate||"#d9d2c4",r[0],h+.2,r[1],w+.1,.55,.5,ry)}
    return {P,ry,w,h}}
  toldo(e,col,u0,u1,y=3.5){const n=Math.round((u1-u0)/.6);for(let i=0;i<n;i++){const p=e.P(u0+(i+.5)*(u1-u0)/n,.62);this.sol.usa("lona").caja(i%2?"#efe6cf":col,p[0],y,p[1],(u1-u0)/n,.03,1.35,e.ry,.38)}this.sol.usa(null)}
  /* valla verde y blanca que cierra una bocacalle · x,z centro, w largo, ry */
  valla(x,z,w,ry){const n=Math.max(1,Math.round(w/2.6));for(let k=0;k<n;k++){const g=this.gira(x,z,ry),u=-w/2+(k+.5)*w/n,l=w/n-.25;g.caja("#f2f2ee",u,1.02,0,l,.42,.07);g.caja("#2f7d46",u,.62,0,l,.4,.07);for(const e of [-1,1]){g.caja("#5b6a5e",u+e*l/2,.65,0,.08,1.3,.08);g.caja("#5b6a5e",u+e*l/2,.06,0,.08,.08,.8)}g.caja("#5b6a5e",u,1.28,0,l,.07,.08);const p=g.P(u,0);this.luz.esf(k%2?"#ffb020":"#ff5a30",p[0],1.42,p[1],.2);this.halo(p[0],1.42,p[1],"#ff9a30",2.6,1)}}
  bordeParque(){
    const L=this.def.lim,s=this.sol,B="#f6f3ea",N="#23232b",rayaN=(g,w,h)=>{g.fillStyle="#5b3218";for(let i=12;i<w;i+=34)g.fillRect(i,0,8,13)};
    this.iglesia();
    // Norte (de oeste a este)
    let e=this.casa("N",932,1125,{h:6.6,base:"#eef0ea",zocalo:"#1f7a43",pisos:2,tipo:"tienda",letrero:"ESTACIÓN DE POLICÍA",fondo:"#1f7a43",teja:false,remate:"#1f7a43"});
    {const p=e.P(0,.25);s.caja("#22252e",p[0],e.h+.6,p[1],2,.3,.5);const az=new T.Mesh(new T.BoxGeometry(.8,.45,.5),new T.MeshBasicMaterial({color:new T.Color(1,2,12)})),ro=new T.Mesh(az.geometry,new T.MeshBasicMaterial({color:new T.Color(12,1,1)}));az.position.set(p[0]-.5,e.h+.95,p[1]);ro.position.set(p[0]+.5,e.h+.95,p[1]);this.add(az);this.add(ro);
      const h=[0,1].map(k=>{const sp=new T.Sprite(new T.SpriteMaterial({map:texBrillo,color:k?0xff2020:0x3060ff,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));sp.scale.set(3,3,1);sp.position.set(p[0]+(k?.5:-.5),e.h+1,p[1]+.4);return this.add(sp)});
      this.anim.push(t=>{const f=t*2.2%1;h[0].material.opacity=f<.5&&(f*8%1<.6)?.95:.04;h[1].material.opacity=f>=.5&&(f*8%1<.6)?.95:.04})}
    {const p=[X(1160),Z(L[1])-1.9];s.caja("#d8d2c6",p[0],1.5,p[1],3.4,3,.3);s.caja("#4a5a50",p[0],1.35,p[1]+.18,2.3,2.6,.08);for(let k=0;k<6;k++)s.caja("#2c3a32",p[0]-1+k*.4,1.35,p[1]+.24,.05,2.6,.04)}
    e=this.casa("N",1195,1300,{h:4.6,base:"#d9a25c",zocalo:"#5a2418",tipo:"tienda",letrero:"DÓNDE PEDRO",fondo:"#4a1f14",pinta:rayaN});
    e=this.casa("N",1300,1448,{h:4.9,base:"#f0dfe0",zocalo:"#7c1f3a",tipo:"tienda",letrero:"ROMEO Y CEREZA",fondo:"#9c1f42",pinta:rayaN});this.toldo(e,"#9c1f42",-e.w/2+.4,e.w/2-.4);
    this.casa("N",1448,1600,{h:5.4,base:"#dfe8c8",zocalo:"#c3d2a8",lat:"#cfe0b8",tipo:"casa",d:9,pinta:(g,w,h)=>{g.fillStyle="#dfe8c8";g.fillRect(0,0,w,h);const y=h-150;
      for(const c of [.27,.73]){const a=w*.45,x=w*c-a/2;g.fillStyle="#8fae7a";g.fillRect(x-4,y-46,a+8,190);g.fillStyle="#e6eed2";g.fillRect(x,y-42,a,38);g.fillStyle="#17653a";g.textAlign="center";g.textBaseline="middle";ajusta(g,"Unidrogas",w*c,y-21,a-4,40);
        const l=g.createLinearGradient(0,y,0,h);l.addColorStop(0,"#fff0c0");l.addColorStop(1,"#d99a45");g.fillStyle=l;g.fillRect(x+4,y+2,a-8,110);g.strokeStyle="#fdfdf6";g.lineWidth=2.5;for(let i=x+8;i<x+a-4;i+=9){g.beginPath();g.moveTo(i,y+2);g.lineTo(i,y+112);g.stroke()}for(let j=0;j<4;j++){g.beginPath();g.moveTo(x+4,y+18+j*28);g.lineTo(x+a-4,y+18+j*28);g.stroke()}}
      g.fillStyle="#1f3a2a";g.fillRect(w*.475,y+6,w*.05,144);g.fillStyle="#23603c";ajusta(g,"DROGUERÍA • SERVICIO A DOMICILIO",w/2,y-66,w*.9,24)}});
    // Oeste, Cra. 5 (de norte a sur)
    this.casa("O",205,400,{h:5.2,base:"#f4f4f2",zocalo:"#b9b9b6",tipo:"tienda",letrero:"DROGUERÍA ÁBREGO",fondo:"#d8452a",teja:false,remate:"#c9cacc",d:9});
    e=this.casa("O",400,520,{h:5,base:"#f4f0e6",zocalo:"#b0532e",tipo:"tienda",letrero:"ROPA Y CALZADO",fondo:"#2f7fb8",teja:false,remate:"#6a6a70"});this.toldo(e,"#2f5fb8",-e.w/2+.3,e.w/2-.3);
    this.casa("O",520,640,{h:5.6,base:"#fafafa",zocalo:"#c9c9c9",tipo:"tienda",letrero:"MISCELÁNEA",fondo:"#33343c",teja:false,remate:"#ffffff"});
    this.casa("O",640,850,{h:4.7,base:B,zocalo:N,tipo:"casa",puerta:"#22252a",pinta:(g,w,h,pb)=>{rayaN(g,w,h);for(const c of [.24,.62]){g.fillStyle="#f4c81c";g.fillRect(w*c,pb+4,30,62);g.fillStyle="#1c3f94";g.fillRect(w*c,pb+36,30,9)}}});
    e=this.casa("O",850,1000,{h:4.9,base:"#efe4c8",zocalo:"#6d3b26",tipo:"tienda",letrero:"PAPELERÍA • DELIPAN",fondo:"#a8501e",pinta:rayaN});this.toldo(e,"#e77f2e",-e.w/2+.5,e.w/2-.5);
    this.casa("O",1000,1105,{h:4.7,base:B,zocalo:N,tipo:"tienda",letrero:"CAFÉ",fondo:"#241d2c",pinta:rayaN});
    this.casa("O",1105,1200,{h:4.7,base:"#f0cf3a",zocalo:"#c9a01e",tipo:"casa",puerta:"#1f8a4c",letrero:"FRUTERÍA",fondo:"#f0cf3a",tinta:"#d3281f",pinta:rayaN});
    this.casa("O",1200,1395,{h:4.9,base:B,zocalo:"#b3261f",tipo:"tienda",letrero:"COOPMOTILÓN",fondo:"#176b3a",tinta:"#ffd447",pinta:rayaN,d:9});
    // Este, Cra. 6 (de norte a sur)
    e=this.casa("E",205,335,{h:4.6,base:B,zocalo:"#d6322a",tipo:"tienda",letrero:"VARIEDADES",fondo:"#b3261f",d:9,pinta:rayaN});this.toldo(e,"#d6322a",-e.w/2+.4,e.w/2-.4);
    this.casa("E",335,460,{h:5,base:"#eef2f8",zocalo:"#1d3fae",tipo:"tienda",letrero:"DROGUERÍA FARMANORTE",fondo:"#1d3fae",teja:false,remate:"#d9dde6"});
    this.casa("E",460,575,{h:4.5,base:B,zocalo:"#96301f",tipo:"casa",puerta:"#4a1f14",pinta:rayaN});
    this.casa("E",575,655,{h:4.4,base:"#e3ae1c",zocalo:"#c08a12",tipo:"tienda",letrero:"SUPERMERCADO",fondo:"#f3d487",tinta:"#c02a1c",pinta:rayaN});
    e=this.casa("E",655,770,{h:4.8,base:"#3f8f5a",zocalo:"#7a2a20",tipo:"tienda",letrero:"CENTRO COMERCIAL POPULAR",fondo:"#2a6a94",tinta:"#ffe04a"});this.toldo(e,"#3aa055",-e.w/2+.4,e.w/2-.4);
    this.casa("E",770,850,{h:4.6,base:"#dfe6ee",zocalo:"#23507c",tipo:"tienda",letrero:"SuperGIROS",fondo:"#1f6fc0",tinta:"#fff",pinta:rayaN});
    this.casa("E",850,1065,{h:5.8,base:"#f7f6f2",zocalo:"#7a6a58",tipo:"casa",pinta:(g,w,h)=>{g.fillStyle="#f7f6f2";g.fillRect(0,0,w,h);const pi=(x,y,a,b)=>{g.fillStyle="#4a4038";g.fillRect(x,y,a,b);for(let i=0;i<a*b/110;i++){g.fillStyle=elige(["#8a7a66","#a08c72","#6f6254","#94826a"]);g.beginPath();g.ellipse(x+azar(5,a-5),y+azar(4,b-4),azar(4,8),azar(3,6),0,0,TAU);g.fill()}};
      pi(0,h-40,w,40);const x=w*.4,a=w*.2;pi(x-14,h-160,a+28,160);g.fillStyle="#d9622a";g.fillRect(x-4,h-148,a+8,148);const l=g.createLinearGradient(0,h-140,0,h);l.addColorStop(0,"#fff6d8");l.addColorStop(1,"#ffcf80");g.fillStyle=l;g.fillRect(x+4,h-140,a-8,140);
      for(const c of [.12,.76]){pi(w*c-6,h-140,w*.13+12,104);g.fillStyle="#d9622a";g.fillRect(w*c,h-134,w*.13,92);g.fillStyle="rgba(90,30,10,.6)";for(let i=0;i<6;i++)g.fillRect(w*c+4+i*w*.021,h-128,2,80)}
      g.fillStyle="#4a2c14";g.textAlign="center";g.textBaseline="middle";ajusta(g,"TIENDA ARA",w/2,h-196,w*.42,46);g.fillStyle="#f08a24";g.fillRect(w*.33,h-172,w*.34,5)}});
    this.casa("E",1065,1230,{h:4.8,base:B,zocalo:"#2f6b4a",tipo:"casa",puerta:"#2f6b4a",pinta:rayaN});
    this.casa("E",1230,1395,{h:4.6,base:B,zocalo:"#8c3b22",tipo:"casa",puerta:"#5b3218",d:9,pinta:rayaN});
    // Sur (de oeste a este)
    this.alcaldia();
    this.casa("S",700,790,{h:4.9,base:"#f7f7f7",zocalo:"#d9d9d9",tipo:"tienda",letrero:"D1",fondo:"#d8232a",teja:false,remate:"#d8232a"});
    this.casona();
    this.casa("S",1035,1262,{h:4.8,base:B,zocalo:"#8c3b22",tipo:"casa",puerta:"#5b3218",d:9,pinta:rayaN});
    this.casa("S",1262,1600,{h:4.9,base:"#f4f1e8",tipo:"casa",d:9,pinta:(g,w,h)=>{g.fillStyle="#f1eee5";g.fillRect(0,0,w,h);for(let i=0;i<1500;i++){g.fillStyle=Math.random()<.5?"rgba(120,110,100,.16)":"rgba(255,255,255,.8)";g.fillRect(Math.random()*w,Math.random()*h,azar(3,9),3)}rayaN(g,w,h);
      for(const c of [.12,.36,.64,.88]){const a=w*.105,x=w*c-a/2,al=118;g.fillStyle="#a8593a";g.fillRect(x-13,h-al+20,13,al);g.fillRect(x+a,h-al+20,13,al);g.beginPath();g.arc(w*c,h-al+22,a/2+13,Math.PI,0);g.fill();g.strokeStyle="#e8d8c4";g.lineWidth=1.4;for(let k=0;k<9;k++){const t=Math.PI+k*Math.PI/8;g.beginPath();g.moveTo(w*c+Math.cos(t)*a/2,h-al+22+Math.sin(t)*a/2);g.lineTo(w*c+Math.cos(t)*(a/2+13),h-al+22+Math.sin(t)*(a/2+13));g.stroke()}for(let y=h-al+30;y<h;y+=10){g.fillStyle="#e8d8c4";g.fillRect(x-13,y,13,1.5);g.fillRect(x+a,y,13,1.5)}
        puerta(g,x,h-al+22-a/2,a,al+a/2,"#6b3418",true)}
      g.fillStyle="#fff";g.fillRect(w*.27,h-196,w*.46,44);g.strokeStyle="#1f7a43";g.lineWidth=5;g.strokeRect(w*.27,h-196,w*.46,44);g.fillStyle="#1f7a43";g.textAlign="center";g.textBaseline="middle";ajusta(g,"COOTRANSUNIDOS",w/2,h-173,w*.42,36)}});
    // calles que siguen: casas del otro lado de cada esquina y vallas de la fiesta
    const cs=[["#e6b58a","#a8501e"],[B,"#8c3b22"],["#f0cf9a","#b0532e"],[B,N],["#cfe0d8","#2f6b4a"],["#f3e0b0","#96301f"]];let k=0;
    for(const [l,a,b] of [["O",-250,66],["E",-250,66],["O",1534,1850],["E",1534,1850],["N",0,266],["S",0,266],["N",1734,2000],["S",1734,2000]]){const m=(a+b)/2;for(const [u,v] of [[a,m],[m,b]]){const c=cs[k++%6];this.casa(l,u,v,{h:k%4===0?6.6:4.6,pisos:k%4===0?2:1,base:c[0],zocalo:c[1],tipo:"casa",puerta:"#5b3218",pinta:rayaN})}}
    const xo=X((L[0]+410)/2),xe=X((1600+L[2])/2),yn=Z(152),ys=Z(1448);for(const [x,z,w,r] of [[xo,Z(L[1])-.9,5.6,0],[xe,Z(L[1])-.9,5,0],[xo,Z(L[3])+.9,5.6,0],[xe,Z(L[3])+.9,5,0],[X(L[0])-.9,yn,5.2,Math.PI/2],[X(L[0])-.9,ys,5.2,Math.PI/2],[X(L[2])+.9,yn,5.2,Math.PI/2],[X(L[2])+.9,ys,5.2,Math.PI/2]])this.valla(x,z,w,r);
    this.pueblo();
    // público en los andenes
    const g=[];for(let i=0;i<24;i++){g.push([X(azar(940,1590)),Z(78),0]);if(i<7)g.push([X(azar(1045,1255)),Z(1522),Math.PI]);if(i<3)g.push([X(azar(705,785)),Z(1522),Math.PI]);if(i<14)g.push([X(azar(1270,1590)),Z(1522),Math.PI]);if(i<7)g.push([X(azar(420,560)),Z(1522),Math.PI]);g.push([X(278),Z(azar(215,1385)),Math.PI/2]);g.push([X(1722),Z(azar(215,1385)),-Math.PI/2])}
    this.publico(g);
    // guirnaldas: del pórtico a los faroles del ruedo y de ahí a los de los bordes
    const F=(x,y)=>[X(x),8.3,Z(y)],c=[X(1000),9.2,Z(823)],R=[[815,735],[1185,735],[1172,945],[828,945]];
    for(const f of R)this.guirnalda(c,F(...f));R.forEach((f,i)=>this.guirnalda(F(...f),F(...R[(i+1)%4]),1));
    [[[815,735],[500,262]],[[1185,735],[1590,262]],[[1172,945],[1585,1270]],[[828,945],[425,1190]],[[1185,735],[1585,585]],[[828,945],[410,900]],[[815,735],[410,640]],[[425,1190],[690,1390]],[[1172,945],[1420,1395]]].forEach(([a,b],i)=>this.guirnalda(F(...a),F(...b),i%2));
    for(const [x,y,X1,Y1] of [[500,262,560,66],[1040,262,1000,66],[1590,262,1520,66],[1585,585,1732,560],[1585,900,1732,930],[1585,1270,1732,1300],[410,640,268,610],[410,900,268,930],[1420,1395,1400,1532],[690,1390,640,1532]])this.banderines([X(x),8.3,Z(y)],[X(X1),5.2,Z(Y1)]);
  }
  /* Parroquia Santa Bárbara: portada escalonada con remate curvo, cruz negra, tres arcos y torre a la derecha */
  iglesia(){
    const s=this.sol,z=Z(this.def.lim[1])-1.6,b="#dde1ea",s2="#b9c2d2",x0=X(532),W=12,H=6.9,N="#1c1c24";
    for(let k=0;k<3;k++)s.caja("#c4bbae",X(672),.09+k*.16,z+.95-k*.42,26,.18,1.3);
    const f=new T.Shape();f.moveTo(-W/2,0);f.lineTo(-W/2,H);f.lineTo(-4.1,H);f.lineTo(-4.1,H+3);f.lineTo(-3.5,H+3);f.lineTo(-3.5,H+3.9);f.quadraticCurveTo(-2.6,H+3.8,-2.5,H+4.7);f.lineTo(-1.75,H+4.7);f.lineTo(-1.75,H+5.2);f.absarc(0,H+5.2,1.75,Math.PI,0,true);f.lineTo(1.75,H+4.7);f.lineTo(2.5,H+4.7);f.quadraticCurveTo(2.6,H+3.8,3.5,H+3.9);f.lineTo(3.5,H+3);f.lineTo(4.1,H+3);f.lineTo(4.1,H+2.3);f.quadraticCurveTo(4.3,H+.6,W/2,H+.4);f.lineTo(W/2,0);
    s.geo(new T.ExtrudeGeometry(f,{depth:.8,bevelEnabled:false,curveSegments:10}),b,x0,0,z-.8);
    s.caja(b,x0,3.4,z-13,W-.5,6.8,25);s.caja("#a9b6c8",x0-W/2+.23,.7,z-13,.08,1.4,25);s.geo(geoms.prisma,"#9c4a2c",x0,6.8,z-13.2,W+.4,3,25);for(let k=0;k<5;k++){s.caja(N,x0-W/2+.22,3.8,z-4-k*4.6,.06,2,.7);s.caja(b,x0-W/2+.1,3.4,z-1.7-k*4.6,.5,6.6,.6)}
    s.caja(s2,x0,H-.05,z+.12,W+.1,.34,.44);s.caja(s2,x0,H-.75,z+.06,W,.12,.2);s.caja(s2,x0,H+3,z+.08,8.5,.26,.36);s.caja(s2,x0,H+4.7,z+.04,4,.16,.3);s.geo(new T.TorusGeometry(1.2,.1,6,20,Math.PI),s2,x0,H+5.2,z+.03);s.geo(new T.TorusGeometry(.42,.1,6,16),s2,x0,H+5.5,z+.03);
    for(const k of [4.75,5.55]){s.geo(new T.TorusGeometry(.42-(k-4.75)*.2,.12,6,16),s2,x0+k,H+1.75-(k-4.75)*1.3,z+.03)}
    const col=(u,y,h)=>{s.tronco(b,x0+u,y+h/2,z+.28,.2,.24,h,10);s.caja(s2,x0+u,y+h,z+.25,.62,.18,.55);s.caja(s2,x0+u,y+.1,z+.28,.62,.2,.6)};
    for(const u of [-5.6,-2.35,-1.6,1.6,2.35,5.6]){s.caja(s2,x0+u,.6,z+.28,.68,1.2,.62);col(u,1.2,Math.abs(u)<2?2.6:4.8)}for(const u of [-3.7,-1.5,1.5,3.7])col(u,H+.2,2.5);
    s.caja(N,x0,H+1.55,z+.1,.42,2.2,.16);s.caja(N,x0,H+1.85,z+.1,1.35,.42,.16);
    const cara=lienzo(768,420,(g,w,h)=>{const u=w/W,m=h/H;g.fillStyle="#d6dbe6";g.fillRect(0,0,w,h);g.fillStyle="#a9b7ce";g.fillRect(0,h-2.9*m,w,2.9*m);g.fillStyle="#d6dbe6";for(const c of [-3.9,3.9])g.fillRect(w/2+(c-1.05)*u,h-4.2*m,2.1*u,4.2*m);
      for(const [c,an,al] of [[-3.9,1.45,3.1],[0,2.5,4.5],[3.9,1.45,3.1]]){g.fillStyle="#fff";g.beginPath();g.arc(w/2+c*u,h-al*m+an*u/2,an*u/2+16,Math.PI,0);g.rect(w/2+c*u-an*u/2-16,h-al*m+an*u/2,an*u+32,al*m);g.fill();puerta(g,w/2+c*u-an*u/2,h-al*m,an*u,al*m,"#b0702e",true)}
      const l=g.createLinearGradient(0,h-3.4*m,0,h);l.addColorStop(0,"#ffdf9a");l.addColorStop(1,"#f0a040");g.fillStyle=l;g.fillRect(w/2+4,h-2.6*m,1.02*u,2.6*m);
      g.strokeStyle="#c3cbd8";g.lineWidth=3;for(let i=14;i<w;i+=34){g.beginPath();g.arc(i,34,9,0,TAU);g.stroke()}});
    this.plano(cara,x0,H/2-.35,z+.03,W-.1,H-.7);
    // torre: base cuadrada con cuatrifolios, dos cuerpos octogonales, cúpula y linterna
    const tx=X(694),q=z-1.9,T8=Math.PI/8;s.caja(b,tx,5.4,q,4,10.8,4);s.caja(s2,tx,H-.05,q,4.3,.34,4.3);s.caja(s2,tx,10.9,q,4.4,.36,4.4);
    {const g=lienzo(128,256,(g,w,h)=>{g.fillStyle="#cfd5e2";g.fillRect(0,0,w,h);const l=(x,y,r)=>{g.beginPath();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(x+a*r+r,y+b*r);g.arc(x+a*r,y+b*r,r*.8,0,TAU)}g.rect(x-r,y-r,2*r,2*r);g.fill()};g.fillStyle=N;l(64,70,15);l(64,180,15)});this.plano(g,tx,8.9,z+.13,2.1,3.5)}
    {const g=lienzo(96,160,(g,w,h)=>{g.fillStyle="#cfd5e2";g.fillRect(0,0,w,h);ventana(g,26,22,44,118,{arco:true,marco:"#fff"})});this.plano(g,tx,2.4,z+.13,1.9,3.2)}
    const cuerpo=(y,r,h)=>{s.geo(new T.CylinderGeometry(r,r+.05,h,8),b,tx,y+h/2,q,1,1,1,0,T8);s.geo(new T.CylinderGeometry(r+.3,r+.25,.3,8),s2,tx,y+h,q,1,1,1,0,T8);for(let k=0;k<8;k++){const a=k*Math.PI/4,A=a+T8,R=r*Math.cos(T8);s.tronco(s2,tx+Math.sin(A)*(r+.03),y+h/2,q+Math.cos(A)*(r+.03),.13,.13,h,6);if(k%2===0){this.luz.caja("#ffcf7d",tx+Math.sin(a)*R,y+h*.42,q+Math.cos(a)*R,.72,h*.46,.1,a);s.geo(new T.CylinderGeometry(.36,.36,.12,12),"#ffcf7d",tx+Math.sin(a)*R,y+h*.65,q+Math.cos(a)*R,1,1,1,Math.PI/2,a)}else s.geo(new T.CylinderGeometry(.3,.3,.14,10),N,tx+Math.sin(a)*R,y+h*.55,q+Math.cos(a)*R,1,1,1,Math.PI/2,a)}};
    cuerpo(11.05,2,2.9);cuerpo(14.1,1.8,2.7);s.geo(new T.SphereGeometry(1.75,16,8,0,TAU,0,Math.PI/2),"#d5dae2",tx,16.95,q,1,1.05,1);s.tronco(b,tx,19.05,q,.35,.4,.8,8);s.geo(new T.SphereGeometry(.42,8,5,0,TAU,0,Math.PI/2),"#d5dae2",tx,19.45,q);s.caja(N,tx,20.5,q,.12,1.4,.12);s.caja(N,tx,20.75,q,.7,.12,.12);
    this.halo(tx,12.4,z+.6,"#ffc060",7);this.halo(tx,15.3,z+.6,"#ffc060",6);
    // Casa Cural: dos pisos, balcones de hierro
    const e=this.casa("N",738,932,{h:7.4,base:"#f7f5ee",zocalo:"#e6e0d2",pisos:2,tipo:"casa",letrero:"CASA CURAL",fondo:"#6b4a2a",reja:false});
    {const n=Math.max(2,Math.round(Math.round(lim(e.w*24,256,1024))/150));for(let k=0;k<n;k++){const u=-e.w/2+(k+.5)*e.w/n,p=e.P(u,.35);s.caja("#d9d2c4",p[0],3.72,p[1],1.9,.12,.7);for(let i=0;i<8;i++)s.caja("#17171d",p[0]-.85+i*.243,4.2,p[1]+.3,.04,.9,.04);s.caja("#17171d",p[0],4.65,p[1]+.3,1.8,.06,.06)}}
    // Cruz negra del atrio
    s.caja("#b7ada1",X(424),.6,z+1.5,1,1.1,.9);s.caja(N,X(424),2.6,z+1.5,.2,3.2,.2);s.caja(N,X(424),3.3,z+1.5,1.4,.2,.2);
    for(const k of [-5,0,5])this.halo(x0+k,1,z+1.8,"#ffca80",7);
  }
  /* Alcaldía: bloque blanco de dos pisos, muro de tableta café y aleta alta con el triángulo invertido */
  alcaldia(){
    const s=this.sol,h=7.6,br="#6f4a3c",e=this.casa("S",410,700,{h,base:"#f4f4f2",sinCara:true,teja:false,remate:"#ffffff",d:10}),P=(u,y,v,w,h,d,c)=>{const p=e.P(u,v);s.caja(c,p[0],y,p[1],w,h,d,e.ry)};
    const t=lienzo(1024,540,(g,w,H)=>{g.fillStyle="#f4f4f2";g.fillRect(0,0,w,H);g.fillStyle="rgba(0,0,0,.08)";g.fillRect(0,H*.5,w,5);const v=(x,y,a,b,l)=>ventana(g,x,y,a,b,{luz:l,marco:"#2a2a30"});
      v(210,60,46,150,1);v(300,60,46,150,0);v(210,320,46,150,0);v(300,320,46,150,1);v(400,60,250,120,1);v(720,60,46,150,1);v(720,320,46,150,0);
      g.fillStyle="#24262e";g.fillRect(430,300,110,240);g.fillStyle="#ffdf9a";g.fillRect(438,308,45,232);g.fillRect(488,308,45,232);
      g.fillStyle="#1f56b8";g.fillRect(580,290,104,150);g.fillStyle="#fff";for(let i=0;i<5;i++)g.fillRect(592,318+i*22,80,11);
      g.fillStyle="#3b2a22";g.textAlign="center";g.textBaseline="middle";ajusta(g,"ALCALDÍA DE ÁBREGO",490,238,520,54)});
    {const p=e.P(0,.02);this.plano(t,p[0],h/2,p[1],e.w,h,e.ry)}
    P(-e.w/2+1.2,h/2+.3,.2,2.4,h+.6,.6,br);for(let k=0;k<16;k++)P(-e.w/2+1.2,.4+k*.48,.52,2.4,.03,.03,"#54362b");
    const f=new T.Shape();f.moveTo(-1.5,0);f.lineTo(1.5,0);f.lineTo(1.5,12);f.lineTo(-1.5,9.2);const p=e.P(e.w/2-1.9,.05);s.geo(new T.ExtrudeGeometry(f,{depth:1,bevelEnabled:false}),br,p[0],0,p[1],1,1,1,0,e.ry);for(let k=0;k<19;k++)P(e.w/2-1.9,.4+k*.48,1.07,3,.03,.03,"#54362b");P(e.w/2-.25,5.9,.45,.4,11.8,1.4,"#ffffff");
    {const c=e.P(e.w/2-1.4,1.1),g=new T.ConeGeometry(1.15,2.1,4);s.geo(g,"#f4f4f2",c[0],4.1,c[1],1,1,.7,Math.PI,e.ry)}
    // bandera
    const b=e.P(-3.4,1.2);s.tronco("#d9d9de",b[0],5.6,b[1],.06,.09,11.2,8);s.esf("#e9c04f",b[0],11.3,b[1],.28);
    const bt=lienzo(96,64,(g)=>{g.fillStyle="#fcd116";g.fillRect(0,0,96,32);g.fillStyle="#1c3f94";g.fillRect(0,32,96,16);g.fillStyle="#ce1126";g.fillRect(0,48,96,16)}),bg=new T.PlaneGeometry(3.6,2.4,14,4),bm=new T.Mesh(bg,mate({map:bt,side:T.DoubleSide},"lona"));bm.position.set(b[0]-1.85,9.8,b[1]);this.add(bm);const o=bg.attributes.position.array.slice();
    this.anim.push(t=>{const a=bg.attributes.position;for(let i=0;i<a.count;i++){const x=o[i*3],k=(1.8-x)/3.6;a.setZ(i,(Math.sin(x*2.2+t*5)*.30+Math.sin(x*4.1+t*7.3+a.getY(i))*.07)*k)}a.needsUpdate=true;bg.computeVertexNormals()});
    for(const u of [-5,0,5]){const q=e.P(u,1.4);this.halo(q[0],1.2,q[1],"#ffca80",7)}
  }
  /* casona de corredor: portal con teja, columnas de madera, reja de hierro, palmas y piedras de molino */
  casona(){
    const s=this.sol,w0="#5a2f1c",n="#1a1a20",e=this.casa("S",790,1035,{h:4.5,av:4.9,base:"#efe6d4",tipo:"casa",pinta:(g,w,h)=>{g.fillStyle="#efe6d4";g.fillRect(0,0,w,h);g.fillStyle="#e2b89a";g.fillRect(0,0,w,14);
      const v=(x,y,a,b,l)=>{g.fillStyle="#3a2014";g.fillRect(x-8,y-6,a+16,b+6);g.fillRect(x-16,y-14,a+32,10);const k=g.createLinearGradient(0,y,0,y+b);k.addColorStop(0,l?"#ffdf9a":"#23232c");k.addColorStop(1,l?"#e08f35":"#15151b");g.fillStyle=k;g.fillRect(x,y,a,b)};
      v(w*.5-26,h-140,52,140,1);g.fillStyle="#3a2014";g.fillRect(w*.5+14,h-140,12,140);for(const c of [.2,.8]){v(w*c-17,h-132,34,92,1);g.fillStyle="#1a1a20";for(let i=0;i<5;i++)g.fillRect(w*c-15+i*7.4,h-132,2,92)}
      g.fillStyle="#2a201c";for(const c of [.1,.32,.68,.9]){g.beginPath();g.ellipse(w*c,h-116,8,20,0,0,TAU);g.fill();g.fillRect(w*c-1,h-146,2,64)}}}),W=e.w,ry=e.ry,P=(u,y,v,w,h,d,c,rx=0)=>{const p=e.P(u,v);s.caja(c,p[0],y,p[1],w,h,d,ry,rx)},R=(u,v)=>e.P(u,v);
    P(0,.1,1.7,W,.2,3.4,"#b9785a");
    // corredor de teja y portal central a cuatro aguas
    P(0,3.35,1.05,W,.14,2.5,"#a9552f",.3);for(let k=0;k<30;k++)P(-W/2+(k+.5)*W/30,3.45,1.05,.13,.1,2.5,"#c4703f",.3);P(0,2.92,2.24,W,.2,.12,n);
    P(0,3.12,1.75,4.2,.2,3,n);{const g=new T.ConeGeometry(.7072,1,4);g.rotateY(Math.PI/4);const p=R(0,1.75);s.geo(g,"#b8623a",p[0],3.75,p[1],4.4,1.1,3.2,0,ry)}
    for(const u of [-W/2+.25,-W*.3,-1.8,1.8,W*.3,W/2-.25])P(u,1.55,Math.abs(u)<2?3.05:2.15,.16,3,.16,w0);
    // muro bajo y reja con puntas; puerta de forja en el centro
    for(const a of [-1,1]){P(a*(W/4+.45),.38,3.45,W/2-.95,.6,.3,"#f4f1ea");P(a*(W/4+.45),.08,3.47,W/2-.95,.16,.32,"#a08c72");P(a*(W/4+.45),1.72,3.45,W/2-.95,.05,.05,n);P(a*(W/4+.45),.86,3.45,W/2-.95,.05,.05,n);P(a*.95,1.2,3.45,.13,2,.13,n)}
    for(let u=-W/2+.12;u<W/2;u+=.24){const c=Math.abs(u)<.95;P(u,c?1:1.27,3.45,.035,c?1.8:1.1,.035,n);const p=R(u,3.45);s.geo(new T.ConeGeometry(.045,.14,4),n,p[0],c?1.95:1.88,p[1])}
    {const p=R(0,3.45);s.geo(new T.TorusGeometry(.62,.045,5,14,Math.PI),n,p[0],1.9,p[1]);for(const a of [-.3,.3]){const q=R(a,3.45);s.geo(new T.TorusGeometry(.2,.035,5,12),n,q[0],2.1,q[1])}}
    for(const a of [-1,1]){const p=R(a*(W/2-.95),2.85);s.cil("#cdb48c",p[0],1.15,p[1],1.5,.3,1.5,Math.PI/2);s.cil("#4a3b2a",p[0],1.15,p[1],.24,.34,.24,Math.PI/2);
      const q=R(a*(W/2-1.9),2.7);for(let k=0;k<9;k++){const t=k*.7,x=q[0]+Math.cos(t)*.95,z=q[1]+Math.sin(t)*.7;this.ver.hoja("#4f8038",(q[0]+x)/2,1.25,(q[1]+z)/2,.75,Math.cos(t),.6,Math.sin(t),1,Math.PI/2-t,.42,0,1.9)}
      const b=R(a*2.6,1.5);s.caja("#6d4a30",b[0],.6,b[1],.55,.1,1.3,ry);s.caja("#6d4a30",b[0]+Math.cos(ry)*a*.3,.98,b[1],.08,.7,1.3,ry);const m=R(a*3.5,2.6);s.tronco("#a9502f",m[0],.4,m[1],.24,.17,.4,8);this.ver.mata(["#4c7a30","#5f8f38"],m[0],.85,m[1],.7,.6,.7,{t:.34,den:20})}
    {const p=R(0,1.6);this.luz.esf("#ffe3a6",p[0],2.8,p[1],.26);this.halo(p[0],2.6,p[1],"#ffc060",7)}for(const a of [-1,1]){const p=R(a*W*.33,1.4);this.halo(p[0],2.4,p[1],"#ffb450",5)}
  }
  /* papayera en vivo: cinco músicos tocando en el piso. Esquivan cucaracheros y se apartan de quien pasa.
     Es solo visual (cada pantalla lo calcula con la partida que ve): no estorban ni cambian el resultado. */
  k_papayera(i,x,z){
    const or="#d9a63a",cs=["#e9e4d6","#c9962f","#e9e4d6","#c9962f","#e9e4d6"],casa=[[-3.2,.2],[-1.6,-.9],[0,.5],[1.6,-.9],[3.2,.2]],M=[];
    for(let i=0;i<5;i++){const l=new Lote,g=new T.Group(),piernas=[];
      const E=1.32,seg=SUAVE?7:12,met=i===0?"bombo":i===1?"boca":i===2?"boca":i===3?"platillos":"tuba";
      for(const a of [-1,1]){const p=new Lote;pierna(p,"#22252e",seg,Math.PI,E);const m=p.malla(MAT.chibi);m.position.set(a*.1*E,.93*E,0);g.add(m);piernas.push(m)}
      persona(l,{x:0,z:0,ry:Math.PI,e:E,piel:PIEL[i%4],ropa:cs[i],pelo:"#17110d",sombrero:"#dccb98",brazos:met,seg,sinPiernas:1,faja:"#a81f22"});
      const M0=[0,2.13,-.18];l.usa(i===0?"tela":i===2?"madera":"oro");
      if(i===0){l.cil("#d8cfb8",0,1.42,-.62,1.05,.42,1.05,Math.PI/2);for(const a of [-1,1]){l.geo(new T.TorusGeometry(.525,.03,6,24),"#a81f22",0,1.42,-.62+a*.2)}}
      if(i===1){l.palo(or,M0,[0,2.05,-.95],.045);l.geo(new T.TorusGeometry(.1,.018,6,14),or,0,2.0,-.55,1,.7,1.6,0,Math.PI/2);l.geo(new T.CylinderGeometry(.17,.02,.26,16,1,true),or,0,2.03,-1.05,1,1,1,-Math.PI/2)}
      if(i===2){l.palo("#17120f",M0,[0,1.56,-.68],.05);l.geo(new T.CylinderGeometry(.02,.06,.12,10,1,true),"#17120f",0,1.5,-.73,1,1,1,.72)}
      if(i===3)for(const a of [-1,1])l.cil(or,a*.17,1.72,-.62,.5,.025,.5,0,0,Math.PI/2+a*.2);
      if(i===4){l.geo(new T.TorusGeometry(.42,.09,8,20),or,.05,1.62,-.3,1,1.15,1);l.tubo(or,[[.42,1.6,-.3,.09],[.46,2.0,-.25,.11],[.44,2.4,-.25,.18],[.42,2.62,-.27,.33]],14);l.palo(or,M0,[.3,1.9,-.35],.04)}
      l.usa(null);
      g.add(l.malla(MAT.chibi));this.add(g);const [u,v]=casa[i];
      M.push({g,piernas,hx:x+u,hz:z+v,x:x+u,z:z+v,vx:0,vz:0,ry:Math.PI,salto:0,dur:.62,espera:0,giro:0,paso:0,susto:0})}
    this.musicos=M;
    this.anim.push((t,dt=.016)=>{
      dt=Math.min(dt,.05);const S1=this.partida,cus=S1&&S1.c||[],gente=S1&&S1.j||[];
      M.forEach((m,i)=>{
        let fx=(m.hx-m.x)*9,fz=(m.hz-m.z)*9,mira=null;
        for(const c of cus){ // ¿viene hacia mí? distancia por delante y qué tan cerca pasaría
          const dx=m.x-X(c.x),dz=m.z-Z(c.y),ca=Math.cos(c.a),sa=Math.sin(c.a),ad=dx*ca+dz*sa,la=dz*ca-dx*sa,d=Math.hypot(dx,dz);
          if(d>6||ad<-.4||Math.abs(la)>1.5)continue;mira=[-dx,-dz];m.susto=.5;
          const lado=la<0?-1:1,k=(1.5-Math.abs(la))*(6-d)*11;fx+=-sa*lado*k;fz+=ca*lado*k;
          if(d<2.3&&m.salto<=0&&m.espera<=0){m.salto=m.dur;m.espera=.9;m.giro=i%2?lado*TAU:0}}
        for(const p of gente){const dx=m.x-X(p.x),dz=m.z-Z(p.y),d=Math.hypot(dx,dz)||.01,R=p.dash>0&&p.rol==="v"?3.4:1.9;if(d<R){const k=(R-d)*70/d;fx+=dx*k;fz+=dz*k;if(p.dash>0&&p.rol==="v"){mira=[-dx,-dz];m.susto=.5;if(m.salto<=0&&m.espera<=0&&d<2.6){m.salto=m.dur;m.espera=1;m.giro=0}}}}
        for(const o of M)if(o!==m){const dx=m.x-o.x,dz=m.z-o.z,d=Math.hypot(dx,dz)||.01;if(d<1.25){fx+=dx/d*(1.25-d)*45;fz+=dz/d*(1.25-d)*45}}
        const am=Math.exp(-7*dt);m.vx=(m.vx+fx*dt)*am;m.vz=(m.vz+fz*dt)*am;const v=Math.hypot(m.vx,m.vz),q=v>7?7/v:1;m.x+=m.vx*q*dt;m.z+=m.vz*q*dt;
        const lx=m.x-m.hx,lz=m.z-m.hz,ld=Math.hypot(lx,lz);if(ld>2.8){m.x=m.hx+lx/ld*2.8;m.z=m.hz+lz/ld*2.8}
        m.salto=Math.max(0,m.salto-dt);m.espera=Math.max(0,m.espera-dt);m.susto=Math.max(0,m.susto-dt);
        const u=m.salto>0?1-m.salto/m.dur:0,alto=m.salto>0?Math.sin(u*Math.PI)*1.5:0,b=Math.sin(t*7.2+i*1.3),corre=Math.min(1,v/2.2);
        m.ry+=difAng(m.ry,mira?Math.atan2(-mira[0],-mira[1]):Math.PI)*Math.min(1,dt*9);m.paso+=v*dt*3.4;
        m.g.position.set(m.x,alto+(m.salto>0?0:Math.abs(b)*.05),m.z);
        // se inclina hacia donde esquiva
        const c=Math.cos(m.ry),k=Math.sin(m.ry),der=m.vx*c-m.vz*k,ade=-(m.vx*k+m.vz*c);
        m.g.rotation.set(lim(-ade*.06,-.3,.3)+(m.susto>0?.12:0),m.ry+b*.16*(1-corre)+m.giro*u*u*(3-2*u),lim(-der*.09,-.42,.42)+b*.05,"YXZ");
        const e=m.salto>0?Math.sin(u*Math.PI):0;m.piernas.forEach((p,n)=>{const s=n?1:-1;p.rotation.x=e?-e*(i%2?1.15:.5*s):Math.sin(m.paso+(n?Math.PI:0))*.8*corre;p.rotation.z=e&&!(i%2)?s*e*.7:0})});
    });
    this.halo(x-2,3,z+1,"#ffb050",6);this.halo(x+2,3,z+1,"#ffb050",6);
  }
  bordeCalle(){
    const p=["#e8b23c","#d8573c","#4fa9a0","#f3efe4","#7f8fd0","#e58aa0","#8cc07a","#f0a050"],z=["#8c3b22","#5a2418","#1f5e5a","#2456a8","#33407c","#7c1f3a","#3b6a34","#8a4210"],n=["TIENDA LA ESQUINA","","CAFÉ DEL VALLE","","PANADERÍA","","SOMBRERERÍA",""];
    let k=0;for(const l of ["N","S"])for(let a=-120;a<2120;){const b=a+[250,190,300,220,270][k%5];const c=(k*3+(l==="S"?1:0))%8,e=this.casa(l,a,b,{h:k%3===1?6.8:4.9,base:p[c],zocalo:z[c],pisos:k%3===1?2:1,tipo:n[c]?"tienda":"casa",letrero:n[c],fondo:z[c],puerta:z[(c+3)%8]});if(n[c])this.toldo(e,p[(c+2)%8],-e.w/2+.4,e.w/2-.4);a=b;k++}
    const L=this.def.lim,y0=Z(L[1])-.4,y1=Z(L[3])+.4;
    for(let i=0;i<11;i++){const x=X(120+i*176);this.guirnalda([x,9.4,y0],[x+(i%2?4:-4),9.4,y1],i%2);if(i%2)this.banderines([x+2,9,y0],[x+2,9,y1])}
    // cableado entre postes
    const ps=this.def.items.filter(i=>i.k==="poste"),m=[];for(const f of [0,1]){const q=ps.filter(i=>(i.y>800)==!!f).sort((a,b)=>a.x-b.x);for(let i=0;i<q.length-1;i++)for(const d of [-.6,0,.6]){for(let s=0;s<10;s++)for(const u of [s/10,(s+1)/10])m.push(X(q[i].x)+(X(q[i+1].x)-X(q[i].x))*u,7-Math.sin(u*Math.PI)*.9,Z(q[i].y)+d)}}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(m,3));this.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x0c0a16})));
    // portales de feria en los extremos
    for(const a of [-1,1]){const x=X(a<0?L[0]-10:L[2]+10);for(const y of [y0+1,y1-1])this.sol.caja("#b3261f",x,4,y,.8,8,.8);this.sol.caja("#b3261f",x,8,0,.8,1.8,y1-y0-1);const t=lienzo(1024,72,(g)=>{g.fillStyle="#b3261f";g.fillRect(0,0,1024,72);g.fillStyle="#ffd447";g.textAlign="center";g.textBaseline="middle";ajusta(g,"NOCHE DE FERIA • CALLE REAL • ÁBREGO",512,38,960,60)});this.plano(t,x-a*.45,8,0,y1-y0-2,1.7,-a*Math.PI/2);
      for(let i=0;i<9;i++){this.luz.caja(i%2?"#fcd116":"#ffffff",x+a*.6,.7,y0+2+i*(y1-y0-4)/8,.3,.9,(y1-y0-4)/8-.1);this.halo(x-a*.5,9.1,y0+2+i*(y1-y0-4)/8,["#ff5a4a","#ffd447","#39d3c0"][i%3],3,1)}}
    const q=[];for(let i=0;i<46;i++){q.push([X(azar(120,1880)),y0-.5,0]);q.push([X(azar(120,1880)),y1+.5,Math.PI])}this.publico(q);this.pueblo();
  }
  /* casas lejanas con ventanas encendidas y montañas */
  pueblo(){
    const s=this.sol,cs=["#6b5a6e","#57506e","#7a6070","#4e5270"];
    for(let i=0;i<150;i++){const a=Math.random()*TAU,r=azar(1,1.9),pq=this.def.plaza,x=Math.cos(a)*66*r,z=Math.sin(a)*(pq?68:56)*r,h=azar(3,6);if(Math.abs(x)<(pq?48:56)&&Math.abs(z)<(pq?64:30)||pq&&(Math.abs(Math.abs(x)-32.4)<8||Math.abs(z+32.4)<8||Math.abs(z-32.4)<8))continue;const w=azar(5,9),d=azar(5,8),ry=Math.random()<.5?0:Math.PI/2;s.caja(elige(cs),x,h/2,z,w,h,d,ry);s.geo(geoms.prisma,"#5b3140",x,h,z,d+1,1.5,w+.6,0,ry+Math.PI/2);if(i%2)this.halo(x*.97,h*.6,z*.97,"#ffae50",2.4)}
  }
  publico(ps){
    const piel=["#c98a5e","#a86c44","#e0a878","#8a5636"],ropa=["#a83a30","#c79a3a","#2f7f78","#3f5f98","#dcd8cc","#b06a38","#6a4a78","#5a6a4a"],L=[new Lote,new Lote,new Lote];
    if(SUAVE)ps=ps.filter((_,i)=>i%2<1);
    ps.forEach(([x,z,r],i)=>{const br=i%4===0?"arriba":i%4===1?"celular":"abajo";persona(L[i%3],{x,z,ry:r+azar(-.5,.5),e:1.32*azar(.9,1.06),piel:elige(piel),ropa:elige(ropa),pant:elige(["#2a2f3f","#3a4560","#4a3b2c","#23252b"]),pelo:elige(["#17110d","#2a1a10","#3a2a1c"]),sombrero:i%3!==1?elige(["#d8c795","#b9a067","#e6dcc0"]):0,brazos:br,seg:SUAVE?5:6})});
    L.forEach((l,i)=>{if(!l.p.length)return;const m=this.add(l.malla(MAT.solido,false));this.anim.push(t=>{m.position.y=Math.abs(Math.sin(t*3.6+i*1.1))*.05})})}
  curva(a,b,c){const p=[];for(let i=0;i<=16;i++){const u=i/16;p.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*c,a[2]+(b[2]-a[2])*u])}return p}
  guirnalda(a,b,col=0){
    const L=Math.hypot(b[0]-a[0],b[2]-a[2]),p=this.curva(a,b,L*.07),v=[];for(let i=0;i<16;i++)v.push(...p[i],...p[i+1]);
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));this.add(new T.LineSegments(g,this._cab||(this._cab=new T.LineBasicMaterial({color:0x1a1420}))));
    const cs=col?["#ff6a55","#ffd447","#4fe0cc","#ff9ad4","#7fb4ff"]:["#ffd98a"];for(let i=1;i<16;i++){const c=cs[i%cs.length];this.luz.geo(geoms.esfM,c,p[i][0],p[i][1]-.16,p[i][2],.24,.3,.24);this.halo(p[i][0],p[i][1]-.16,p[i][2],c,1.1,1)}}
  banderines(a,b){const p=this.curva(a,b,.7),cs=["#fcd116","#2b62c4","#ce1126","#16a79a","#fff"],d=new T.Vector3(b[0]-a[0],0,b[2]-a[2]).normalize();for(let i=0;i<16;i++){const q=p[i],g=new T.BufferGeometry(),A=[q[0]-d.x*.3,q[1],q[2]-d.z*.3],B=[q[0]+d.x*.3,q[1],q[2]+d.z*.3],C=[q[0],q[1]-.75,q[2]];g.setAttribute("position",new T.Float32BufferAttribute([...A,...B,...C,...B,...A,...C],3));g.computeVertexNormals();this.sol.usa("lona").geo(g,cs[i%5],0,0,0);this.sol.usa(null)}}
  cielo(){
    const c=new T.Mesh(new T.SphereGeometry(420,32,20),new T.ShaderMaterial({uniforms:{t:U.t,sol:U.sol},side:T.BackSide,depthWrite:false,vertexShader:"varying vec3 d;void main(){d=position;vec4 p=viewMatrix*vec4(position+cameraPosition,1.);gl_Position=projectionMatrix*p;}",
      fragmentShader:`varying vec3 d;uniform float t;uniform vec3 sol;${GLSL.cielo}
      float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
      float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<${SUAVE?4:6};i++){s+=n(p)*a;p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
      void main(){vec3 v=normalize(d);vec3 c=cieloB(v,sol);float s=max(dot(v,sol),0.);c+=vec3(3.4,1.9,.8)*smoothstep(.9988,.9995,s)*3.;
        if(v.y>.01){vec2 p=v.xz/(v.y+.14)*1.5+vec2(t*.006,0.);float f=fb(p+n(p*.6)*.8),m=smoothstep(.46,.78,f)*smoothstep(.01,.16,v.y),l=n(p+sol.xz*.22)*.5+n(p*2.03+vec2(17.,9.)+sol.xz*.44)*.25+.12;float b=clamp((f-l)*2.6+.45,0.,1.);
          vec3 nu=mix(vec3(.17,.17,.27),vec3(1.35,.62,.33)*(.55+.9*pow(s,3.)),b);c=mix(c,nu,m*.86);
          float e=h(floor(v.xz/(v.y+.3)*190.));c+=step(.9972,e)*(1.-m)*smoothstep(.35,.9,v.y)*.5;}
        gl_FragColor=vec4(c,1.);}`}));c.renderOrder=9;c.frustumCulled=false;this.add(c);
    // cerros con relieve: malla polar con ruido de crestas
    {const A=SUAVE?96:180,B=SUAVE?9:16,l=new Lote,v=[],ix=[],H=(x,z,u)=>{let h=0,a=1,f=.011;for(let o=0;o<5;o++){h+=a*(1-Math.abs(Math.sin(x*f+o*1.7+Math.sin(z*f*.9+o)*1.3)*Math.cos(z*f*1.1-o*2.1+Math.sin(x*f*.7)*.9)));a*=.48;f*=2.07}return Math.pow(u,1.25)*(h*30-6)};
      for(let j=0;j<=B;j++)for(let i=0;i<A;i++){const a=i/A*TAU,u=j/B,r=122+u*u*190+u*20,x=Math.cos(a)*r,z=Math.sin(a)*r;v.push(x,H(x,z,u)-1,z)}for(let j=0;j<B;j++)for(let i=0;i<A;i++){const p=j*A+i,q=j*A+(i+1)%A;ix.push(p,p+A,q,q,p+A,q+A)}
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(A*2)<0){for(let k=0;k<ix.length;k+=3){const w=ix[k];ix[k]=ix[k+1];ix[k+1]=w}g.setIndex(ix);g.computeVertexNormals()}
      l.usa("hierba").geo(g,"#48562f",0,0,0);const m=l.malla(MAT.solido,false);this.add(m);for(let i=0;i<(SUAVE?40:90);i++){const a=Math.random()*TAU,u=azar(.1,.5),r=122+u*u*190+u*20,x=Math.cos(a)*r,z=Math.sin(a)*r;this.halo(x,H(x,z,u)+1,z,"#ffb860",1.6)}}
    // luciérnagas
    const N=36,b=[],g=new T.BufferGeometry(),p=new Float32Array(N*3);for(let i=0;i<N;i++)b.push([X(azar(300,1700)),azar(.8,4),Z(azar(500,1150)),Math.random()*9]);g.setAttribute("position",new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({size:.14,map:texBrillo,color:lin("#d8ff7a"),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));m.frustumCulled=false;this.add(m);
    this.anim.push(t=>{for(let i=0;i<N;i++){const q=b[i];p[i*3]=q[0]+Math.sin(t*.5+q[3])*2;p[i*3+1]=q[1]+Math.sin(t*.9+q[3]*2)*.6;p[i*3+2]=q[2]+Math.cos(t*.4+q[3])*2}g.attributes.position.needsUpdate=true;m.material.opacity=.55+.35*Math.sin(t*2)});
  }
  altura(x,y){const p=this.def.plaza;return 0}
  tick(t,dt,alto,cam,yo){
    for(let k=0;k<3&&this.cola.length;k++)this.cola.shift().visible=true;
    for(const f of this.anim)f(t,dt);this.matHalo.uniforms.t.value=t;this.matHalo.uniforms.alto.value=alto;this.matHaloAlto.value=alto;
    for(const c of this.copas){ // ¿la copa está entre la cámara y el jugador?
      let o=1;if(yo){const vx=yo.x-cam.x,vz=yo.z-cam.z,l=vx*vx+vz*vz,u=lim(((c.x-cam.x)*vx+(c.z-cam.z)*vz)/l,0,1),d=Math.hypot(cam.x+vx*u-c.x,cam.z+vz*u-c.z),yy=cam.y+(yo.y-cam.y)*u;if(d<c.r+1.4&&yy>c.y-c.r-1.5&&yy<c.y+c.r+3)o=.2}
      c.o+=(o-c.o)*Math.min(1,dt*8);c.mat.uniforms.op.value=c.o}
  }
  libera(){U.fuente.value.set(0,0,0,.84);this.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!Object.values(MAT).includes(o.material)){const m=o.material.map||o.material.uniforms&&o.material.uniforms.map&&o.material.uniforms.map.value,k=o.material.uniforms&&o.material.uniforms.mascara;for(const t of [m,k&&k.value])if(t&&t!==texBrillo&&t!==_lisa&&t!==_hojas.t)t.dispose();o.material.dispose()}})}
}
