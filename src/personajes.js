/* ============================================================
   3. PERSONAJES, PREMIOS Y PIROTECNIA
   Los modelos miran hacia +z; el rumbo lógico se convierte con π/2 − dir.
   ============================================================ */
const PIEL=["#c98a5e","#e0a878","#a86c44","#d39a6a"];
const COLOR_ESP=["#2f9e8f","#e8a12c","#7a5fd0","#d9568a"],COLOR_VACA=["#1c1a22","#7a3f1f","#4a4f63","#9c2f22"];
const mallaDe=(l,s=true)=>l.malla(MAT.chibi,s,false);
const _cache={};
const una=(k,f)=>_cache[k]||(_cache[k]=f());
function grupo(p,m,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);if(m)g.add(m);if(p)p.add(g);return g}
const clon=m=>{const n=new T.Mesh(m.geometry,m.material);n.castShadow=m.castShadow;return n};

function cabeza(l,piel,y,f=1){ // cara chibi: ojos grandes, cejas, nariz, sonrisa
  l.esf(piel,0,y,0,1.08*f,1*f,1.02*f);for(const a of [-1,1]){l.esf(piel,a*.53*f,y-.02,0,.2,.26,.16);l.esf("#fff",a*.2*f,y+.03,.44*f,.25,.3,.14);l.esf("#2a160c",a*.19*f,y+.02,.505*f,.15,.2,.08);l.esf("#fff",a*.19*f+.04,y+.08,.54*f,.05,.06,.04);l.caja("#2a160c",a*.2*f,y+.23,.47*f,.24,.05,.06,0,0,a*-.12);l.esf("#f08a72",a*.34*f,y-.14,.38*f,.2,.12,.1)}
  l.esf(piel,0,y-.07,.52*f,.15,.12,.13);l.geo(new T.TorusGeometry(.13,.028,6,12,Math.PI),"#6b1f16",0,y-.17,.475*f,1,1,1,0,0,Math.PI);
}
function sombrero(l,y,c="#efdcaa",b="#1c1a22",r=1){l.tronco(c,0,y,0,.92*r,.98*r,.07,24);l.geo(new T.TorusGeometry(.94*r,.05,6,28),c,0,y+.03,0,1,1,1,Math.PI/2);l.tronco(c,0,y+.24,0,.4*r,.5*r,.45,18);l.tronco(b,0,y+.09,0,.505*r,.51*r,.13,18);l.esf(c,0,y+.45,0,.78*r,.16,.78*r);l.geo(new T.TorusGeometry(.72*r,.02,4,28),b,0,y+.045,0,1,1,1,Math.PI/2)}

function manta(col){
  const t=lienzo(512,512,(g)=>{g.fillStyle="#fbf7ee";g.fillRect(0,0,512,512);g.fillStyle=col;
    for(const [x,y,r] of [[70,90,46],[180,60,30],[60,250,36],[110,400,52],[230,470,30],[420,80,50],[330,40,26],[460,240,40],[400,380,54],[310,480,28],[160,190,24],[360,200,26]]){g.beginPath();for(let a=0;a<TAU;a+=.3){const R=r*(1+.24*Math.sin(a*3+x)+.12*Math.sin(a*5+y));g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}g.fill()}
    // gualdrapa turquesa con flores
    g.fillStyle="#f6b81a";g.fillRect(138,120,236,264);g.fillStyle="#139a94";g.fillRect(148,130,216,244);g.fillStyle="#0e7f7b";g.fillRect(160,142,192,220);
    for(const [x,y,c,r] of [[256,252,"#e2352b",42],[195,185,"#ffd447",24],[317,185,"#ff8bd0",24],[195,320,"#ff8bd0",24],[317,320,"#ffd447",24]]){g.fillStyle="#5fc25a";g.beginPath();g.ellipse(x+r,y+r*.6,r*.7,r*.3,.6,0,TAU);g.ellipse(x-r,y+r*.6,r*.7,r*.3,-.6,0,TAU);g.fill();g.fillStyle=c;for(let i=0;i<6;i++){const a=i/6*TAU;g.beginPath();g.arc(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.42,0,TAU);g.fill()}g.fillStyle="#fff6d8";g.beginPath();g.arc(x,y,r*.32,0,TAU);g.fill()}
    g.fillStyle="#d6322a";g.fillRect(0,0,30,512);g.fillRect(482,0,30,512);g.fillRect(0,0,512,14);g.fillRect(0,498,512,14);g.fillStyle="#f6b81a";g.fillRect(30,14,14,484);g.fillRect(468,14,14,484);g.fillRect(30,14,452,8);g.fillRect(30,490,452,8)});
  const g=new T.PlaneGeometry(1,1,24,8),P=g.attributes.position;
  for(let i=0;i<P.count;i++){const u=P.getX(i)*2,v=P.getY(i);let x,y;const s=Math.abs(u);if(s<.68){const a=u/.68*Math.PI/2;x=Math.sin(a)*.86;y=Math.cos(a)*.62}else{x=Math.sign(u)*(.86+(s-.68)*.35);y=-(s-.68)/.32*.72+Math.sin(v*24)*.03}const e=1-.1*Math.pow(Math.abs(v*2),3);P.setXYZ(i,x*e,y*(s<.68?e:1),v*2.75)}
  g.computeVertexNormals();return new T.Mesh(g,mate({map:t,side:T.DoubleSide,roughness:.85}));
}
function modeloVaca(c){return una("v"+c,()=>{
  const o={},piel=PIEL[c%4],mancha=COLOR_VACA[c%4];
  let l=new Lote;l.caja("#7b5836",0,-.18,0,.36,.52,.4);l.caja("#8b6742",.19,-.2,0,.06,.22,.24);l.caja(piel,0,-.48,0,.24,.18,.26);l.caja("#1b1512",0,-.66,.04,.32,.26,.46);l.caja("#0f0b0a",0,-.77,.06,.36,.07,.54);o.pierna=mallaDe(l);
  l=new Lote; // torso, cinturón, poncho y brazos arriba
  l.tronco(piel,0,.42,0,.4,.34,.7,14);l.caja("#7b5836",0,.05,0,.74,.24,.5);l.caja("#2a1a10",0,.18,0,.78,.11,.54);l.caja("#d9dce2",0,.18,.28,.18,.15,.05);
  l.tronco("#fbf7ee",0,.62,0,.3,.78,.56,4,0,Math.PI/4);l.tronco("#fcd116",0,.5,0,.655,.7,.07,4,0,Math.PI/4);l.tronco("#1c3f94",0,.44,0,.7,.735,.06,4,0,Math.PI/4);l.tronco("#ce1126",0,.38,0,.735,.775,.06,4,0,Math.PI/4);
  for(let i=0;i<9;i++)for(const s of [-1,1]){l.caja("#fbf7ee",-.5+i*.125,.27,s*.555,.05,.16,.04);l.caja("#fbf7ee",s*.555,.27,-.5+i*.125,.04,.16,.05)}
  cabeza(l,piel,1.3,.95);l.geo(new T.TorusGeometry(.12,.05,6,10,Math.PI),"#2a160c",0,1.14,.5,1.3,.7,1);sombrero(l,1.66,"#efdcaa","#1c1a22",.86);
  for(const a of [-1,1]){l.palo(piel,[a*.42,.72,0],[a*.8,1.35,.1],.22);l.palo(piel,[a*.8,1.35,.1],[a*.74,2.1,.12],.19);l.esf(piel,a*.74,2.16,.12,.26)}
  o.torso=mallaDe(l);
  l=new Lote; // armazón de madera, cabeza, cachos y cola
  const w="#a8713c";for(const a of [-1,1]){l.palo(w,[a*.74,-.32,-1.5],[a*.74,-.32,1.5],.12);}for(const z of [-1.35,0,1.35])l.palo(w,[-.82,-.32,z],[.82,-.32,z],.1);l.palo(w,[0,.45,-1.4],[0,.45,1.5],.1);
  l.palo("#fbf7ee",[0,.15,1.2],[0,.35,1.75],.7);
  l.esf("#fbf7ee",0,.42,1.95,1.02,.98,1.05);l.esf(mancha,.3,.62,1.98,.5,.52,.72);l.esf("#f49aa6",0,.14,2.42,.82,.56,.56);for(const a of [-1,1]){l.esf("#8c3a4a",a*.17,.2,2.68,.12,.15,.08);l.esf("#fff",a*.3,.56,2.36,.34,.38,.2);l.esf("#1b120c",a*.29,.55,2.45,.2,.26,.12);l.esf("#fff",a*.29+.05,.62,2.5,.07,.08,.05);l.caja("#1b120c",a*.3,.8,2.34,.34,.06,.08,0,0,a*.22);
    l.esf(a>0?mancha:"#fbf7ee",a*.7,.58,1.85,.6,.24,.3,0,0,a*-.35);l.esf("#f49aa6",a*.7,.57,1.93,.42,.14,.2,0,0,a*-.35)}
  l.geo(new T.TorusGeometry(.17,.03,6,12,Math.PI),"#8c3a4a",0,.06,2.67,1,1,1,0,0,Math.PI);
  const flor=(x,y,z,r,cc)=>{for(let i=0;i<6;i++){const a=i/6*TAU;l.esf(cc,x+Math.cos(a)*r,y+Math.sin(a)*r,z,r*1.15,r*1.15,.07)}l.esf("#ffd447",x,y,z+.03,r*1.1,r*1.1,.08)};flor(0,.82,2.32,.11,"#e2352b");flor(-.2,.99,2.17,.07,"#3d6fd1");flor(.2,.99,2.17,.07,"#ff8bd0");l.esf("#4aa052",0,.98,2.24,.12,.07,.05);
  o.tips=[];
  for(const a of [-1,1]){const cv=new T.CatmullRomCurve3([new T.Vector3(a*.28,.86,1.9),new T.Vector3(a*.75,1.02,1.9),new T.Vector3(a*1.02,1.35,1.98),new T.Vector3(a*.92,1.78,2.08)]);const n=7;for(let i=0;i<n;i++){const p=cv.getPoint(i/n),q=cv.getPoint((i+1)/n);l.palo(i%2?"#f1e4c4":"#e2d0a4",p.toArray(),q.toArray(),.27-i*.026)}
    l.geo(new T.TorusGeometry(.14,.045,6,12),["#fcd116"][0],a*.62,.97,1.9,1,1,1,0,Math.PI/2);l.geo(new T.TorusGeometry(.13,.04,6,12),"#1c3f94",a*.72,1.02,1.9,1,1,1,0,Math.PI/2);l.geo(new T.TorusGeometry(.12,.04,6,12),"#ce1126",a*.82,1.1,1.9,1,1,1,0,Math.PI/2);
    l.palo("#5a3a22",[a*.92,1.76,2.08],[a*.88,2.02,2.12],.16);o.tips.push(new T.Vector3(a*.88,2.08,2.12))}
  l.palo("#fbf7ee",[0,.3,-1.4],[0,-.1,-1.75],.1);l.esf(mancha,0,-.25,-1.8,.22,.42,.22);
  o.vaca=mallaDe(l);o.manta=manta(mancha);o.manta.castShadow=true;
  const cg=new T.PlaneGeometry(.12,.95,1,6);cg.translate(0,-.47,0);o.cinta=["#fcd116","#1c3f94","#ce1126"].map(k=>new T.Mesh(cg,new T.MeshBasicMaterial({color:lin(k),side:T.DoubleSide})));
  return o})}
function modeloEsp(c){return una("e"+c,()=>{
  const o={},piel=PIEL[(c+1)%4],col=COLOR_ESP[c%4];
  let l=new Lote;l.caja("#3f4a68",0,-.2,0,.34,.52,.38);l.caja("#7a4a26",0,-.58,.04,.32,.34,.46);l.caja("#efe3cc",0,-.43,.02,.35,.08,.42);l.caja("#2a1a10",0,-.76,.06,.35,.07,.52);o.pierna=mallaDe(l);
  l=new Lote;l.tronco(col,0,.42,0,.36,.44,.76,14);l.caja("#3f4a68",0,.06,0,.74,.2,.5);l.caja("#5a3216",0,.15,0,.78,.1,.54);l.caja("#e9c04f",0,.15,.28,.16,.14,.05);l.caja("#fff6e0",0,.5,.4,.16,.5,.05);l.geo(new T.TorusGeometry(.27,.1,6,14),"#d6322a",0,.8,0,1,1,1,Math.PI/2);l.geo(geoms.cono,"#d6322a",0,.66,.34,.3,.3,.1,Math.PI);
  for(const a of [-1,1])l.palo("#8a5a30",[a*.26,.78,.26],[a*.3,.2,.34],.1);
  // mochila con saco enrollado
  l.caja("#a8713c",0,.5,-.5,.66,.68,.36);l.caja("#8a5a30",0,.72,-.52,.7,.24,.4);l.caja("#c78a4c",0,.36,-.72,.42,.28,.1);l.cil("#5b8f6a",0,.95,-.5,.32,.86,.32,0,0,Math.PI/2);for(const a of [-1,1])l.cil("#2a1a10",a*.24,.95,-.5,.34,.05,.34,0,0,Math.PI/2);
  cabeza(l,piel,1.33);
  l.esf("#3a2114",0,1.42,-.1,1.12,.95,1);l.geo(geoms.esf,piel,0,1.31,.09,1.03,.92,.92);
  sombrero(l,1.72,c%2?"#efdcaa":"#c99a5a",c%2?"#1c1a22":"#7a2a16",.92);o.torso=mallaDe(l);
  l=new Lote;l.palo(col,[0,0,0],[0,-.3,.02],.24);l.palo(piel,[0,-.28,.02],[0,-.58,.08],.18);l.esf(piel,0,-.62,.1,.22);o.brazo=mallaDe(l);
  return o})}
const ruana=()=>una("ruana",()=>{const t=lienzo(256,128,(g)=>{g.fillStyle="#d1231c";g.fillRect(0,0,256,128);g.fillStyle="#ffd447";g.fillRect(0,96,256,8);g.fillRect(0,112,256,5);g.fillStyle="#8c120e";for(let i=0;i<8;i++)g.fillRect(i*32,0,8,94)});const g=new T.CylinderGeometry(.25,1.5,.8,28,4,true),P=g.attributes.position;for(let i=0;i<P.count;i++){const a=Math.atan2(P.getZ(i),P.getX(i)),k=(.4-P.getY(i))/.8;P.setY(i,P.getY(i)+Math.sin(a*5)*.16*k)}g.computeVertexNormals();return new T.Mesh(g,mate({map:t,side:T.DoubleSide,roughness:.8,emissive:0x4a0806}))});
const corona=()=>una("corona",()=>{const l=new Lote,o="#ffc928";l.geo(new T.CylinderGeometry(.42,.38,.26,16,1,true),o,0,0,0);l.geo(new T.CylinderGeometry(.4,.36,.26,16,1,true),"#c98f12",0,0,0,-1,1,1);for(let i=0;i<6;i++){const a=i/6*TAU;l.geo(geoms.cono,o,Math.cos(a)*.41,.26,Math.sin(a)*.41,.24,.34,.12,0,-a+Math.PI/2);l.esf(["#e2352b","#3d8fd1","#4aa052"][i%3],Math.cos(a)*.42,.02,Math.sin(a)*.42,.13);l.esf("#fff3b8",Math.cos(a)*.41,.45,Math.sin(a)*.41,.1)}return l.malla(mate({vertexColors:true,metalness:.35,roughness:.35,emissive:0x6a4200,side:T.DoubleSide}),false,false)});

function rotulo(txt,col,yo){const t=lienzo(320,72,(g)=>{g.font=`40px ${LETRA}`;const w=Math.min(300,g.measureText(txt).width+34);g.fillStyle="rgba(24,14,30,.62)";g.beginPath();const x=160-w/2,r=26;g.moveTo(x+r,10);g.arcTo(x+w,10,x+w,62,r);g.arcTo(x+w,62,x,62,r);g.arcTo(x,62,x,10,r);g.arcTo(x,10,x+w,10,r);g.fill();g.textAlign="center";g.textBaseline="middle";g.fillStyle=col;ajusta(g,txt,160,39,270,38)});
  const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false}));s.scale.set(3.2,.72,1);s.renderOrder=20;return s}

class Figura{
  constructor(p,yo){
    this.rol=p.rol;this.g=new T.Group();this.c=grupo(this.g);this.f=Math.random()*6;this.rot=Math.PI/2-p.dir;this.giro=0;this.vel=0;
    const v=p.rol==="v",m=v?modeloVaca(p.c):modeloEsp(p.c);this.m=m;
    this.pl=[-1,1].map(a=>grupo(this.c,clon(m.pierna),a*.2,.82,0));this.t=grupo(this.c,clon(m.torso),0,.82,0);
    if(v){this.va=grupo(this.c,clon(m.vaca),0,3.3,0);const k=clon(m.manta);this.va.add(k);
      this.ci=[];for(const s of [-1,1])m.cinta.forEach((q,i)=>{const r=grupo(this.va,clon(q),s*(.62+i*.1),.94+i*.05,1.84);this.ci.push(r)})}
    else{this.br=[-1,1].map(a=>grupo(this.t,clon(m.brazo),a*.46,.72,0));this.ru=clon(ruana());this.ru.visible=false;this.ru.position.y=1.35;this.c.add(this.ru);this.co=clon(corona());this.co.visible=false;this.g.add(this.co)}
    const col=v?"#ff6a3c":"#3fe0cc";
    const a=new T.Mesh(una("aro",()=>new T.RingGeometry(1.02,1.24,36)),new T.MeshBasicMaterial({color:lin(yo?"#ffe14a":col),transparent:true,opacity:yo?.95:.55,depthWrite:false}));a.rotation.x=-Math.PI/2;a.position.y=.05;this.g.add(a);this.aro=a;
    if(SUAVE){const b=new T.Mesh(una("sombraP",()=>new T.PlaneGeometry(2.6,2.6)),una("matSombraP",()=>new T.MeshBasicMaterial({color:0x0c0618,alphaMap:lienzo(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,"#fff");r.addColorStop(1,"#000");g.fillStyle=r;g.fillRect(0,0,64,64)}),transparent:true,opacity:.6,depthWrite:false})));b.rotation.x=-Math.PI/2;b.position.y=.04;this.g.add(b)}
    if(yo){const f=new T.Mesh(una("flecha",()=>{const s=new T.Shape();s.moveTo(0,2.15);s.lineTo(.42,1.45);s.lineTo(-.42,1.45);return new T.ShapeGeometry(s)}),a.material);f.rotation.x=-Math.PI/2;f.rotation.z=Math.PI;f.position.y=.05;this.fl=grupo(this.g,f)}
    else{this.no=rotulo(p.nombre,v?"#ffb08a":"#a6fff2");this.no.position.y=v?5.9:3.6;this.g.add(this.no)}
  }
  tick(p,dt,t,lider,fx){
    const v=Math.hypot(p.vx,p.vy),k=Math.min(1,v/230);this.vel+=(k-this.vel)*Math.min(1,dt*10);
    this.g.position.set(X(p.x),0,Z(p.y));this.f+=dt*(5+v*.045)*(k>.08?1:0);
    this.rot+=difAng(this.rot,Math.PI/2-p.dir)*Math.min(1,dt*16);
    const s=Math.sin(this.f)*this.vel,b=Math.abs(Math.cos(this.f))*this.vel;
    this.pl[0].rotation.x=s*.95;this.pl[1].rotation.x=-s*.95;
    const dash=p.dash>0,quem=p.atur>0;
    this.c.position.y=b*.16+(quem?Math.abs(Math.sin(t*16))*.5:0);
    this.c.rotation.set(dash?.32:this.vel*.1,this.rot,quem?Math.sin(t*30)*.12:0,"YXZ");
    this.t.scale.y=1+Math.sin(t*2.4)*.012;
    if(this.fl)this.fl.rotation.y=this.rot;
    const par=p.invul>0&&p.atur<=0?(Math.sin(t*26)>-.2):true;this.c.visible=par;
    if(this.rol==="v"){
      this.va.position.y=3.3+b*.14;this.va.rotation.set(s*.05+(dash?.12:0),Math.sin(this.f*.5)*.05*this.vel,Math.sin(this.f)*.07*this.vel+Math.sin(t*2)*.015);
      this.ci.forEach((c,i)=>{c.rotation.x=.25+this.vel*(dash?1.35:.95)+Math.sin(t*9+i)*.18;c.rotation.z=Math.sin(t*6+i*1.7)*.2});
      // mechas de los dos cachos
      if(fx){this.g.updateMatrixWorld(true);const n=dash?3:1;for(const q of this.m.tips){_v.copy(q).applyMatrix4(this.va.matrixWorld);if(!dash&&Math.random()>dt*52)continue;for(let i=0;i<n;i++)fx.chispa(_v.x,_v.y,_v.z,azar(-1.5,1.5)-p.vx*S*.15,azar(1.4,4.6),azar(-1.5,1.5)-p.vy*S*.15,azar(.35,.9),azar(.22,.5),Math.random()<.3?[1,.95,.7]:[1,azar(.45,.75),.12],6)}
        if(Math.random()<dt*7)fx.humo(_v.x,_v.y+.3,_v.z,.5)}
    }else{
      const to=p.toreo>0;this.br[0].rotation.set(to?0:-s*.9,0,to?-1.5:-.12-(quem?2.4:0));this.br[1].rotation.set(to?0:s*.9,0,to?1.5:.12+(quem?2.4:0));
      if(to){this.giro+=dt*17;this.c.rotation.y=this.rot+this.giro;this.ru.scale.setScalar(Math.min(1,this.ru.scale.x+dt*7))}else{this.giro=0;this.ru.scale.setScalar(.3)}this.ru.visible=to;
      this.co.visible=lider;if(lider){this.co.position.y=3.2+Math.sin(t*3)*.08+this.c.position.y;this.co.rotation.y=t*1.6;if(this.no)this.no.position.y=4.3}else if(this.no)this.no.position.y=3.6;
      if(fx){if((p.boost>0||dash)&&Math.random()<dt*46)fx.chispa(this.g.position.x+azar(-.3,.3),azar(.2,1.2),this.g.position.z+azar(-.3,.3),0,.8,0,.45,.4,dash?[.5,.9,1]:[1,.85,.3],0);
        if(p.invul>1.2&&Math.random()<dt*24)fx.humo(this.g.position.x+azar(-.3,.3),1.9,this.g.position.z+azar(-.3,.3),.6,.22)}
    }
  }
  libera(){if(this.no){this.no.material.map.dispose();this.no.material.dispose()}this.aro.material.dispose()}
}
class Perro{
  constructor(){
    const c="#c98a3f",b="#fff3dc";this.g=new T.Group();let l=new Lote;
    l.esf(c,0,.62,-.05,.6,.56,1.05);l.esf(b,0,.52,.25,.46,.44,.4);l.esf(c,0,1.02,.55,.68,.62,.6);l.esf(b,0,.92,.85,.36,.28,.36);l.esf("#1b120c",0,1,1.03,.15,.12,.1);l.esf("#e8697c",0,.8,.95,.14,.06,.2);
    for(const a of [-1,1]){l.esf("#1b120c",a*.16,1.12,.83,.12,.15,.08);l.esf("#fff",a*.16+.02,1.15,.87,.04,.04,.03);l.geo(geoms.cono,"#8a5a26",a*.24,1.38,.5,.24,.36,.14,0,0,a*-.3)}l.geo(new T.TorusGeometry(.24,.06,6,14),"#e2352b",0,.8,.38,1,1,1,.5);l.esf("#ffd447",0,.6,.56,.13);
    this.c=grupo(this.g,mallaDe(l));l=new Lote;l.caja(c,0,-.18,0,.15,.36,.17);l.caja(b,0,-.36,.03,.17,.12,.22);const m=mallaDe(l);this.p=[[-.17,.28],[.17,.28],[-.17,-.36],[.17,-.36]].map(([x,z])=>grupo(this.c,clon(m),x,.42,z));
    l=new Lote;l.palo(c,[0,0,0],[0,.4,-.22],.14);l.esf(b,0,.44,-.24,.17);this.q=grupo(this.c,mallaDe(l),0,.78,-.5);this.f=0;this.rot=0}
  tick(d,dt,t){const v=Math.hypot(d.vx,d.vy),k=Math.min(1,v/200);this.f+=dt*(4+v*.075);this.rot+=difAng(this.rot,Math.PI/2-d.dir)*Math.min(1,dt*12);this.g.position.set(X(d.x),Math.abs(Math.sin(this.f))*.2*k,Z(d.y));this.g.rotation.y=this.rot;this.c.rotation.x=Math.sin(this.f)*.13*k;const s=Math.sin(this.f)*k;this.p[0].rotation.x=this.p[1].rotation.x=s*1.1;this.p[2].rotation.x=this.p[3].rotation.x=-s*1.1;this.q.rotation.z=Math.sin(t*16)*.5}
}

/* Premios */
const modeloPremio=k=>una("p"+k,()=>{const l=new Lote,z=new Lote;
  if(k===0){l.caja("#b3261f",0,.05,0,.85,.14,.85);l.caja("#b3261f",0,.95,0,.85,.12,.85);l.geo(new T.ConeGeometry(.6,.4,4),"#d6322a",0,1.2,0,1,1,1,0,Math.PI/4);for(const a of [-1,1])for(const b of [-1,1])l.caja("#e9b63a",a*.36,.5,b*.36,.09,.85,.09);l.geo(new T.TorusGeometry(.16,.035,6,12),"#e9b63a",0,1.5,0);z.caja("#ffdf7a",0,.5,0,.6,.72,.6)}
  if(k===1){l.tronco("#fff6e0",0,.1,0,.75,.5,.12,20);l.tronco("#2b62c4",0,.165,0,.76,.75,.03,20);for(const [x,y,w] of [[-.28,.45,.12],[.3,.45,.18],[0,.45,-.32],[0,.95,0]]){l.geo(geoms.esfB,"#e8a02c",x,y,w,.68,.62,.68,x,y,w);l.esf("#ffd071",x-.08,y+.16,w+.12,.3,.22,.3)}}
  if(k===2){sombrero(l,.4,"#fff3d4","#1c1a22",.95);l.geo(new T.TorusGeometry(.55,.03,4,24),"#1c1a22",0,.45,0,1.05,1.05,1,Math.PI/2);l.geo(geoms.cono,"#e2352b",.42,.72,0,.12,.55,.12,0,0,-.5)}
  if(k===3){const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.36:.82,a=i/10*TAU+Math.PI/2;s[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r)}z.geo(new T.ExtrudeGeometry(s,{depth:.18,bevelEnabled:true,bevelSize:.07,bevelThickness:.09,bevelSegments:2}),"#ffc21e",0,.85,-.09);z.geo(new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}),"#fff0a0",0,.85,.15,.55,.55,1);z.geo(new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}),"#fff0a0",0,.85,-.21,.55,.55,1)}
  return {s:l.p.length?mallaDe(l):null,z:z.p.length?z.malla(MAT.luz,false,false):null}});
const COL_PREMIO=["#ff7a3c","#ffb13a","#ffffff","#ffe04a"];
class Premio{
  constructor(o){const m=modeloPremio(o.k);this.g=new T.Group();this.c=grupo(this.g);if(m.s)this.c.add(clon(m.s));if(m.z)this.c.add(clon(m.z));this.c.scale.setScalar(.01);this.e=0;this.g.position.set(X(o.x),0,Z(o.y));
    this.h=new T.Sprite(new T.SpriteMaterial({map:texBrillo,color:COL_PREMIO[o.k],transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));this.h.scale.set(4,4,1);this.h.position.y=1.5;this.g.add(this.h);
    this.a=new T.Mesh(una("aroP",()=>new T.RingGeometry(.75,.95,28)),new T.MeshBasicMaterial({color:lin(COL_PREMIO[o.k]),transparent:true,opacity:.7,depthWrite:false}));this.a.rotation.x=-Math.PI/2;this.a.position.y=.06;this.g.add(this.a);this.f=o.id}
  tick(dt,t){this.e=Math.min(1,this.e+dt*3.5);const s=this.e<1?1.25*Math.sin(this.e*Math.PI*.62):1.2;this.c.scale.setScalar(Math.max(.01,s));this.c.position.y=.75+Math.sin(t*2.6+this.f)*.18;this.c.rotation.y=t*1.7+this.f;const k=1+Math.sin(t*4+this.f)*.12;this.a.scale.set(k,k,1)}
  libera(){this.h.material.dispose();this.a.material.dispose()}
}
class Cucarachero{
  constructor(){const m=una("cuca",()=>{const l=new Lote;l.cil("#e2352b",0,0,0,.26,.62,.26,Math.PI/2);l.cil("#ffd447",0,0,.2,.28,.1,.28,Math.PI/2);l.cil("#ffd447",0,0,-.2,.28,.1,.28,Math.PI/2);return l.malla(MAT.luz,false,false)});this.g=new T.Group();this.c=grupo(this.g,clon(m));this.h=new T.Sprite(una("mcuca",()=>new T.SpriteMaterial({map:texBrillo,color:0xffa040,blending:T.AdditiveBlending,depthWrite:false,transparent:true})));this.h.scale.set(3,3,1);this.g.add(this.h)}
  tick(c,dt,t,fx){this.g.position.set(X(c.x),.7+Math.abs(Math.sin(t*11+c.id))*.45,Z(c.y));this.c.rotation.y=Math.PI/2-c.a;this.c.rotation.x=t*18;const k=2.6+Math.random()*1.2;this.h.scale.set(k,k,1);
    const p=this.g.position;for(let i=0;i<2;i++)if(Math.random()<dt*75)fx.chispa(p.x,p.y,p.z,azar(-2,2)-Math.cos(c.a)*4,azar(-.5,2.5),azar(-2,2)-Math.sin(c.a)*4,azar(.2,.6),azar(.2,.46),Math.random()<.4?[1,1,.8]:[1,.6,.15],5);if(Math.random()<dt*14)fx.humo(p.x,p.y,p.z,.35)}
}

/* Partículas: dos nubes de puntos con capacidad fija (chispas aditivas y humo) */
class Fuegos{
  constructor(esc,bajo){this.a=this.nube(SUAVE?420:bajo?900:2200,true);this.b=this.nube(SUAVE?50:bajo?90:240,false);esc.add(this.b.m,this.a.m)}
  nube(N,ad){const g=new T.BufferGeometry(),o={N,i:0,pos:new Float32Array(N*3),col:new Float32Array(N*4),tam:new Float32Array(N),v:new Float32Array(N*3),t:new Float32Array(N),T:new Float32Array(N).fill(1),s:new Float32Array(N),gr:new Float32Array(N),al:new Float32Array(N)};
    g.setAttribute("position",new T.BufferAttribute(o.pos,3));g.setAttribute("col",new T.BufferAttribute(o.col,4));g.setAttribute("tam",new T.BufferAttribute(o.tam,1));o.g=g;
    o.mat=new T.ShaderMaterial({uniforms:{m:{value:texBrillo},alto:{value:600}},transparent:true,depthWrite:false,blending:ad?T.AdditiveBlending:T.NormalBlending,vertexShader:"attribute vec4 col;attribute float tam;uniform float alto;varying vec4 c;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min("+(SUAVE?"70.":"160.")+",tam*alto/-p.z);gl_Position=projectionMatrix*p;}",fragmentShader:"uniform sampler2D m;varying vec4 c;void main(){float a=texture2D(m,gl_PointCoord).a;gl_FragColor=vec4(c.rgb,c.a*a);}"});
    o.m=new T.Points(g,o.mat);o.m.frustumCulled=false;o.m.renderOrder=ad?12:11;return o}
  pon(o,x,y,z,vx,vy,vz,vida,tam,c,gr,al){const i=o.i=(o.i+1)%o.N,j=i*3;o.pos[j]=x;o.pos[j+1]=y;o.pos[j+2]=z;o.v[j]=vx;o.v[j+1]=vy;o.v[j+2]=vz;o.t[i]=o.T[i]=vida;o.s[i]=tam;o.gr[i]=gr;o.al[i]=al;o.col[i*4]=c[0];o.col[i*4+1]=c[1];o.col[i*4+2]=c[2]}
  chispa(x,y,z,vx,vy,vz,vida,tam,c,gr=5){this.pon(this.a,x,y,z,vx,vy,vz,vida,tam,c,gr,1)}
  humo(x,y,z,tam=.6,g=.55){this.pon(this.b,x,y,z,azar(-.4,.4),azar(.8,1.6),azar(-.4,.4),azar(.9,1.7),tam*3,[g*.9,g*.85,g],-.3,.3)}
  estalla(x,y,z,n,f,c,tam=.5,gr=7){for(let i=0;i<n;i++){const a=Math.random()*TAU,u=Math.random()*2-1,r=Math.sqrt(1-u*u),q=f*azar(.35,1);this.chispa(x,y,z,Math.cos(a)*r*q,Math.abs(u)*q*.9+1,Math.sin(a)*r*q,azar(.4,1),azar(.5,1)*tam,Math.random()<.25?[1,1,.85]:c,gr)}}
  cohete(){ // fuegos artificiales sobre las montañas
    const a=Math.random()*TAU,R=azar(75,115),x=Math.cos(a)*R,z=Math.sin(a)*R,y=azar(30,52),c=elige([[1,.35,.25],[1,.82,.25],[.3,.95,.85],[1,.5,.85],[.5,.7,1]]);
    for(let i=0;i<(SUAVE?36:90);i++){const b=Math.random()*TAU,u=Math.random()*2-1,r=Math.sqrt(1-u*u),q=azar(9,13);this.chispa(x,y,z,Math.cos(b)*r*q,u*q,Math.sin(b)*r*q,azar(1,1.9),azar(1.4,2.4),c,3.5)}}
  tick(dt,alto){for(const o of [this.a,this.b]){o.mat.uniforms.alto.value=alto;for(let i=0;i<o.N;i++){if(o.t[i]<=0){o.tam[i]=0;continue}o.t[i]-=dt;const j=i*3,k=Math.max(0,o.t[i]/o.T[i]);o.v[j+1]-=o.gr[i]*dt;const f=1-1.1*dt;o.v[j]*=f;o.v[j+2]*=f;o.pos[j]+=o.v[j]*dt;o.pos[j+1]+=o.v[j+1]*dt;o.pos[j+2]+=o.v[j+2]*dt;if(o.pos[j+1]<.06&&o===this.a){o.pos[j+1]=.06;o.v[j+1]*=-.35}o.tam[i]=o===this.a?o.s[i]*(.35+.65*k):o.s[i]*(1.7-k);o.col[i*4+3]=o.al[i]*(o===this.a?Math.min(1,k*2):k)}
    o.g.attributes.position.needsUpdate=o.g.attributes.col.needsUpdate=o.g.attributes.tam.needsUpdate=true}}
}
