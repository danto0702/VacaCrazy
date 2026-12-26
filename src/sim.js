"use strict";
/* ============================================================
   1. REGLAS (sin 3D): mapas lógicos 2000 × 1600, física, bots y puntaje.
   Corre igual en solitario, en el anfitrión en línea y en pruebas.
   ============================================================ */
const ANCHO=2000, ALTO=1600, TAU=Math.PI*2;
const DUR=120, R_JUG=24, R_PASO=11; // R_JUG: alcance para quemar y torear, y distancia a las fachadas; R_PASO: ancho real del cuerpo al rodear objetos
const lim=(v,a,b)=>v<a?a:v>b?b:v;
const difAng=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const azar=(a,b)=>a+Math.random()*(b-a);
const elige=a=>a[Math.random()*a.length|0];

/* Ajustes de balance: cambia aquí y todo el juego los toma. */
const BAL={
  velVaca:220, velEsp:254, acel:9,
  embestida:{vel:430,dur:.48,cd:6.5}, impulso:{vel:430,dur:.55,cd:4.5},
  cuca:{vel:520,vida:1.8,cd:2.6,r:6,max:26}, toreo:{dur:.8,cd:2.8},
  invul:3.2, aturdido:.55, empujeBunuelo:1.28,
  perdidaBase:25, perdidaPct:.22, perdidaTope:85, premioVaca:45, robo:.5, precision:15,
  ventanaCombo:6, ventanaRacha:4.5, ole:10, chamuscar:.5, compensaV:1.6, compensaE:.15, objetivos:8
};
const PREMIOS=[
  {id:"farol",nombre:"Farol",pts:10,vel:0,peso:36},
  {id:"bunuelo",nombre:"Buñuelo",pts:14,vel:2.1,peso:28},
  {id:"sombrero",nombre:"Sombrero",pts:18,vel:0,peso:22},
  {id:"estrella",nombre:"Estrella de Feria",pts:28,vel:1.2,peso:14}
];

/* Cada objeto: k = tipo, x,y = centro, r = círculo sólido | w,h = rectángulo sólido. Sin r ni w: solo adorno. */
const MAPAS={
  /* Trazado sacado de la vista satelital: el cuadro de fachada a fachada mide 1400×1400
     (≈1,55 unidades por píxel de la foto); norte arriba. */
  parque:{id:"parque",nombre:"Parque Principal",lugar:"Guillermo Quintero Calderón",densidad:1.2,ritmoV:.91,lim:[300,100,1700,1500],
    plaza:{borde:[[490,232],[1605,232],[1605,1410],[505,1410],[452,1396],[414,1362],[396,1318],[393,1270],[393,325]],jardin:[500,330,1500,1290],centro:[1000,815,178],
      sendas:[[1000,310],[470,300],[1530,300],[1540,965],[1540,1310],[975,1310],[770,1045],[470,830]],
      llano:[[500,872],[618,850],[794,1050],[808,1320],[500,1320]]},
    vacas:[[340,440],[1550,1100],[345,1060],[1560,420]],esp:[[800,790],[1200,860],[1050,1040],[950,600]],
    items:[
      {k:"fuente",x:1000,y:838,r:98},
      {k:"arbolon",x:1530,y:1345,r:50},
      {k:"casita",x:1420,y:760,w:96,h:84},
      {k:"papayera",x:645,y:850},
      {k:"letrero",x:1130,y:1330,w:330,h:26},
      ...[[592,275],[443,365],[439,589],[433,712],[925,285],[1215,1395],[1139,284]].map(([x,y])=>({k:"guayacan",x,y,r:24})),
      ...[[864,400],[570,485],[639,624],[773,912],[907,1061],[909,1236],[1277,410],[1194,470],[820,530],[1340,595],[1357,838],[1288,948],[1425,1053],[1129,1157],[1304,1190]].map(([x,y])=>({k:"arbol",x,y,r:11,p:1})),
      ...[[453,834],[446,974],[433,1085],[621,1362],[761,1362],[880,1362],[1399,284],[1528,310],[1560,500],[1553,660],[1553,1190]].map(([x,y],i)=>({k:"arbol",x,y,r:28,m:i%3===1?1:0})),
      {k:"plateada",x:1248,y:752,r:20},{k:"plateada",x:1322,y:706,r:20},{k:"plateada",x:1265,y:835,r:20},
      {k:"bolo",x:562,y:930,r:26},{k:"bolo",x:560,y:1010,r:26},{k:"jardinera",x:655,y:1050,w:74,h:34},
      ...[[640,345],[860,345],[1140,345],[1360,345]].map(([x,y])=>({k:"seto",x,y,an:140,al:22})),{k:"seto",x:870,y:1278,an:120,al:22},{k:"seto",x:1110,y:1278,an:140,al:22},{k:"seto",x:1310,y:1278,an:120,al:22},
      ...[[1488,460],[1488,740],[1488,1110],[512,455],[512,650]].map(([x,y])=>({k:"seto",x,y,an:22,al:140})),
      ...[[815,735],[1185,735],[1172,945],[828,945],[500,262],[1040,262],[1590,262],[1585,585],[1585,900],[1585,1270],[1420,1395],[975,1390],[690,1390],[407,645],[425,900],[425,1190]].map(([x,y])=>({k:"farol",x,y,r:9})),
      {k:"banca",x:750,y:330,w:62,h:22},{k:"banca",x:1250,y:330,w:62,h:22},{k:"banca",x:1503,y:580,w:22,h:84},{k:"banca",x:1503,y:1000,w:22,h:62},{k:"banca",x:500,y:546,w:22,h:62},{k:"banca",x:1208,y:1302,w:62,h:22},{k:"banca",x:770,y:1180,w:22,h:84},
      {k:"carrito",x:1070,y:1430,r:34,t:"EMPANADAS",c:"#e2352b"},{k:"carrito",x:1590,y:750,r:34,t:"GORRAS",c:"#2f5fd0"},{k:"carrito",x:1480,y:236,r:34,t:"FRUTAS",c:"#f6b81a"},{k:"carrito",x:700,y:240,r:34,t:"JUGOS",c:"#16a79a"},
      {k:"puesto",x:1262,y:138,w:110,h:52,t:"COMIDAS",c:"#d6322a"},
      {k:"motos",x:1631,y:388,w:44,h:170},{k:"motos",x:1630,y:1080,w:44,h:200},{k:"motos",x:400,y:475,w:44,h:110},{k:"motos",x:815,y:1410,w:170,h:44},
      {k:"carro",x:367,y:780,w:40,h:92,c:"#f0c419",c2:"#d8531f"},{k:"carro",x:367,y:925,w:40,h:92,c:"#6fbf2e"},{k:"carro",x:1000,y:206,w:92,h:40,c:"#8a1f2a"},{k:"carro",x:538,y:1424,w:92,h:40,c:"#b9c3cc"},
      {k:"buseta",x:331,y:1360,w:62,h:140},{k:"buseta",x:1330,y:1470,w:140,h:58}
    ]},
  calle:{id:"calle",nombre:"Calle Real",lugar:"Noche de feria",densidad:3.8,ritmoV:1.025,lim:[80,470,1920,1130],plaza:null,
    vacas:[[160,640],[1840,960],[160,960],[1840,640]],esp:[[900,700],[1100,700],[900,900],[1100,900]],
    items:[
      {k:"puesto",x:420,y:800,w:130,h:76,t:"BUÑUELOS",c:"#f6b81a"},{k:"puesto",x:1580,y:800,w:130,h:76,t:"TIRO AL BLANCO",c:"#16a79a"},
      {k:"puesto",x:760,y:600,w:130,h:70,t:"MAZORCAS",c:"#e2352b"},{k:"puesto",x:1240,y:1000,w:130,h:70,t:"SOMBREROS",c:"#7a4fd0"},
      {k:"carrito",x:1000,y:800,r:38,t:"FRUTAS",c:"#e2352b"},{k:"carrito",x:560,y:1000,r:36,t:"JUGOS",c:"#16a79a"},{k:"carrito",x:1440,y:600,r:36,t:"GORRAS",c:"#f6b81a"},
      ...[180,520,860,1200,1540,1840].flatMap(x=>[{k:"poste",x,y:495,r:12},{k:"poste",x:x-40,y:1105,r:12}]),
      {k:"motos",x:1700,y:1090,w:200,h:44},{k:"motos",x:295,y:510,w:150,h:44},
      {k:"palma",x:1000,y:530,r:22},{k:"palma",x:1000,y:1070,r:22}
    ]}
};

/* Obstáculos repartidos en casillas de 100: cada consulta mira solo los vecinos (radio hasta 60). */
function cerca(m,x,y){
  if(!m._c){const C=m._c=Array.from({length:ANCHO/100*ALTO/100},()=>[]);for(const i of m.items){const a=i.r||i.w/2,b=i.r||i.h/2;if(!a)continue;
    for(let v=Math.max(0,Math.floor((i.y-b-60)/100));v<=Math.min(ALTO/100-1,Math.floor((i.y+b+60)/100));v++)for(let u=Math.max(0,Math.floor((i.x-a-60)/100));u<=Math.min(ANCHO/100-1,Math.floor((i.x+a+60)/100));u++)C[v*ANCHO/100+u].push(i)}}
  return m._c[lim(Math.floor(y/100),0,ALTO/100-1)*ANCHO/100+lim(Math.floor(x/100),0,ANCHO/100-1)];
}
/* Saca un círculo de los obstáculos. Devuelve la normal del último choque o null. */
function chocar(m,o,r,b=r){
  let n=null;
  for(const i of cerca(m,o.x,o.y)){
    if(i.r){const dx=o.x-i.x,dy=o.y-i.y,R=i.r+r,d2=dx*dx+dy*dy;
      if(d2<R*R){const d=Math.sqrt(d2)||.01;n=[dx/d,dy/d];o.x=i.x+n[0]*R;o.y=i.y+n[1]*R}}
    else if(i.w){const hx=i.w/2,hy=i.h/2,px=lim(o.x,i.x-hx,i.x+hx),py=lim(o.y,i.y-hy,i.y+hy),dx=o.x-px,dy=o.y-py,d2=dx*dx+dy*dy;
      if(d2<r*r){
        if(d2>.001){const d=Math.sqrt(d2);n=[dx/d,dy/d];o.x=px+n[0]*r;o.y=py+n[1]*r}
        else{const a=hx-Math.abs(o.x-i.x),b=hy-Math.abs(o.y-i.y);
          if(a<b){n=[Math.sign(o.x-i.x)||1,0];o.x=i.x+n[0]*(hx+r)}else{n=[0,Math.sign(o.y-i.y)||1];o.y=i.y+n[1]*(hy+r)}}}}
  }
  const L=m.lim;
  if(o.x<L[0]+b){o.x=L[0]+b;n=[1,0]}else if(o.x>L[2]-b){o.x=L[2]-b;n=[-1,0]}
  if(o.y<L[1]+b){o.y=L[1]+b;n=[0,1]}else if(o.y>L[3]-b){o.y=L[3]-b;n=[0,-1]}
  return n;
}
function solido(m,x,y,r,b=r){
  const L=m.lim;if(x<L[0]+b||x>L[2]-b||y<L[1]+b||y>L[3]-b)return true;
  for(const i of cerca(m,x,y)){
    if(i.r){if((x-i.x)**2+(y-i.y)**2<(i.r+r)**2)return true}
    else if(i.w){const dx=x-lim(x,i.x-i.w/2,i.x+i.w/2),dy=y-lim(y,i.y-i.h/2,i.y+i.h/2);if(dx*dx+dy*dy<r*r)return true}
  }
  return false;
}
/* Rutas de los bots: rejilla de 25 unidades con distancia a la meta (se guarda por meta). */
const LADO=25;
function rejilla(m){
  if(m._r)return m._r;const L=m.lim,W=Math.floor((L[2]-L[0])/LADO),H=Math.floor((L[3]-L[1])/LADO),N=W*H,lib=new Uint8Array(N);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++)lib[j*W+i]=solido(m,L[0]+(i+.5)*LADO,L[1]+(j+.5)*LADO,R_PASO+1.5,R_JUG+.5)?0:1;
  const R={W,H,lib,memo:new Map,
    celda(x,y){const i=lim(Math.floor((x-L[0])/LADO),0,W-1),j=lim(Math.floor((y-L[1])/LADO),0,H-1);if(lib[j*W+i])return j*W+i;
      let q=-1,md=1e9;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const u=i+a,v=j+b;if(u<0||v<0||u>=W||v>=H||!lib[v*W+u])continue;const d=Math.hypot(L[0]+(u+.5)*LADO-x,L[1]+(v+.5)*LADO-y);if(d<md){md=d;q=v*W+u}}return q},
    campo(c){let d=R.memo.get(c);if(d)return d;d=new Uint16Array(N).fill(65535);if(c<0)return d;d[c]=0;const q=[c];
      for(let k=0;k<q.length;k++){const o=q[k],i=o%W,e=d[o]+1;for(const n of [i?o-1:-1,i<W-1?o+1:-1,o-W,o+W])if(n>=0&&n<N&&lib[n]&&d[n]>e){d[n]=e;q.push(n)}}
      if(R.memo.size>90)R.memo.delete(R.memo.keys().next().value);R.memo.set(c,d);return d},
    libre(x,y,X,Y,r=R_PASO+1){const d=Math.hypot(X-x,Y-y),n=Math.ceil(d/20);for(let k=1;k<n;k++)if(solido(m,x+(X-x)*k/n,y+(Y-y)*k/n,r,R_JUG-3))return false;return true},
    /* rumbo para ir de un punto a otro rodeando obstáculos */
    hacia(x,y,X,Y){
      if(R.libre(x,y,X,Y))return Math.atan2(Y-y,X-x);
      const d=R.campo(R.celda(X,Y));let c=R.celda(x,y),bx=X,by=Y;if(c<0||d[c]===65535)return Math.atan2(Y-y,X-x);
      for(let k=0;k<14&&d[c];k++){let n=c,i=c%W;for(const a of [i?-1:0,i<W-1?1:0,-W,W]){const o=c+a;if(o>=0&&o<N&&d[o]<d[n])n=o;for(const b of a===W||a===-W?[i?-1:0,i<W-1?1:0]:[]){const e=c+a+b;if(b&&e>=0&&e<N&&lib[c+b]&&lib[o]&&d[e]<d[n])n=e}}
        if(n===c)break;const px=L[0]+(n%W+.5)*LADO,py=L[1]+(Math.floor(n/W)+.5)*LADO;if(k>1&&!R.libre(x,y,px,py))break;c=n;bx=px;by=py}
      return Math.atan2(by-y,bx-x)}};
  const v=R.campo(R.celda(...m.esp[0]));R.llega=(x,y)=>v[R.celda(x,y)]<65535;R.memo.clear();return m._r=R;
}
/* Movimiento de un jugador: lo usan el anfitrión y la predicción del cliente. */
function mover(m,p,dt){
  let mx=p.mx||0,my=p.my||0,l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l;l=1}
  const vaca=p.rol==="v";
  if(p.dash>0){
    const v=(vaca?BAL.embestida:BAL.impulso).vel;
    if(l>.2)p.dir+=lim(difAng(p.dir,Math.atan2(my,mx)),-3.2*dt,3.2*dt);
    p.vx=Math.cos(p.dir)*v;p.vy=Math.sin(p.dir)*v;
  }else{
    let v=vaca?BAL.velVaca*(m.ritmoV||1):BAL.velEsp;
    if(p.boost>0)v*=BAL.empujeBunuelo;
    if(p.atur>0)v*=.45;
    const k=1-Math.exp(-BAL.acel*dt);
    p.vx+=(mx*v-p.vx)*k;p.vy+=(my*v-p.vy)*k;
    if(l>.12)p.dir+=difAng(p.dir,Math.atan2(my,mx))*(1-Math.exp(-14*dt));
  }
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  chocar(m,p,R_PASO,R_JUG);
}

class Sim{
  constructor(mapa){
    this.m=MAPAS[mapa]||MAPAS.parque;this.j=[];this.g=[];this.c=[];this.evs=[];this.nEv=0;this.nId=1;
    this.t=DUR;this.previa=3.6;this.fase="previa";this.lider=null;
    this.perro={x:this.m.lim[0]+640,y:this.m.lim[3]-40,dir:0,vx:0,vy:0,ladra:1};
    this.mult={v:1,e:1};this.hh=0;
  }
  agrega({id,nombre,rol,bot=false,nivel=.6,c=0}){
    const n=this.j.filter(p=>p.rol===rol).length,s=(rol==="v"?this.m.vacas:this.m.esp)[n%4];
    const p={id,nombre,rol,bot,nivel,c,x:s[0],y:s[1],vx:0,vy:0,dir:Math.atan2(800-s[1],1000-s[0]),mx:0,my:0,
      pts:0,combo:0,comboT:0,racha:0,rachaT:0,cd1:0,cd2:0,dash:0,toreo:0,boost:0,invul:0,atur:0,asist:0,
      quemas:0,quemado:0,premios:0,oles:0,cham:0,_v:new Set(),_b:{t:Math.random()*.2,ang:0,atasc:0,ox:0,oy:0}};
    this.j.push(p);this.pesos();return p;
  }
  quita(id){this.j=this.j.filter(p=>p.id!==id);this.pesos()}
  /* Bando con menos gente gana más por acción: 1 vs 4 ≈ ×2,4 */
  pesos(){
    const v=this.j.filter(p=>p.rol==="v").length,e=this.j.length-v;
    this.mult=v&&e?{v:v<e?(e/v)**BAL.compensaV:1,e:e<v?(v/e)**BAL.compensaE:1}:{v:1,e:1};
    this.respiro=BAL.invul+(v>3&&e>1?.9:v<2?-.5:0); // respiro tras una quemada: más contra cuatro vacas, menos contra una sola
    // entre más vacas (o más angosta la calle), más recarga cada una: evita que 4 vacas saturen el mapa
    this.ritmo=this.m.densidad*(Math.max(1,v)/3)**1.4;
  }
  total(r){let s=0;for(const p of this.j)if(p.rol===r)s+=p.pts;return s}
  ev(tipo,o){this.evs.push({n:++this.nEv,h:this.hh,tipo,...o});if(this.evs.length>40)this.evs.shift()}
  premio(){
    let s=Math.random()*100,k=0;while(k<3&&(s-=PREMIOS[k].peso)>0)k++;
    const L=this.m.lim;let mejor=null,md=-1;
    for(let i=0;i<14;i++){
      const x=azar(L[0]+50,L[2]-50),y=azar(L[1]+50,L[3]-50);
      if(solido(this.m,x,y,34)||!rejilla(this.m).llega(x,y))continue;
      let d=1e9;for(const o of this.g)d=Math.min(d,Math.hypot(o.x-x,o.y-y));
      for(const p of this.j)d=Math.min(d,Math.hypot(p.x-x,p.y-y)*1.4);
      if(d>md){md=d;mejor=[x,y]}
      if(d>300)break;
    }
    if(mejor)this.g.push({id:this.nId++,k,x:Math.round(mejor[0]),y:Math.round(mejor[1])});
  }
  /* --- acciones --- */
  primaria(p){
    if(p.cd1>0||this.fase!=="juego")return;
    if(p.rol==="v"){
      if(this.c.length>=BAL.cuca.max||p.dash>0)return;
      p.cd1=BAL.cuca.cd*this.ritmo;let a=p.dir;
      if(p.asist){ // ayuda de puntería: gira un poco hacia el blanco más centrado
        const cono=p.asist>1?.55:.26;let m=cono;
        for(const e of this.j)if(e.rol==="e"&&e.invul<=0){const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<560){
          const t=d/BAL.cuca.vel*.8,f=difAng(p.dir,Math.atan2(e.y+e.vy*t-p.y,e.x+e.vx*t-p.x));if(Math.abs(f)<m){m=Math.abs(f);a=p.dir+f*.85}}}
      }
      a+=azar(-.04,.04);
      const c={id:this.nId++,de:p.id,x:p.x+Math.cos(a)*34,y:p.y+Math.sin(a)*34,a,vel:BAL.cuca.vel,t:BAL.cuca.vida,f:azar(0,TAU),w:azar(9,15)};
      if(chocar(this.m,c,6))c.a+=Math.PI;
      this.c.push(c);this.ev("tiro",{id:p.id,x:p.x,y:p.y});
    }else{
      if(p.atur>0)return;
      p.cd1=BAL.toreo.cd;p.toreo=BAL.toreo.dur;p._v.clear();this.ev("toreo",{id:p.id,x:p.x,y:p.y});
    }
  }
  secundaria(p){
    if(p.cd2>0||this.fase!=="juego"||p.atur>0)return;
    const b=p.rol==="v"?BAL.embestida:BAL.impulso;
    if(Math.hypot(p.mx,p.my)>.2)p.dir=Math.atan2(p.my,p.mx);
    p.cd2=b.cd*(p.rol==="v"?this.ritmo:1);p.dash=b.dur;p._v.clear();this.ev("dash",{id:p.id,x:p.x,y:p.y});
  }
  suma(p,pts){pts=Math.round(pts*this.mult[p.rol]);p.pts+=pts;return pts}
  quema(v,e,cuca){
    const perd=Math.min(e.pts,Math.min(BAL.perdidaTope,Math.round(BAL.perdidaBase+BAL.perdidaPct*e.pts)));
    e.pts-=perd;e.combo=0;e.comboT=0;e.invul=this.respiro;e.atur=BAL.aturdido;e.boost=0;e.dash=0;e.quemado++;
    v.racha=v.rachaT>0?Math.min(3,v.racha+1):1;v.rachaT=BAL.ventanaRacha;v.quemas++;
    const g=this.suma(v,(BAL.premioVaca+BAL.robo*perd+(cuca?BAL.precision:0))*v.racha);
    this.ev("quema",{id:v.id,a:e.id,x:e.x,y:e.y,g,p:perd,r:v.racha,c:cuca?1:0});
  }
  chamusca(v,i){
    const o=this.g[i];this.g.splice(i,1);v.cham++;
    const g=this.suma(v,Math.max(4,PREMIOS[o.k].pts*BAL.chamuscar));
    this.ev("cham",{id:v.id,x:o.x,y:o.y,g,k:o.k});
  }
  ole(e,quien){if(e._v.has(quien))return;e._v.add(quien);e.oles++;const g=this.suma(e,BAL.ole);this.ev("ole",{id:e.id,x:e.x,y:e.y,g})}

  paso(dt){
    this.hh+=dt;
    if(this.fase==="previa"){this.previa-=dt;if(this.g.length<BAL.objetivos)this.premio();
      for(const p of this.j){if(!p.bot)mover(this.m,p,0)}
      if(this.previa<=0){this.fase="juego";this.ev("ya",{})}return}
    if(this.fase!=="juego")return;
    this.t-=dt;
    if(this.t<=0){this.t=0;this.fase="fin";this.ev("fin",{});return}
    while(this.g.length<BAL.objetivos){const n=this.g.length;this.premio();if(this.g.length===n)break}
    for(const p of this.j){
      for(const k of ["cd1","cd2","dash","toreo","boost","invul","atur"])if(p[k]>0)p[k]=Math.max(0,p[k]-dt);
      if(p.comboT>0&&(p.comboT-=dt)<=0)p.combo=0;
      if(p.rachaT>0&&(p.rachaT-=dt)<=0)p.racha=0;
      if(p.bot)this.piensa(p,dt);
      mover(this.m,p,dt);
    }
    // que los jugadores del mismo bando no se encimen
    for(let i=0;i<this.j.length;i++)for(let k=i+1;k<this.j.length;k++){const a=this.j[i],b=this.j[k];if(a.rol!==b.rol)continue;
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01;if(d<44){const f=(44-d)/2/d;a.x-=dx*f;a.y-=dy*f;b.x+=dx*f;b.y+=dy*f}}
    const vs=this.j.filter(p=>p.rol==="v"),es=this.j.filter(p=>p.rol==="e");
    for(const e of es)for(const v of vs){
      const d=Math.hypot(e.x-v.x,e.y-v.y);
      if(e.toreo>0){if(d<96)this.ole(e,"v"+v.id)}
      else if(d<(v.dash>0?48:26)&&e.invul<=0)this.quema(v,e,false);
    }
    for(let i=this.g.length-1;i>=0;i--){
      const o=this.g[i];let ido=false;
      for(const v of vs)if(v.dash>0&&Math.hypot(v.x-o.x,v.y-o.y)<56){this.chamusca(v,i);ido=true;break}
      if(ido)continue;
      for(const e of es)if(e.atur<=0&&Math.hypot(e.x-o.x,e.y-o.y)<46){
        const P=PREMIOS[o.k];e.combo++;e.comboT=BAL.ventanaCombo;e.premios++;
        const x=e.combo>=6?3:e.combo>=3?2:1,g=this.suma(e,P.pts*x);
        if(P.vel)e.boost=Math.max(e.boost,P.vel);
        this.g.splice(i,1);this.ev("premio",{id:e.id,x:o.x,y:o.y,g,k:o.k,r:x});break}
    }
    for(let i=this.c.length-1;i>=0;i--){
      const c=this.c[i];c.t-=dt;let fuera=c.t<=0;
      const edad=BAL.cuca.vida-c.t;
      if(edad>.3)c.a+=Math.sin(c.f+edad*c.w)*5.2*dt+azar(-1,1)*2.2*dt; // errático tras el primer tramo
      c.vel=Math.max(250,c.vel-150*dt);
      c.x+=Math.cos(c.a)*c.vel*dt;c.y+=Math.sin(c.a)*c.vel*dt;
      const n=chocar(this.m,c,6);
      if(n){const vx=Math.cos(c.a),vy=Math.sin(c.a),k=vx*n[0]+vy*n[1];if(k<0){c.a=Math.atan2(vy-2*k*n[1],vx-2*k*n[0])+azar(-.25,.25);this.ev("rebote",{x:c.x,y:c.y})}}
      const v=this.j.find(p=>p.id===c.de);
      if(!v||v.rol!=="v")fuera=true;
      else if(!fuera){
        for(const e of es){const d=Math.hypot(e.x-c.x,e.y-c.y);
          if(e.toreo>0){if(d<80)this.ole(e,"c"+c.id)}
          else if(d<R_JUG+BAL.cuca.r&&e.invul<=0){this.quema(v,e,true);fuera=true;break}}
        if(!fuera)for(let k=this.g.length-1;k>=0;k--)if(Math.hypot(this.g[k].x-c.x,this.g[k].y-c.y)<38){this.chamusca(v,k);fuera=true;break}
      }
      if(fuera){this.c.splice(i,1);this.ev("pum",{x:c.x,y:c.y})}
    }
    let l=null;for(const e of es)if(e.pts>0&&(!l||e.pts>l.pts||(e.pts===l.pts&&e.id===this.lider)))l=e;
    this.lider=l?l.id:null;
    this.corre(dt,vs);
  }
  corre(dt,vs){ // el perrito persigue a la vaca más cercana y ladra
    const d=this.perro;let t=null,m=1e9;for(const v of vs){const q=Math.hypot(v.x-d.x,v.y-d.y);if(q<m){m=q;t=v}}
    if(t){const a=this.rumbo(d,rejilla(this.m).hacia(d.x,d.y,t.x,t.y),18),v=m>95?258:m>60?120:0;
      d.vx+=(Math.cos(a)*v-d.vx)*Math.min(1,dt*6);d.vy+=(Math.sin(a)*v-d.vy)*Math.min(1,dt*6);
      d.dir+=difAng(d.dir,v?a:Math.atan2(t.y-d.y,t.x-d.x))*Math.min(1,dt*9)}
    d.x+=d.vx*dt;d.y+=d.vy*dt;chocar(this.m,d,16);
    if((d.ladra-=dt)<=0){d.ladra=azar(1.1,3);if(m<260)this.ev("guau",{x:d.x,y:d.y})}
  }
  /* Dirección libre más parecida a la deseada (mira tres distancias en 16 rumbos). */
  rumbo(p,a,r=R_PASO+4,peligro){
    let mejor=a,mp=-1e9;
    for(let i=0;i<16;i++){
      const o=a+(i%2?1:-1)*Math.ceil(i/2)*TAU/16,cx=Math.cos(o),cy=Math.sin(o);
      let s=Math.cos(o-a)*1.0;
      if(solido(this.m,p.x+cx*42,p.y+cy*42,r,R_JUG-1))s-=3;
      else if(solido(this.m,p.x+cx*95,p.y+cy*95,r,R_JUG-1))s-=.9;
      else if(solido(this.m,p.x+cx*165,p.y+cy*165,r,R_JUG-1))s-=.25;
      if(peligro)s-=peligro(p.x+cx*110,p.y+cy*110);
      if(s>mp){mp=s;mejor=o}
    }
    return mejor;
  }
  ve(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/45);for(let i=1;i<n;i++)if(solido(this.m,a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,8))return false;return true}
  piensa(p,dt){
    const b=p._b;b.t-=dt;b.atasc-=dt;if(b.t>0)return;
    const tic=.17-.08*p.nivel;b.t=tic;
    const quieto=Math.hypot(p.x-b.ox,p.y-b.oy)<6&&Math.hypot(p.mx,p.my)>.3;b.ox=p.x;b.oy=p.y;
    b.q=quieto?(b.q||0)+1:0;
    if(b.q>3){b.atasc=.6;b.ang=azar(0,TAU);b.q=0}
    if(b.atasc>0){p.mx=Math.cos(b.ang);p.my=Math.sin(b.ang);return}
    const des=azar(-.25,.25)*(1-p.nivel);
    if(p.rol==="v"){
      let t=null,m=1e9;
      for(const e of this.j)if(e.rol==="e"){let d=Math.hypot(e.x-p.x,e.y-p.y);if(e.invul>0)d+=420;if(e.id===this.lider)d-=130;
        for(const o of this.j)if(o!==p&&o.rol==="v"&&o._b.meta===e.id)d+=170; // se reparten las presas
        if(e.id===b.meta)d-=70;if(d<m){m=d;t=e}}
      if(!t){p.mx=p.my=0;return}
      b.meta=t.id;
      const d=Math.hypot(t.x-p.x,t.y-p.y),ad=Math.min(.7,d/420),tx=t.x+t.vx*ad,ty=t.y+t.vy*ad;
      const a=this.rumbo(p,rejilla(this.m).hacia(p.x,p.y,tx,ty)+des,R_PASO+3);
      p.mx=Math.cos(a);p.my=Math.sin(a);p.asist=0;
      const f=d/BAL.cuca.vel*.9,ap=Math.atan2(t.y+t.vy*f-p.y,t.x+t.vx*f-p.x);
      if(p.cd1<=0&&d<440&&t.invul<=.2&&Math.abs(difAng(p.dir,ap))<.5&&this.ve(p,t)&&Math.random()<.1+.3*p.nivel){
        const g=p.dir;p.dir=ap+azar(-1,1)*(.5-.3*p.nivel);this.primaria(p);p.dir=g}
      else if(p.cd2<=0&&d<215&&d>60&&t.invul<=0&&Math.abs(difAng(p.dir,Math.atan2(ty-p.y,tx-p.x)))<.4&&Math.random()<.08+.3*p.nivel)this.secundaria(p);
    }else{
      const vs=this.j.filter(v=>v.rol==="v");let cerca=1e9;
      for(const v of vs)cerca=Math.min(cerca,Math.hypot(v.x-p.x,v.y-p.y));
      const miedo=(x,y)=>{let s=0;for(const v of vs){const d=Math.hypot(v.x+v.vx*.25-x,v.y+v.vy*.25-y);if(d<300)s+=(300-d)/105}
        for(const c of this.c){const d=Math.hypot(c.x+Math.cos(c.a)*70-x,c.y+Math.sin(c.a)*70-y);if(d<110)s+=(110-d)/80*p.nivel}return p.invul>.6?s*.25:s};
      let g=null,m=-1e9;const R=rejilla(this.m),dc=R.campo(R.celda(p.x,p.y));
      for(const o of this.g){const c=dc[R.celda(o.x,o.y)],d=Math.max(Math.hypot(o.x-p.x,o.y-p.y),c*LADO*.8),h=cerca<420?R.hacia(p.x,p.y,o.x,o.y):0;let s=(PREMIOS[o.k].pts+14)/(d+130)*100-miedo(o.x,o.y)*9-(cerca<420?miedo(p.x+Math.cos(h)*130,p.y+Math.sin(h)*130)*7:0);
        if(o.id===b.meta)s*=1.25;for(const q of this.j)if(q!==p&&q._b.meta===o.id&&q.rol==="e")s*=.6;if(s>m){m=s;g=o}}
      let a=b.ang;if(g){b.meta=g.id;a=rejilla(this.m).hacia(p.x,p.y,g.x,g.y)}
      a=this.rumbo(p,a+des,R_PASO+3,miedo);b.ang=a;p.mx=Math.cos(a);p.my=Math.sin(a);
      if(p.cd1<=0&&p.invul<=0){
        let ya=vs.some(v=>Math.hypot(v.x-p.x,v.y-p.y)<(v.dash>0?135:78));
        for(const c of this.c){const dx=p.x-c.x,dy=p.y-c.y,d=Math.hypot(dx,dy);if(d<130&&(Math.cos(c.a)*dx+Math.sin(c.a)*dy)/d>.75)ya=true}
        if(ya&&Math.random()<.15+.5*p.nivel)this.primaria(p);
      }
      if(p.cd2<=0&&((cerca<170&&p.invul<=0)||(g&&PREMIOS[g.k].pts>20&&Math.hypot(g.x-p.x,g.y-p.y)<320&&Math.random()<.1)))this.secundaria(p);
    }
  }
}
