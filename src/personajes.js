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

/* ---------- anatomía a escala humana (1,75 de alto; el juego la amplía ×1,32) ---------- */
const ALTURA=1.32,SEG=SUAVE?9:16;
const poli=(l,m,c,ss,seg,x=0,y=0,z=0,ry=0,e=1)=>{if(seg<=6&&ss.length>3)ss=ss.filter((_,i)=>i===0||i===ss.length-1||(ss.length>6?i%3!==0:i%2===1));l.usa(m).tubo(c,ss,seg,x,y,z,ry,e);l.usa(null)};
function muslo(l,c,seg=SEG){poli(l,"tela",c,[[0,.05,0,.075,.08],[0,-.02,0,.092,.1],[0,-.16,.005,.084,.09],[0,-.32,.004,.064,.07],[0,-.45,0,.056,.062]],seg)}
function pantorrilla(l,c,z="#2a1c14",seg=SEG){poli(l,"tela",c,[[0,.03,0,.055,.06],[0,-.10,-.012,.058,.066],[0,-.28,-.006,.05,.054],[0,-.39,0,.054,.06]],seg);poli(l,"cuero",z,[[0,-.36,-.045,.03,.04],[0,-.425,-.03,.043,.036],[0,-.425,.05,.047,.036],[0,-.437,.13,.044,.025],[0,-.445,.175,.022,.013]],seg)}
function pierna(l,c,seg,ry,e){poli(l,"tela",c,[[0,.05,0,.075,.08],[0,-.02,0,.092,.1],[0,-.18,.005,.082,.09],[0,-.45,.004,.057,.063],[0,-.58,-.01,.057,.064],[0,-.84,0,.054,.058]],seg,0,0,0,ry,e);poli(l,"cuero","#1a1412",[[0,-.82,-.045,.035,.04],[0,-.885,.0,.045,.036],[0,-.895,.12,.044,.025],[0,-.905,.175,.02,.012]],seg,0,0,0,ry,e)}
function mano(l,piel,p,d,seg,x=0,y=0,z=0,ry=0,e=1){const q=k=>p.map((v,i)=>v+d[i]*k);poli(l,"piel",piel,[[...q(-.02),.022,.026],[...q(.04),.021,.04],[...q(.10),.017,.038],[...q(.165),.01,.024]],Math.max(4,seg-2),x,y,z,ry,e)}
/* torso, cuello y cabeza; y=0 es la cadera */
function busto(l,{piel,ropa,pelo,seg=SEG,det=1,faja,x=0,y=0,z=0,ry=0,e=1}){
  const P=(m,c,ss,n=seg)=>poli(l,m,c,ss,n,x,y,z,ry,e);
  P("tela",ropa,[[0,-.10,0,.13,.105],[0,-.02,0,.165,.125],[0,.10,0,.152,.115],[0,.26,.008,.17,.122],[0,.38,.004,.188,.118],[0,.465,-.006,.17,.095],[0,.515,-.01,.10,.075],[0,.54,-.01,.062,.06]]);
  if(faja)P("tela",faja,[[0,.0,0,.10,.10],[0,.005,0,.176,.134],[0,.07,0,.168,.128],[0,.075,0,.1,.1]]);else P("cuero","#2a1a10",[[0,-.01,0,.10,.10],[0,-.005,0,.171,.130],[0,.035,0,.168,.127],[0,.04,0,.1,.1]]);
  P("piel",piel,[[0,.47,-.01,.058,.058],[0,.56,.0,.052,.054],[0,.66,.012,.05,.056]]);
  P("piel",piel,[[0,.622,.05,.018,.016],[0,.636,.042,.045,.045],[0,.668,.026,.063,.068],[0,.705,.014,.071,.082],[0,.752,.006,.075,.088],[0,.80,.002,.076,.09],[0,.845,-.004,.066,.078],[0,.875,-.008,.035,.04]]);
  P("pelo",pelo,[[0,.665,-.058,.045,.03],[0,.71,-.042,.074,.055],[0,.765,-.03,.082,.070],[0,.825,-.014,.083,.088],[0,.872,-.01,.058,.062],[0,.892,-.01,.012,.012]]);
  if(!det)return;
  P("piel",piel,[[0,.772,.088,.007,.006],[0,.742,.104,.010,.011],[0,.722,.108,.016,.012],[0,.714,.094,.010,.008]],6);
  const G=(m,c,X,Y,Z,w,h,d)=>{const q=Math.cos(ry),k=Math.sin(ry);l.usa(m).geo(geoms.esf,c,x+(X*q+Z*k)*e,y+Y*e,z+(-X*k+Z*q)*e,w*e,h*e,d*e,0,ry)};
  for(const a of [-1,1]){G("cal","#e6ded4",a*.031,.764,.078,.030,.017,.022);G("ojo","#1c0f08",a*.031,.764,.087,.013,.014,.010);G("piel",piel,a*.031,.776,.080,.040,.012,.022);G("pelo",pelo,a*.032,.788,.086,.042,.008,.012);G("piel",piel,a*.079,.752,-.004,.018,.052,.034)}
  G("piel","#7d3f35",0,.690,.087,.046,.012,.014);l.usa(null)}
function sombrero(l,y,c="#dccb98",b="#1c1a22",x=0,z=0,ry=0,e=1){const g=una("lSomb",()=>{const p=[[.001,.108],[.04,.112],[.07,.104],[.084,.075],[.092,.035],[.097,0],[.125,-.006],[.175,.002],[.212,.026],[.214,.020],[.176,-.008],[.125,-.016],[.092,-.012]].map(q=>new T.Vector2(...q));const g=new T.LatheGeometry(p,SUAVE?14:28);return g.toNonIndexed()});
  l.usa("paja").geo(e<2&&e!==1&&SUAVE?una('lSombS',()=>new T.LatheGeometry([[.001,.108],[.07,.104],[.095,0],[.212,.02]].map(q=>new T.Vector2(...q)),9).toNonIndexed()):g,c,x,y,z,e,e,e*1.12,0,ry);l.usa("cuero").geo(una("lCinta",()=>new T.CylinderGeometry(.0945,.0985,.026,SUAVE?9:20,1,true).toNonIndexed()),b,x,y+.016*e,z,e,e,e*1.12,0,ry);l.usa(null)}
/* persona completa y quieta, para el público y los músicos */
function persona(l,o){
  const {x,z,ry,e,piel,ropa,seg,brazos}=o,Y=.93*e,c=Math.cos(ry),k=Math.sin(ry),det=seg>6?1:0;
  if(!o.sinPiernas)for(const a of [-1,1])pierna2(l,o.pant,seg,x+a*.1*c*e,Y,z-a*.1*k*e,ry,e);
  busto(l,{piel,ropa,pelo:o.pelo,seg,det,faja:o.faja,x,y:Y,z,ry,e});if(o.sombrero)sombrero(l,Y+.815*e,o.sombrero,"#1c1a22",x,z,ry,e);
  const B={abajo:a=>[[a*.27,.20,.0],[a*.25,-.04,.10]],arriba:a=>[[a*.30,.62,.02],[a*.25,.90,.06]],celular:a=>a>0?[[.25,.22,.12],[.10,.36,.34]]:[[-.27,.2,0],[-.25,-.04,.1]],bombo:a=>[[a*.30,.26,.08],[a*.26,.18,.34]],boca:a=>[[a*.27,.30,.16],[a*.045,.52+a*.05,.44]],platillos:a=>[[a*.29,.28,.12],[a*.17,.38,.42]],tuba:a=>[[a*.28,.26,.1],[a*.14,.30,.32]]}[brazos];
  for(const a of [-1,1]){const [q,p]=B(a),h=[a*.188,.44,-.005],m=v=>v,d=[p[0]-q[0],p[1]-q[1],p[2]-q[2]],L=Math.hypot(...d);poli(l,"tela",ropa,[[h[0]-a*.03,h[1]+.02,h[2],.04],[...h,.056],[(h[0]+q[0])/2,(h[1]+q[1])/2,(h[2]+q[2])/2,.05],[...q,.047]],Math.max(4,seg-2),x,Y,z,ry,e);
    poli(l,"piel",piel,[[...q,.040],[q[0]+d[0]*.4,q[1]+d[1]*.4,q[2]+d[2]*.4,.037],[...p,.026]],Math.max(4,seg-2),x,Y,z,ry,e);if(det||!SUAVE)mano(l,piel,p,d.map(v=>v/L),seg,x,Y,z,ry,e)}
}
function pierna2(l,c,seg,x,y,z,ry,e){poli(l,"tela",c,[[0,.05,0,.075,.08],[0,-.18,.005,.082,.09],[0,-.45,.004,.057,.063],[0,-.84,0,.052,.056]],seg,x,y,z,ry,e);poli(l,"cuero","#1a1412",[[0,-.85,-.05,.035,.04],[0,-.885,.02,.045,.036],[0,-.905,.17,.02,.012]],Math.max(4,seg-1),x,y,z,ry,e)}

function manta(col){
  const t=lienzo(512,512,(g)=>{g.fillStyle="#fbf7ee";g.fillRect(0,0,512,512);g.fillStyle=col;
    for(const [x,y,r] of [[70,90,46],[180,60,30],[60,250,36],[110,400,52],[230,470,30],[420,80,50],[330,40,26],[460,240,40],[400,380,54],[310,480,28],[160,190,24],[360,200,26]]){g.beginPath();for(let a=0;a<TAU;a+=.3){const R=r*(1+.24*Math.sin(a*3+x)+.12*Math.sin(a*5+y));g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}g.fill()}
    // gualdrapa turquesa con flores
    g.fillStyle="#f6b81a";g.fillRect(138,120,236,264);g.fillStyle="#139a94";g.fillRect(148,130,216,244);g.fillStyle="#0e7f7b";g.fillRect(160,142,192,220);
    for(const [x,y,c,r] of [[256,252,"#e2352b",42],[195,185,"#ffd447",24],[317,185,"#ff8bd0",24],[195,320,"#ff8bd0",24],[317,320,"#ffd447",24]]){g.fillStyle="#5fc25a";g.beginPath();g.ellipse(x+r,y+r*.6,r*.7,r*.3,.6,0,TAU);g.ellipse(x-r,y+r*.6,r*.7,r*.3,-.6,0,TAU);g.fill();g.fillStyle=c;for(let i=0;i<6;i++){const a=i/6*TAU;g.beginPath();g.arc(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.42,0,TAU);g.fill()}g.fillStyle="#fff6d8";g.beginPath();g.arc(x,y,r*.32,0,TAU);g.fill()}
    g.fillStyle="#d6322a";g.fillRect(0,0,30,512);g.fillRect(482,0,30,512);g.fillRect(0,0,512,14);g.fillRect(0,498,512,14);g.fillStyle="#f6b81a";g.fillRect(30,14,14,484);g.fillRect(468,14,14,484);g.fillRect(30,14,452,8);g.fillRect(30,490,452,8)});
  const g=new T.PlaneGeometry(1,1,24,8),P=g.attributes.position;
  for(let i=0;i<P.count;i++){const u=P.getX(i)*2,v=P.getY(i);let x,y;const s=Math.abs(u);if(s<.68){const a=u/.68*Math.PI/2;x=Math.sin(a)*.86;y=Math.cos(a)*.62}else{x=Math.sign(u)*(.86+(s-.68)*.35);y=-(s-.68)/.32*.72+Math.sin(v*24)*.03}const e=1-.1*Math.pow(Math.abs(v*2),3);P.setXYZ(i,x*e,y*(s<.68?e:1),v*2.75)}
  g.computeVertexNormals();return new T.Mesh(g,mate({map:t,side:T.DoubleSide},"tela",{rim:{value:.5}}));
}
function modeloVaca(c){return una("v"+c,()=>{
  const o={},piel=PIEL[c%4],mancha=COLOR_VACA[c%4],cuero=(x,y,z)=>{const n=Math.sin(x*5.1+c*2)+Math.sin(z*4.3+y*3.7+c)+Math.sin(y*6.1-x*3.3);return z>2.6?"#b98a80":Math.abs(x)<.09&&z>1.9?"#e9e2d4":n>.25?mancha:"#e4dccc"};
  let l=new Lote;muslo(l,"#6a5238");o.muslo=mallaDe(l);l=new Lote;pantorrilla(l,"#6a5238");o.canilla=mallaDe(l);
  l=new Lote;busto(l,{piel,ropa:"#ddd6c6",pelo:"#17110d",faja:["#c9a227","#24407f","#9c1c26"][c%3]});sombrero(l,.815,"#dccb98");
  for(const a of [-1,1]){poli(l,"tela","#ddd6c6",[[a*.15,.45,0,.045],[a*.19,.46,0,.06],[a*.29,.58,.02,.054],[a*.36,.66,.03,.05]],SEG);poli(l,"piel",piel,[[a*.36,.66,.03,.042],[a*.41,.80,.03,.04],[a*.50,.965,.03,.03]],SEG);mano(l,piel,[a*.50,.965,.03],[a*.15,.95,.1],SEG);poli(l,"piel",piel,[[a*.52,1.05,-.045,.014],[a*.535,1.09,0,.018],[a*.52,1.06,.06,.012]],6)}
  o.torso=mallaDe(l);
  l=new Lote;const w="#8a6038"; // armazón de palo, cabeza tallada, cachos y cola
  l.usa("madera");for(const a of [-1,1])l.palo(w,[a*.74,-.32,-1.5],[a*.74,-.32,1.5],.1);for(const z of [-1.35,0,1.35])l.palo(w,[-.82,-.32,z],[.82,-.32,z],.08);l.palo(w,[0,.45,-1.4],[0,.45,1.5],.09);l.usa(null);
  poli(l,"pelo",cuero,[[0,.10,1.1,.42,.40],[0,.22,1.35,.36,.40],[0,.42,1.62,.28,.36],[0,.56,1.82,.24,.30]],SEG+4);
  poli(l,"pelo",cuero,[[0,.74,1.62,.10,.12],[0,.72,1.72,.25,.24],[0,.66,1.90,.32,.33],[0,.55,2.10,.30,.33],[0,.40,2.32,.235,.27],[0,.27,2.52,.20,.215],[0,.19,2.66,.215,.19],[0,.14,2.78,.19,.16],[0,.11,2.86,.10,.08]],SEG+6);
  poli(l,"pelo",()=>"#d8cfbe",[[0,.36,2.02,.12,.08],[0,.20,2.30,.13,.09],[0,.04,2.60,.14,.07],[0,.02,2.74,.09,.05]],SEG);
  for(const a of [-1,1]){l.usa("ojo").esf("#120a06",a*.285,.66,2.12,.12,.13,.15);l.usa("pelo").esf(mancha,a*.27,.735,2.10,.17,.08,.22,.2,0,a*-.3);l.usa("piel").esf("#1b0f0c",a*.10,.20,2.835,.07,.05,.05,.3);
    poli(l,"pelo",()=>a>0?mancha:"#cfc4b0",[[a*.22,.74,1.74,.05,.05],[a*.40,.74,1.72,.12,.05],[a*.60,.68,1.70,.13,.035],[a*.78,.58,1.68,.06,.02],[a*.86,.54,1.67,.01,.01]],10)}
  l.usa(null);o.tips=[];
  for(const a of [-1,1]){const cv=new T.CatmullRomCurve3([new T.Vector3(a*.17,.86,1.74),new T.Vector3(a*.48,.98,1.74),new T.Vector3(a*.74,1.22,1.82),new T.Vector3(a*.74,1.62,1.95)]),ss=[];for(let i=0;i<=8;i++){const p=cv.getPoint(i/8);ss.push([p.x,p.y,p.z,.115-.0098*i])}
    l.usa("hueso").geo(tubo(ss,SEG),(x,y)=>y>1.42?"#3a2c22":y>1.15?"#a8946c":"#d9cba6",0,0,0);["#c9a227","#24407f","#9c1c26"].forEach((k,i)=>{const p=cv.getPoint(.10+i*.075);l.usa("tela").geo(new T.TorusGeometry(.108-i*.006,.026,6,16),k,p.x,p.y,p.z,1,1,1,0,Math.PI/2,a*.35)});
    l.usa("tela");l.palo("#2a1d14",[a*.74,1.50,1.92],[a*.735,1.80,1.99],.17);l.usa(null);o.tips.push(new T.Vector3(a*.735,1.84,2.0))}
  poli(l,"pelo",()=>"#d8cfbe",[[0,.3,-1.4,.05],[0,.1,-1.68,.035],[0,-.2,-1.78,.03]],7);poli(l,"pelo",()=>mancha,[[0,-.18,-1.78,.03],[0,-.36,-1.80,.085],[0,-.6,-1.80,.05],[0,-.72,-1.80,.01]],8);
  o.vaca=mallaDe(l);o.manta=manta(mancha);o.manta.castShadow=true;
  const cg=new T.PlaneGeometry(.11,.95,1,8);cg.translate(0,-.47,0);o.cinta=["#c9a227","#24407f","#9c1c26"].map(k=>new T.Mesh(cg,mate({map:una("tx"+k,()=>lienzo(8,8,g=>{g.fillStyle=k;g.fillRect(0,0,8,8)})),side:T.DoubleSide},"lona")));
  return o})}
function modeloEsp(c){return una("e"+c,()=>{
  const o={},piel=PIEL[(c+1)%4],col=COLOR_ESP[c%4];
  let l=new Lote;muslo(l,"#34425f");o.muslo=mallaDe(l);l=new Lote;pantorrilla(l,"#34425f","#5a3a22");o.canilla=mallaDe(l);
  l=new Lote;busto(l,{piel,ropa:col,pelo:c%2?"#17110d":"#2e1c12"});sombrero(l,.815,c%2?"#dccb98":"#8a6236",c%2?"#1c1a22":"#4a1c10");
  l.usa("tela").geo(new T.TorusGeometry(.075,.026,7,16),"#a3231f",0,.535,.0,1,1.15,1,Math.PI/2);poli(l,"tela","#a3231f",[[0,.53,.07,.03,.02],[.01,.46,.12,.045,.012],[.02,.40,.13,.01,.006]],8);
  // mochila tejida de fique con correas
  poli(l,"lona","#b08d5a",[[0,.06,-.20,.08,.05],[0,.09,-.215,.14,.085],[0,.24,-.225,.15,.095],[0,.38,-.21,.135,.08],[0,.42,-.20,.09,.05]],SEG);for(const y of [.16,.25,.34])l.usa("tela").geo(new T.TorusGeometry(.148,.008,4,22),["#7a2a1c","#3a2a1c","#7a2a1c"][(y*10|0)%3],0,y,-.222,1.02,.66,1,Math.PI/2);l.usa(null);
  for(const a of [-1,1])poli(l,"cuero","#5a3a20",[[a*.10,.38,-.15,.014,.01],[a*.115,.505,-.02,.016,.01],[a*.125,.42,.105,.014,.01],[a*.14,.22,.11,.014,.01],[a*.15,.12,-.10,.012,.01]],6);
  o.torso=mallaDe(l);
  l=new Lote;poli(l,"tela",col,[[0,.05,0,.04],[0,.01,0,.06],[0,-.12,0,.053],[0,-.2,0,.055]],SEG);poli(l,"piel",piel,[[0,-.18,0,.042],[0,-.27,0,.038]],SEG);o.brazo=mallaDe(l);
  l=new Lote;poli(l,"piel",piel,[[0,.02,0,.039],[0,-.09,0,.038],[0,-.23,0,.027]],SEG);mano(l,piel,[0,-.23,0],[0,-1,.08],SEG);poli(l,"piel",piel,[[.0,-.25,.025,.011],[0,-.29,.05,.012],[0,-.325,.055,.006]],6);o.ante=mallaDe(l);
  return o})}
const ruana=()=>una("ruana",()=>{const t=lienzo(256,128,(g)=>{g.fillStyle="#d1231c";g.fillRect(0,0,256,128);g.fillStyle="#ffd447";g.fillRect(0,96,256,8);g.fillRect(0,112,256,5);g.fillStyle="#8c120e";for(let i=0;i<8;i++)g.fillRect(i*32,0,8,94)});const g=new T.CylinderGeometry(.25,1.5,.8,28,4,true),P=g.attributes.position;for(let i=0;i<P.count;i++){const a=Math.atan2(P.getZ(i),P.getX(i)),k=(.4-P.getY(i))/.8;P.setY(i,P.getY(i)+Math.sin(a*5)*.16*k)}g.scale(.74,.74,.74);g.computeVertexNormals();return new T.Mesh(g,mate({map:t,side:T.DoubleSide,emissive:0x140202},"lona"))});
const corona=()=>una("corona",()=>{const l=new Lote,o="#ffc928";l.geo(new T.CylinderGeometry(.42,.38,.26,16,1,true),o,0,0,0);l.geo(new T.CylinderGeometry(.4,.36,.26,16,1,true),"#c98f12",0,0,0,-1,1,1);for(let i=0;i<6;i++){const a=i/6*TAU;l.geo(geoms.cono,o,Math.cos(a)*.41,.26,Math.sin(a)*.41,.24,.34,.12,0,-a+Math.PI/2);l.esf(["#e2352b","#3d8fd1","#4aa052"][i%3],Math.cos(a)*.42,.02,Math.sin(a)*.42,.13);l.esf("#fff3b8",Math.cos(a)*.41,.45,Math.sin(a)*.41,.1)}for(let i=0;i<l.m.length;i+=4)l.m.splice(i,4,..._mt.oro);return l.malla(MAT.objeto,false,false)});

function rotulo(txt,col,yo){const t=lienzo(320,72,(g)=>{g.font=`40px ${LETRA}`;const w=Math.min(300,g.measureText(txt).width+34);g.fillStyle="rgba(24,14,30,.62)";g.beginPath();const x=160-w/2,r=26;g.moveTo(x+r,10);g.arcTo(x+w,10,x+w,62,r);g.arcTo(x+w,62,x,62,r);g.arcTo(x,62,x,10,r);g.arcTo(x,10,x+w,10,r);g.fill();g.textAlign="center";g.textBaseline="middle";g.fillStyle=col;ajusta(g,txt,160,39,270,38)});
  const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false}));s.scale.set(3.2,.72,1);s.renderOrder=20;return s}

class Figura{
  constructor(p,yo){
    this.rol=p.rol;this.g=new T.Group();this.c=grupo(this.g);this.f=Math.random()*6;this.rot=Math.PI/2-p.dir;this.giro=0;this.vel=0;
    const v=p.rol==="v",m=v?modeloVaca(p.c):modeloEsp(p.c);this.m=m;
    this.c.scale.setScalar(ALTURA);
    this.pl=[-1,1].map(a=>{const g=grupo(this.c,clon(m.muslo),a*.1,.93,0);g.cn=grupo(g,clon(m.canilla),0,-.45,0);return g});this.t=grupo(this.c,clon(m.torso),0,.93,0);
    if(v){this.va=grupo(this.c,clon(m.vaca),0,2.2,0);this.va.scale.setScalar(.72);const k=clon(m.manta);this.va.add(k);
      this.ci=[];for(const s of [-1,1])m.cinta.forEach((q,i)=>{const r=grupo(this.va,clon(q),s*(.36+i*.07),.92+i*.03,1.72);this.ci.push(r)})}
    else{this.br=[-1,1].map(a=>{const g=grupo(this.t,clon(m.brazo),a*.192,.44,0);g.an=grupo(g,clon(m.ante),0,-.26,0);return g});this.ru=clon(ruana());this.ru.visible=false;this.ru.position.y=1.12;this.c.add(this.ru);this.co=clon(corona());this.co.visible=false;this.g.add(this.co)}
    const col=v?"#ff6a3c":"#3fe0cc";
    const a=new T.Mesh(una("aro",()=>new T.RingGeometry(1.02,1.24,36)),new T.MeshBasicMaterial({color:lin(yo?"#ffe14a":col),transparent:true,opacity:yo?.6:.28,depthWrite:false}));a.rotation.x=-Math.PI/2;a.position.y=.05;this.g.add(a);this.aro=a;
    if(SUAVE){const b=new T.Mesh(una("sombraP",()=>new T.PlaneGeometry(2.6,2.6)),una("matSombraP",()=>new T.MeshBasicMaterial({color:0x0c0618,alphaMap:lienzo(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,"#fff");r.addColorStop(1,"#000");g.fillStyle=r;g.fillRect(0,0,64,64)}),transparent:true,opacity:.6,depthWrite:false})));b.rotation.x=-Math.PI/2;b.position.y=.04;this.g.add(b)}
    if(yo){const f=new T.Mesh(una("flecha",()=>{const s=new T.Shape();s.moveTo(0,2.15);s.lineTo(.42,1.45);s.lineTo(-.42,1.45);return new T.ShapeGeometry(s)}),a.material);f.rotation.x=-Math.PI/2;f.rotation.z=Math.PI;f.position.y=.05;this.fl=grupo(this.g,f)}
    else{this.no=rotulo(p.nombre,v?"#ffb08a":"#a6fff2");this.no.position.y=v?4.9:3.0;this.g.add(this.no)}
  }
  tick(p,dt,t,lider,fx){
    const v=Math.hypot(p.vx,p.vy),k=Math.min(1,v/230);this.vel+=(k-this.vel)*Math.min(1,dt*10);
    this.g.position.set(X(p.x),0,Z(p.y));this.f+=dt*(5+v*.045)*(k>.08?1:0);
    this.rot+=difAng(this.rot,Math.PI/2-p.dir)*Math.min(1,dt*16);
    const s=Math.sin(this.f)*this.vel,b=Math.abs(Math.cos(this.f))*this.vel;
    // zancada: la rodilla se recoge cuando la pierna va hacia adelante
    [s,-s].forEach((q,i)=>{const sube=Math.max(0,Math.cos(this.f)*(i?1:-1))*this.vel;this.pl[i].rotation.x=-q*.72-sube*.35;this.pl[i].cn.rotation.x=.08+sube*1.35+Math.max(0,-q)*.12});
    this.t.rotation.y=s*.12;this.t.rotation.z=Math.sin(this.f)*.02*this.vel;
    const dash=p.dash>0,quem=p.atur>0;
    this.c.position.y=b*.07-.05*this.vel+(quem?Math.abs(Math.sin(t*16))*.5:0);
    this.c.rotation.set(dash?.32:this.vel*.1,this.rot,quem?Math.sin(t*30)*.12:0,"YXZ");
    this.t.scale.y=1+Math.sin(t*2.4)*.012;
    if(this.fl)this.fl.rotation.y=this.rot;
    const par=p.invul>0&&p.atur<=0?(Math.sin(t*26)>-.2):true;this.c.visible=par;
    if(this.rol==="v"){
      this.va.position.y=2.2+b*.05;this.va.rotation.set(s*.05+(dash?.12:0),Math.sin(this.f*.5)*.05*this.vel,Math.sin(this.f)*.07*this.vel+Math.sin(t*2)*.015);
      this.ci.forEach((c,i)=>{c.rotation.x=.25+this.vel*(dash?1.35:.95)+Math.sin(t*9+i)*.18;c.rotation.z=Math.sin(t*6+i*1.7)*.2});
      // mechas de los dos cachos
      if(fx){this.g.updateMatrixWorld(true);for(const q of this.m.tips){_v.copy(q).applyMatrix4(this.va.matrixWorld);
          // llama: lenguas que suben y se apagan de amarillo a rojo; aparte, chispas que saltan
          for(let n=dt*(dash?130:74)*(SUAVE?.8:1.4)+Math.random();n>=1;n--){const r=Math.random();fx.chispa(_v.x+azar(-.07,.07),_v.y+azar(-.05,.12),_v.z+azar(-.07,.07),azar(-.35,.35)-p.vx*S*.10,azar(1.1,2.9),azar(-.35,.35)-p.vy*S*.10,azar(.18,.46),azar(.42,.85),r<.25?[1,.74,.34]:r<.7?[1,.47,.11]:[.92,.25,.05],-3)}
          for(let n=dt*(dash?60:16)+Math.random();n>=1;n--)fx.chispa(_v.x,_v.y,_v.z,azar(-1.8,1.8)-p.vx*S*.15,azar(1.4,4.6),azar(-1.8,1.8)-p.vy*S*.15,azar(.4,1),azar(.09,.17),[1,.7,.3],6)}
        for(const q of this.m.tips){_v.copy(q).applyMatrix4(this.va.matrixWorld);if(Math.random()<dt*7)fx.humo(_v.x,_v.y+.3,_v.z,.5)}}
    }else{
      const to=p.toreo>0;this.br[0].rotation.set(to?0:s*.7,0,to?-1.5:-.10-(quem?2.4:0));this.br[1].rotation.set(to?0:-s*.7,0,to?1.5:.10+(quem?2.4:0));for(const q of this.br)q.an.rotation.x=to?0:-(.18+this.vel*1.15);
      if(to){this.giro+=dt*17;this.c.rotation.y=this.rot+this.giro;this.ru.scale.setScalar(Math.min(1,this.ru.scale.x+dt*7))}else{this.giro=0;this.ru.scale.setScalar(.3)}this.ru.visible=to;
      this.co.visible=lider;if(lider){this.co.position.y=2.75+Math.sin(t*3)*.08+this.c.position.y;this.co.rotation.y=t*1.6;if(this.no)this.no.position.y=3.7}else if(this.no)this.no.position.y=3.0;
      if(fx){if((p.boost>0||dash)&&Math.random()<dt*46)fx.chispa(this.g.position.x+azar(-.3,.3),azar(.2,1.2),this.g.position.z+azar(-.3,.3),0,.8,0,.45,.4,dash?[.5,.9,1]:[1,.85,.3],0);
        if(p.invul>1.2&&Math.random()<dt*24)fx.humo(this.g.position.x+azar(-.3,.3),1.9,this.g.position.z+azar(-.3,.3),.6,.22)}
    }
  }
  libera(){if(this.no){this.no.material.map.dispose();this.no.material.dispose()}this.aro.material.dispose()}
}
class Perro{
  constructor(){
    const cp=(x,y,z)=>y<.48||z>.70&&y<.80?"#d9c8a8":y>.80&&z<.3?"#7a5028":"#a8743c";this.g=new T.Group();let l=new Lote;const P=(ss,n=SEG,c=cp)=>poli(l,"pelo",c,ss,n);
    P([[0,.60,-.50,.06,.07],[0,.62,-.42,.13,.15],[0,.60,-.15,.13,.16],[0,.58,.15,.155,.20],[0,.62,.34,.13,.17],[0,.70,.44,.08,.10]],SEG+2);P([[0,.64,.34,.10,.12],[0,.80,.46,.085,.10],[0,.92,.54,.08,.09]]);
    P([[0,.93,.44,.05,.05],[0,.95,.50,.10,.095],[0,.95,.60,.10,.095],[0,.91,.69,.065,.06],[0,.885,.78,.045,.045],[0,.875,.86,.035,.035],[0,.875,.88,.01,.01]]);
    for(const a of [-1,1]){l.usa("ojo").esf("#140b06",a*.062,.965,.675,.03,.03,.024);P([[a*.06,1.0,.52,.03,.02],[a*.10,1.07,.52,.036,.014],[a*.125,1.03,.555,.026,.01],[a*.12,.98,.58,.006,.004]],7,()=>"#6a4422")}l.usa("ojo").esf("#0c0706",0,.89,.885,.036,.03,.026);l.usa("cuero").geo(new T.TorusGeometry(.10,.014,6,16),"#a3231f",0,.76,.44,1,1.15,1,.95);l.usa(null);
    this.c=grupo(this.g,mallaDe(l));const pa=(h)=>{l=new Lote;P([[0,.10,0,h?.07:.05,h?.09:.065],[0,-.04,0,h?.055:.042,h?.07:.05],[0,-.22,h?-.05:0,.028,.032],[0,-.44,0,.022,.026],[0,-.52,.01,.03,.03],[0,-.545,.05,.026,.018]],8,(x,y)=>y<-.3?"#d9c8a8":"#a8743c");return mallaDe(l)},m0=pa(0),m1=pa(1);this.p=[[-.09,.26,m0],[.09,.26,m0],[-.09,-.38,m1],[.09,-.38,m1]].map(([x,z,m])=>grupo(this.c,clon(m),x,.56,z));
    l=new Lote;P([[0,0,0,.035],[0,.12,-.12,.04],[0,.28,-.17,.045],[0,.42,-.11,.02],[0,.45,-.08,.005]],7);this.q=grupo(this.c,mallaDe(l),0,.66,-.48);this.g.scale.setScalar(1.25);this.f=0;this.rot=0}
  tick(d,dt,t){const v=Math.hypot(d.vx,d.vy),k=Math.min(1,v/200);this.f+=dt*(4+v*.075);this.rot+=difAng(this.rot,Math.PI/2-d.dir)*Math.min(1,dt*12);this.g.position.set(X(d.x),Math.abs(Math.sin(this.f))*.2*k,Z(d.y));this.g.rotation.y=this.rot;this.c.rotation.x=Math.sin(this.f)*.13*k;const s=Math.sin(this.f)*k;this.p[0].rotation.x=this.p[1].rotation.x=s*1.1;this.p[2].rotation.x=this.p[3].rotation.x=-s*1.1;this.q.rotation.z=Math.sin(t*16)*.5}
}

/* Premios */
const modeloPremio=k=>una("p"+k,()=>{const l=new Lote,z=new Lote;
  if(k===0){l.caja("#b3261f",0,.05,0,.85,.14,.85);l.caja("#b3261f",0,.95,0,.85,.12,.85);l.geo(new T.ConeGeometry(.6,.4,4),"#d6322a",0,1.2,0,1,1,1,0,Math.PI/4);for(const a of [-1,1])for(const b of [-1,1])l.caja("#e9b63a",a*.36,.5,b*.36,.09,.85,.09);l.geo(new T.TorusGeometry(.16,.035,6,12),"#e9b63a",0,1.5,0);z.caja("#ffdf7a",0,.5,0,.6,.72,.6)}
  if(k===1){l.tronco("#fff6e0",0,.1,0,.75,.5,.12,20);l.tronco("#2b62c4",0,.165,0,.76,.75,.03,20);for(const [x,y,w] of [[-.28,.45,.12],[.3,.45,.18],[0,.45,-.32],[0,.95,0]]){l.usa("pan").geo(new T.IcosahedronGeometry(.5,SUAVE?2:3),(a,b,d)=>b>.2?"#c98a38":"#a8662a",x,y,w,.68,.62,.68,x,y,w);l.usa(null)}}
  if(k===2){sombrero(l,.4,"#e6dcc0","#1c1a22",0,0,0,3.6);for(const r of [.62,.7])l.usa("tela").geo(new T.TorusGeometry(r,.014,4,32),"#1c1a22",0,.415,0,1,1.12,1,Math.PI/2);l.usa(null)}
  if(k===3){const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.36:.82,a=i/10*TAU+Math.PI/2;s[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r)}z.geo(new T.ExtrudeGeometry(s,{depth:.18,bevelEnabled:true,bevelSize:.07,bevelThickness:.09,bevelSegments:2}),"#c9963a",0,.85,-.09);z.geo(new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}),"#d8a94c",0,.85,.15,.55,.55,1);z.geo(new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}),"#d8a94c",0,.85,-.21,.55,.55,1)}
  return {s:l.p.length?l.malla(DOBLE(MAT.objeto),true,false):null,z:z.p.length?z.malla(k===3?MAT.estrella:MAT.luz,false,false):null}});
const COL_PREMIO=["#ff7a3c","#ffb13a","#ffffff","#ffe04a"];
class Premio{
  constructor(o){const m=modeloPremio(o.k);this.g=new T.Group();this.c=grupo(this.g);if(m.s)this.c.add(clon(m.s));if(m.z)this.c.add(clon(m.z));this.c.scale.setScalar(.01);this.e=0;this.g.position.set(X(o.x),0,Z(o.y));
    this.h=new T.Sprite(new T.SpriteMaterial({map:texBrillo,color:COL_PREMIO[o.k],transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false}));this.h.scale.set(2.6,2.6,1);this.h.position.y=1.5;this.g.add(this.h);
    this.a=new T.Mesh(una("aroP",()=>new T.RingGeometry(.75,.95,28)),new T.MeshBasicMaterial({color:lin(COL_PREMIO[o.k]),transparent:true,opacity:.7,depthWrite:false}));this.a.rotation.x=-Math.PI/2;this.a.position.y=.06;this.g.add(this.a);this.f=o.id}
  tick(dt,t){this.e=Math.min(1,this.e+dt*3.5);const s=this.e<1?1.25*Math.sin(this.e*Math.PI*.62):1.2;this.c.scale.setScalar(Math.max(.01,s));this.c.position.y=.75+Math.sin(t*2.6+this.f)*.18;this.c.rotation.y=t*1.7+this.f;const k=1+Math.sin(t*4+this.f)*.12;this.a.scale.set(k,k,1)}
  libera(){this.h.material.dispose();this.a.material.dispose()}
}
class Cucarachero{
  constructor(){const m=una("cuca",()=>{const l=new Lote;l.cil("#e2352b",0,0,0,.26,.62,.26,Math.PI/2);l.cil("#ffd447",0,0,.2,.28,.1,.28,Math.PI/2);l.cil("#ffd447",0,0,-.2,.28,.1,.28,Math.PI/2);return l.malla(MAT.objeto,true,false)});this.g=new T.Group();this.c=grupo(this.g,clon(m));this.h=new T.Sprite(una("mcuca",()=>new T.SpriteMaterial({map:texBrillo,color:0xffa040,blending:T.AdditiveBlending,depthWrite:false,transparent:true})));this.h.scale.set(1.5,1.5,1);this.g.add(this.h)}
  tick(c,dt,t,fx){this.g.position.set(X(c.x),.7+Math.abs(Math.sin(t*11+c.id))*.45,Z(c.y));this.c.rotation.y=Math.PI/2-c.a;this.c.rotation.x=t*18;const k=1.1+Math.random()*.7;this.h.scale.set(k,k,1);
    const p=this.g.position;for(let i=0;i<2;i++)if(Math.random()<dt*75)fx.chispa(p.x,p.y,p.z,azar(-2,2)-Math.cos(c.a)*4,azar(-.5,2.5),azar(-2,2)-Math.sin(c.a)*4,azar(.2,.6),azar(.2,.46),Math.random()<.4?[1,1,.8]:[1,.6,.15],5);if(Math.random()<dt*14)fx.humo(p.x,p.y,p.z,.35)}
}

/* Partículas: dos nubes de puntos con capacidad fija (chispas aditivas y humo) */
class Fuegos{
  constructor(esc,bajo){this.a=this.nube(SUAVE?620:bajo?900:2200,true);this.b=this.nube(SUAVE?50:bajo?90:240,false);esc.add(this.b.m,this.a.m)}
  nube(N,ad){const g=new T.BufferGeometry(),o={N,i:0,pos:new Float32Array(N*3),col:new Float32Array(N*4),tam:new Float32Array(N),v:new Float32Array(N*3),t:new Float32Array(N),T:new Float32Array(N).fill(1),s:new Float32Array(N),gr:new Float32Array(N),al:new Float32Array(N)};
    g.setAttribute("position",new T.BufferAttribute(o.pos,3));g.setAttribute("col",new T.BufferAttribute(o.col,4));g.setAttribute("tam",new T.BufferAttribute(o.tam,1));o.g=g;
    o.mat=new T.ShaderMaterial({uniforms:{m:{value:texBrillo},alto:{value:600}},transparent:true,depthWrite:false,blending:ad?T.AdditiveBlending:T.NormalBlending,vertexShader:"attribute vec4 col;attribute float tam;uniform float alto;varying vec4 c;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min("+(SUAVE?"70.":"160.")+",tam*alto/-p.z);gl_Position=projectionMatrix*p;}",fragmentShader:"uniform sampler2D m;varying vec4 c;void main(){float a=texture2D(m,gl_PointCoord).a;gl_FragColor=vec4(c.rgb"+(ad?"*c.rgb*3.4":"*vec3(.62,.55,.5)")+",c.a*a);}"});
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
