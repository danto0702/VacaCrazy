/* ============================================================
   6. JUEGO: escena, cámara, controles, HUD y menús
   ============================================================ */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const guarda={lee(){try{return JSON.parse(localStorage.getItem("vacas_locas_prefs"))||{}}catch(e){return {}}},
  pon(o){try{if(window.PascaliaConsent&&!PascaliaConsent.permitido("preferencias"))return;localStorage.setItem("vacas_locas_prefs",JSON.stringify({...this.lee(),...o}))}catch(e){}}};
const pref={nombre:"",rol:"e",camara:1,sonido:true,nv:3,ne:3,mapa:"parque",nivel:.6,...guarda.lee()};
const TACTIL=matchMedia("(pointer:coarse)").matches,CALMA=matchMedia("(prefers-reduced-motion:reduce)").matches;
let pad=TACTIL;
/* Nivel de nitidez: baja sola si el equipo no alcanza. Los 12 efectos siguen encendidos en todos los niveles. */
// resolución de la escena; el lienzo va aparte y siempre fino, así la imagen no se ve a cuadros
const NITIDEZ=SUAVE?[2,1.75,1.5,1.25,1,.8]:[2,1.75,1.4,1.15,1,.8];let nivelR=SUAVE?2:1,tope=0,base=0,espera=4,partidaV=null,buenas=0;
const NOMBRES_V=["Lucero","Azabache","Candelo","Tizón","Relámpago","Pólvora"],NOMBRES_E=["Yuliana","Chepe","Nubia","Ramiro","Doña Carmen","Lalo","Toño","Marleny"];

/* ---------- escena ---------- */
const lz=$("#lienzo");
const ren=new T.WebGLRenderer({canvas:lz,antialias:false,alpha:false,stencil:false,powerPreference:SUAVE?"default":"high-performance"});
ren.toneMapping=T.NoToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.autoClear=true;fabricaRelieve(ren);
const esc=new T.Scene;esc.fog=new T.Fog(lin("#6a6078").getHex(),40,260);esc.background=null;
const cam=new T.PerspectiveCamera(58,1,.3,520);
cam.layers.enable(1); // la capa 1 no sale en los espejos
const luna=new T.DirectionalLight(0xffffff,1),RS=30;{const n=SUAVE?1024:2048;luna.shadow.mapSize.set(n,n);luna.castShadow=true;Object.assign(luna.shadow.camera,{left:-RS,right:RS,top:RS,bottom:-RS,near:5,far:110});luna.shadow.camera.updateProjectionMatrix();esc.add(luna,luna.target)}
const lente=new Camara(ren,esc,cam,luna);
const fx=new Fuegos(esc,TACTIL);
let mundo=null,anchoV=1,altoV=1;
function ponMundo(id){if(mundo&&mundo.def.id===id)return;if(mundo){esc.remove(mundo.g);mundo.libera()}mundo=new Mundo(id);esc.add(mundo.g);
  pintaMapa()}
function escala(){anchoV=innerWidth;altoV=innerHeight;const D=devicePixelRatio||1,tapa=q=>Math.max(.5,Math.min(D,q,Math.sqrt(2.6e6/(anchoV*altoV)))),r=tapa(NITIDEZ[nivelR]),f=nivelR===NITIDEZ.length-1?r:Math.max(r,tapa(SUAVE?1.75:2));if(ren.getPixelRatio()!==f)ren.setPixelRatio(f);if(lz.width!==Math.floor(anchoV*f)||lz.height!==Math.floor(altoV*f))ren.setSize(anchoV,altoV,false);lente.tam(anchoV*r,altoV*r);cam.aspect=anchoV/altoV;cam.fov=cam.aspect<1?lim(58+(1-cam.aspect)*26,58,74):56;cam.updateProjectionMatrix()}
addEventListener("resize",escala);

/* ---------- estado de la partida ---------- */
let modo="menu",S0=null,figs=new Map,prem=new Map,cus=new Map,perro=null,yoId=null,uEv=0,pausa=false,linea=null,tiempo=0,finMostrado=false,partida=-1;
const yo=()=>S0&&S0.j.find(p=>p.id===yoId);
const EN={mx:0,my:0,p:false,s:false};
function limpia(){for(const f of figs.values()){esc.remove(f.g);f.libera()}for(const f of prem.values()){esc.remove(f.g);f.libera()}for(const f of cus.values())esc.remove(f.g);if(perro)esc.remove(perro.g);figs.clear();prem.clear();cus.clear();perro=null;$("#flot").textContent="";$("#feed").textContent=""}
function nuevoSim(mapa,lista){const s=new Sim(mapa),n={v:0,e:0};for(const q of lista)s.agrega({...q,c:n[q.rol]++});return s}
function bots(nv,ne,nivel){const a=[...NOMBRES_V].sort(()=>Math.random()-.5),b=[...NOMBRES_E].sort(()=>Math.random()-.5),o=[];for(let i=0;i<nv;i++)o.push({id:"bv"+i,nombre:a[i],rol:"v",bot:true,nivel:lim(nivel+azar(-.12,.12),.1,1)});for(let i=0;i<ne;i++)o.push({id:"be"+i,nombre:b[i],rol:"e",bot:true,nivel:lim(nivel+azar(-.12,.12),.1,1)});return o}
function monta(s,id){limpia();S0=s;yoId=id;uEv=0;finMostrado=false;ponMundo(s.m.id);perro=new Perro;esc.add(perro.g);uCuenta=9;uSeg=99;
  const p=yo();if(p){yaw=p.dir;cam3=null}}
function fondo(){modo="menu";pausa=false;document.body.dataset.modo="menu";const s=nuevoSim(pref.mapa,bots(3,3,.6));s.previa=.1;monta(s,null);Son.volMus(.3);Son.ambiente("menu");Son.apuro(false)}
function entraJuego(m){modo=m;pausa=false;document.body.dataset.modo="juego";document.body.dataset.rol=yo().rol;cierraPaneles();if(document.activeElement)document.activeElement.blur();Son.ambiente("juego");Son.inicia();Son.volMus(.42);Son.apuro(false);
  const v=yo().rol==="v";$("#b1 b").textContent=v?"Cucarachero":"Toreo";$("#b2 b").textContent=v?"Embestida":"Impulso";$("#b1 use").setAttribute("href",v?"#i-cuca":"#i-ruana");$("#b2 use").setAttribute("href",v?"#i-fuego":"#i-viento");
  $("#meta").textContent=v?"Quema espectadores y chamusca los premios":"Recoge premios y torea a las vacas";ponPad(pad)}
function solo(){const nv=pref.nv,ne=pref.ne,l=bots(nv,ne,pref.nivel),i=l.findIndex(q=>q.rol===pref.rol);l[i]={id:"yo",nombre:miNombre(),rol:pref.rol};monta(nuevoSim(pref.mapa,l),"yo");entraJuego("solo")}
const miNombre=()=>limpiaNombre(pref.nombre||"Tú");

/* ---------- controles ---------- */
const tec=new Set;let yaw=0,pitch=0,arr=null,joy=null,jx=0,jy=0,girado=0;
const enJuego=()=>modo!=="menu"&&!pausa&&S0&&S0.fase!=="fin";
addEventListener("keydown",e=>{if(/INPUT|SELECT/.test(e.target.tagName))return;if(e.code==="Escape"&&modo!=="menu"){$("#menuPausa").hidden?abrePausa():sigue();return}
  if(!enJuego())return;if(/^(Arrow|Space|Key[WASDQEF]|Shift)/.test(e.code)){if(e.code==="Space"||e.code.startsWith("Arrow"))e.preventDefault()}
  if(e.repeat)return;tec.add(e.code);if(e.code==="Space")EN.p=true;if(e.code.startsWith("Shift")||e.code==="KeyF")EN.s=true;if(e.code==="KeyC")otraCam();if(e.code==="KeyM")otroSon()});
addEventListener("keyup",e=>tec.delete(e.code));addEventListener("blur",()=>tec.clear());
const zonaJoy=e=>pad&&e.pointerType!=="mouse"&&e.clientX<anchoV*.46&&e.clientY>altoV*.32;
lz.addEventListener("pointerdown",e=>{if(!enJuego())return;try{lz.setPointerCapture(e.pointerId)}catch(_){}
  if(!joy&&zonaJoy(e)){joy={id:e.pointerId,x:e.clientX,y:e.clientY};const j=$("#joy");j.style.left=e.clientX+"px";j.style.top=e.clientY+"px";j.classList.add("on");return}
  if(!arr)arr={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),m:e.pointerType==="mouse",b:e.button}});
lz.addEventListener("pointermove",e=>{
  if(joy&&e.pointerId===joy.id){const R=58;let dx=e.clientX-joy.x,dy=e.clientY-joy.y,d=Math.hypot(dx,dy);if(d>R*1.5){joy.x+=dx*(1-R*1.5/d);joy.y+=dy*(1-R*1.5/d);const j=$("#joy");j.style.left=joy.x+"px";j.style.top=joy.y+"px"}const k=Math.min(1,d/R)/(d||1);jx=dx*k;jy=dy*k;if(Math.hypot(jx,jy)<.14)jx=jy=0;$("#joy i").style.transform=`translate(${jx*R}px,${jy*R}px)`}
  else if(arr&&e.pointerId===arr.id){yaw+=(e.clientX-arr.x)*(arr.m?.0052:.0078);pitch=lim(pitch+(e.clientY-arr.y)*.004,-.35,.5);arr.x=e.clientX;arr.y=e.clientY;girado=tiempo}});
const suelta=e=>{if(joy&&e.pointerId===joy.id){joy=null;jx=jy=0;$("#joy").classList.remove("on");$("#joy").removeAttribute("style");$("#joy i").style.transform=""}
  if(arr&&e.pointerId===arr.id){if(arr.m&&arr.b===0&&e.type==="pointerup"&&performance.now()-arr.t<260&&Math.hypot(e.clientX-arr.x0,e.clientY-arr.y0)<7)EN.p=true;arr=null}};
lz.addEventListener("pointerup",suelta);lz.addEventListener("pointercancel",suelta);lz.addEventListener("contextmenu",e=>e.preventDefault());
for(const [b,k] of [["#b1","p"],["#b2","s"]]){$(b).addEventListener("pointerdown",e=>{e.preventDefault();if(enJuego()){EN[k]=true;$(b).classList.add("pre")}});for(const v of ["pointerup","pointerleave","pointercancel"])$(b).addEventListener(v,()=>$(b).classList.remove("pre"))}
document.addEventListener("gesturestart",e=>e.preventDefault());document.addEventListener("dblclick",e=>{if(modo!=="menu")e.preventDefault()});
const vibra=ms=>{if(pad&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
function lee(dt){
  let x=jx,y=jy;const T1=c=>tec.has(c)?1:0;x+=T1("KeyD")+T1("ArrowRight")-T1("KeyA")-T1("ArrowLeft");y+=T1("KeyS")+T1("ArrowDown")-T1("KeyW")-T1("ArrowUp");
  const g=T1("KeyE")-T1("KeyQ");if(g){yaw+=g*2.6*dt;girado=tiempo}
  const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}
  // la cámara acompaña el giro con suavidad si el jugador no la está moviendo
  if(l>.2&&tiempo-girado>.9&&!arr)yaw+=x*(pad?1.15:.7)*dt*Math.min(1,l);
  const c=Math.cos(yaw),s=Math.sin(yaw);EN.mx=-y*c-x*s;EN.my=-y*s+x*c;
}

/* ---------- cámara ---------- */
const CAMS=[{d:6.8,h:4.6,n:"Cámara cercana"},{d:10.5,h:7.2,n:"Cámara estándar"},{d:16.5,h:13.5,n:"Cámara panorámica"}];
let cam3=null,sacude=0;const mira=new T.Vector3;
function camara(dt){
  if(modo==="menu"){const a=tiempo*(CALMA?.015:.05)+.9,cal=mundo.def.id==="calle",r=cal?15:27;const dx=anchoV>860?7:0;cam.position.set(Math.cos(a)*r*(cal?1.9:1),cal?9.5:17,Math.sin(a)*r*(cal?.62:.9));mira.set(-Math.sin(a)*-dx,anchoV>860?2.5:-1,Math.cos(a)*-dx);cam.lookAt(mira);cam3=null;return}
  const p=yo();if(!p)return;const c=CAMS[pref.camara]||CAMS[1],ret=cam.aspect<1?1.12:1,L=mundo.def.lim;
  const px=X(p.x),pz=Z(p.y),h0=c.h*ret*(1+pitch),d0=c.d*ret*(1-pitch*.45)*(p.dash>0?1.1:1);
  let x=px-Math.cos(yaw)*d0,z=pz-Math.sin(yaw)*d0;const x2=lim(x,X(L[0])+.6,X(L[2])-.6),z2=lim(z,Z(L[1])+.6,Z(L[3])-.6),rec=Math.hypot(x-x2,z-z2);x=x2;z=z2;
  let y=h0+rec*.22;for(const i of mundo.def.items)if(/casita|buseta|puesto|carro/.test(i.k)){const R=(i.r||Math.max(i.w,i.h)/2)*S+1.6,d=Math.hypot(X(i.x)-x,Z(i.y)-z);if(d<R)y=Math.max(y,7.6)}
  if(!cam3)cam3=new T.Vector3(x,y,z),mira.set(px,2,pz);
  const k=1-Math.exp(-9*dt);cam3.x+=(x-cam3.x)*k;cam3.y+=(y-cam3.y)*(1-Math.exp(-5*dt));cam3.z+=(z-cam3.z)*k;
  const k2=1-Math.exp(-14*dt);mira.x+=(px+Math.cos(yaw)*1.6-mira.x)*k2;mira.z+=(pz+Math.sin(yaw)*1.6-mira.z)*k2;mira.y+=((p.rol==="v"?2.5:2)-mira.y)*k2;
  cam.position.copy(cam3);if(sacude>0&&!CALMA){sacude-=dt;const f=sacude*.7;cam.position.x+=azar(-f,f);cam.position.y+=azar(-f,f)}
  cam.lookAt(mira);
}

/* ---------- eventos → imagen y sonido ---------- */
const nomb=id=>{const p=S0.j.find(p=>p.id===id);return p?(p.id===yoId?"Tú":p.nombre):"Alguien"};
function dist(e){const p=yo();if(!p||e.x==null)return modo==="menu"?0:1;return lim(1.15-Math.hypot(p.x-e.x,p.y-e.y)/900,0,1)}
function flota(x,y,txt,cl,alto=3.4){if(modo==="menu")return;const d=document.createElement("span");d.className="fl "+cl;d.textContent=txt;$("#flot").append(d);d._={x:X(x),y:alto,z:Z(y),t:0};if($("#flot").childElementCount>18)$("#flot").firstChild.remove()}
function feed(partes){if(modo==="menu")return;const f=$("#feed"),d=document.createElement("div");for(const [t,c] of partes){const s=document.createElement("span");s.textContent=t;if(c)s.className=c;d.append(s)}f.append(d);while(f.childElementCount>4)f.firstChild.remove();setTimeout(()=>d.remove(),4200)}
function suceso(e){
  const x=e.x!=null?X(e.x):0,z=e.y!=null?Z(e.y):0,f=modo==="menu"?0:dist(e),mio=e.id===yoId&&yoId!=null;
  switch(e.tipo){
    case"tiro":Son.fx("tiro",f);fx.estalla(x,1.6,z,10,5,[1,.7,.2],.35);if(mio)vibra(18);break;
    case"pum":fx.estalla(x,.8,z,16,5,[1,.65,.2],.38);for(let i=0;i<2;i++)fx.humo(x,.8,z,.6);Son.fx("pum",f);break;
    case"rebote":fx.estalla(x,.7,z,5,3,[1,.8,.4],.25);break;
    case"quema":{fx.estalla(x,1.4,z,54,8.5,[1,.42,.08],.62);for(let i=0;i<7;i++)fx.humo(x+azar(-.5,.5),1.5,z+azar(-.5,.5),.9);Son.fx("quema",f);const a=e.a===yoId;
      if(a){flota(e.x,e.y,"-"+e.p,"mal");sacude=.45;vibra([60,40,90]);$("#vin").classList.add("on");setTimeout(()=>$("#vin").classList.remove("on"),420)}else flota(e.x,e.y,"+"+e.g,"vaca",4.2);if(mio){sacude=.22;vibra(45)}
      feed([[nomb(e.id),"cv"],[e.id===yoId?" quemaste a ":" quemó a "],[e.a===yoId?"ti":nomb(e.a),"ce"],["  +"+e.g+(e.r>1?"  racha ×"+e.r:""),"cp"]]);break}
    case"premio":{const c=[[1,.5,.25],[1,.7,.25],[1,1,1],[1,.88,.3]][e.k]||[1,1,1];fx.estalla(x,1.6,z,e.k===3?40:18,5.5,c,.45,3);Son.fx(e.k===3?"estrella":"premio",mio?1:f*.35);if(mio||f>.45)flota(e.x,e.y,"+"+e.g+(e.r>1?" ×"+e.r:""),mio?"bien":"otro");if(mio)vibra(12);break}
    case"cham":fx.estalla(x,1.2,z,24,5,[1,.4,.1],.45);for(let i=0;i<4;i++)fx.humo(x,1.2,z,.7);Son.fx("cham",f);if(mio||f>.5)flota(e.x,e.y,"Chamuscado +"+e.g,"vaca");break;
    case"ole":flota(e.x,e.y,"¡OLÉ! +"+e.g,"ole",4);Son.fx("ole",mio?1:f*.5);fx.estalla(x,1.6,z,18,6,[1,.85,.3],.4);if(mio){vibra([15,20,15])}break;
    case"toreo":Son.fx("toreo",f);break;
    case"dash":Son.fx("dash",f);fx.estalla(x,.4,z,20,5,[1,.6,.2],.45);if(mio)vibra(25);break;
    case"guau":Son.fx("guau",f*.8);if(f>.55)flota(e.x,e.y,"¡Guau!","guau",2.1);break;
    case"ya":Son.fx("ya",modo==="menu"?0:1);cuenta("¡A correr!");break;
    case"fin":if(modo!=="menu")Son.fx("fin",1);break;
  }
}
let uCuenta=9,uSeg=99;
function cuenta(t){if(modo==="menu")return;const c=$("#cuenta");c.textContent=t;c.classList.remove("on");void c.offsetWidth;c.classList.add("on")}

/* ---------- HUD ---------- */
const mapaC=$("#mapa"),mg=mapaC.getContext("2d");let mapaBase=null;
function pintaMapa(){const d=mundo.def,k=.25;mapaBase=document.createElement("canvas");mapaBase.width=ANCHO*k;mapaBase.height=ALTO*k;const g=mapaBase.getContext("2d");g.scale(k,k);const L=d.lim;if(d.plaza)pintaParque(g,d);else{g.fillStyle="#54506a";g.fillRect(L[0],L[1],L[2]-L[0],L[3]-L[1])}
  const c={fuente:"#58b9f0",arbol:"#3f9a50",arbolon:"#2f8040",palma:"#5fb765",columna:"#fff",casita:"#8e3a26",guayacan:"#e08abb",plateada:"#a9c4bb",bolo:"#57993c",jardinera:"#e88bb5",carro:"#cfd3da",letrero:"#ff5a4a",buseta:"#e9efe4",puesto:"#ffc63a",carrito:"#ffc63a",motos:"#2a2836",banca:"#6d5a50",farol:"#ffe08a",poste:"#ffe08a"};
  for(const i of d.items){g.fillStyle=c[i.k]||"#0000";if(i.r){g.beginPath();g.arc(i.x,i.y,i.r*1.25,0,TAU);g.fill()}else if(i.w)g.fillRect(i.x-i.w/2,i.y-i.h/2,i.w,i.h)}}
function minimapa(p){
  const D=mapaC.width,R=D/2,z=D/980;mg.setTransform(1,0,0,1,0,0);mg.clearRect(0,0,D,D);mg.save();mg.beginPath();mg.arc(R,R,R-3,0,TAU);mg.clip();mg.fillStyle="#241c38";mg.fillRect(0,0,D,D);
  const rot=-yaw-Math.PI/2;mg.translate(R,R);mg.rotate(rot);mg.scale(z,z);mg.translate(-p.x,-p.y);mg.drawImage(mapaBase,0,0,ANCHO,ALTO);
  const pt=(x,y,r,c,b)=>{mg.beginPath();mg.arc(x,y,r,0,TAU);mg.fillStyle=c;mg.fill();if(b){mg.lineWidth=6;mg.strokeStyle=b;mg.stroke()}};
  for(const o of S0.g)pt(o.x,o.y,o.k===3?17:12,o.k===3?"#ffe04a":"#ffd9a0");
  for(const q of S0.j)if(q!==p)pt(q.x,q.y,24,q.rol==="v"?"#ff4a2a":q.id===S0.lider?"#ffd21e":"#35e0ca",q.rol===p.rol?"#fff":"#1a1024");
  mg.restore();mg.save();mg.translate(R,R);mg.save();mg.rotate(difAng(yaw,p.dir));mg.beginPath();mg.moveTo(0,-R*.13);mg.lineTo(R*.09,R*.1);mg.lineTo(0,R*.05);mg.lineTo(-R*.09,R*.1);mg.closePath();mg.fillStyle="#fff";mg.strokeStyle="#1a1024";mg.lineWidth=3;mg.stroke();mg.fill();mg.restore();
  const a=rot-Math.PI/2,r=R-R*.17;mg.beginPath();mg.arc(Math.cos(a)*r,Math.sin(a)*r,R*.15,0,TAU);mg.fillStyle="#d6322a";mg.fill();mg.fillStyle="#fff";mg.font=`${R*.22|0}px ${LETRA}`;mg.textAlign="center";mg.textBaseline="middle";mg.fillText("N",Math.cos(a)*r,Math.sin(a)*r+1);mg.restore();
}
const pon=(s,v)=>{const e=typeof s==="string"?$(s):s;if(e._v!==v){e._v=v;e.textContent=v}};
let uh=0;
function hud(dt){
  // textos flotantes
  for(const d of [...$("#flot").children]){const q=d._;q.t+=dt;if(q.t>1.25){d.remove();continue}_v.set(q.x,q.y+q.t*1.5,q.z).project(cam);if(_v.z>1){d.style.opacity=0;continue}const s=q.t<.15?.5+q.t*4.4:1.16-Math.min(.16,(q.t-.15));d.style.transform=`translate(-50%,-50%) translate(${(_v.x*.5+.5)*anchoV}px,${(-_v.y*.5+.5)*altoV}px) scale(${s})`;d.style.opacity=q.t>.9?(1.25-q.t)/.35:1}
  const p=yo();if(modo==="menu"||!p)return;
  for(const [b,cd,mx] of [["#b1",p.cd1,p.rol==="v"?BAL.cuca.cd*(S0.ritmo||ritmoDe(S0)):BAL.toreo.cd],["#b2",p.cd2,p.rol==="v"?BAL.embestida.cd*(S0.ritmo||ritmoDe(S0)):BAL.impulso.cd]]){const e=$(b);e.style.setProperty("--f",cd>0?lim(cd/mx,0,1):0);e.classList.toggle("esp",cd>0);pon(e.querySelector("em"),cd>0?(cd>=1?String(Math.ceil(cd)):cd.toFixed(1)):"")}
  if((uh+=dt)<.08)return;uh=0;minimapa(p);
  const t=Math.ceil(S0.t);pon("#reloj",`${t/60|0}:${String(t%60).padStart(2,"0")}`);$("#reloj").classList.toggle("apu",t<=20&&S0.fase==="juego");
  const v=S0.total("v"),e=S0.total("e"),k=v+e?v/(v+e):.5;pon("#tv",String(v));pon("#te",String(e));$("#dom i").style.width=lim(k*100,4,96)+"%";
  pon("#mis",String(p.pts));const m=p.rol==="v"?p.racha:p.combo>=6?3:p.combo>=3?2:1,cb=$("#combo");const tx=p.rol==="v"?(p.racha>0?`Racha de fuego ×${p.racha}`:""):p.combo>0?(m>1?`Combo ×${m}`:`Combo ${p.combo} de 3`):"";pon(cb,tx);cb.dataset.m=m;
  const u=S0.mult[p.rol];pon("#comp",u>1.05?`Compensación ×${u.toFixed(1)}`:"");
  pon("#puesto",S0.lider===yoId?"Llevas la corona: van por ti":"");
}
const ritmoDe=s=>s.m.densidad*(Math.max(1,s.j.filter(p=>p.rol==="v").length)/3)**.95;

/* ---------- bucle ---------- */
let acu=0,ant=performance.now(),fps=60,tl=0,nc=0,malas=0,cohete=1;
function avanza(dt){ // física a paso fijo
  if(!S0||(pausa&&modo==="solo"))return;
  const p=yo();
  if(p){if(enJuego())lee(dt);else EN.mx=EN.my=0;
    if(modo==="cliente"){p.mx=EN.mx;p.my=EN.my;linea.manda({mx:EN.mx,my:EN.my,p:EN.p,s:EN.s,a:pad?1:0},performance.now())}
    else{p.mx=EN.mx;p.my=EN.my;p.asist=pad?2:1;if(EN.p)S0.primaria(p);if(EN.s)S0.secundaria(p)}}
  EN.p=EN.s=false;
  if(modo==="cliente")S0.paso(dt);
  else{acu+=dt;let n=0;while(acu>=1/60&&n++<16){S0.paso(1/60);acu-=1/60}if(n>=16)acu=0;if(modo==="host")linea.reparte(()=>foto(S0),performance.now())}
  for(const e of S0.evs)if(e.n>uEv){uEv=e.n;suceso(e)}
  if(S0.fase==="previa"&&modo!=="menu"){const n=Math.ceil(S0.previa-.4);if(n!==uCuenta&&n>0&&n<4){cuenta(String(n));Son.fx("cuenta")}uCuenta=n}
  const s=Math.ceil(S0.t);if(s!==uSeg){if(modo!=="menu"&&S0.fase==="juego"){if(s===20&&uSeg>20){Son.apuro(true);cuenta("¡Últimos 20 segundos!")}if(s<=5&&s>0)Son.fx("cuenta")}uSeg=s}
  if(S0.fase==="fin"&&!finMostrado){finMostrado=true;if(modo==="menu")setTimeout(()=>modo==="menu"&&fondo(),1500);else setTimeout(resultados,1100)}
}
function dibuja(dt){
  const vivos=new Set;
  for(const p of S0.j){vivos.add(p);let f=figs.get(p);if(!f){f=new Figura(p,p.id===yoId);figs.set(p,f);esc.add(f.g)}f.tick(p,dt,tiempo,S0.lider===p.id,fx)}
  for(const [p,f] of figs)if(!vivos.has(p)){esc.remove(f.g);f.libera();figs.delete(p)}
  const g=new Set;for(const o of S0.g){g.add(o.id);let f=prem.get(o.id);if(!f){f=new Premio(o);prem.set(o.id,f);esc.add(f.g)}f.tick(dt,tiempo)}for(const [k,f] of prem)if(!g.has(k)){esc.remove(f.g);f.libera();prem.delete(k)}
  g.clear();for(const c of S0.c){g.add(c.id);let f=cus.get(c.id);if(!f){f=new Cucarachero;cus.set(c.id,f);esc.add(f.g)}f.tick(c,dt,tiempo,fx)}for(const [k,f] of cus)if(!g.has(k)){esc.remove(f.g);cus.delete(k)}
  perro.tick(S0.perro,dt,tiempo);
  if((cohete-=dt)<0){cohete=azar(.8,2.6);fx.cohete()}
  camara(dt);
  const p=yo(),c=p?{x:X(p.x),y:2,z:Z(p.y)}:null,fo=c||{x:0,z:0};
  // el sol sigue al jugador a saltos de un punto del mapa de sombras para que no tiemblen los bordes
  {const p=RS*2/luna.shadow.mapSize.x*8,d=cam.getWorldDirection(_v),h=Math.hypot(d.x,d.z)||1,x=Math.round((cam.position.x+d.x/h*20)/p)*p,z=Math.round((cam.position.z+d.z/h*20)/p)*p;luna.target.position.set(x,0,z);luna.position.set(x+SOL.x*58,SOL.y*58,z+SOL.z*58)}U.t.value=tiempo;
  // luz real de fuego para las dos vacas más cercanas a la cámara
  const vs=S0.j.filter(q=>q.rol==="v").sort((a,b)=>Math.hypot(X(a.x)-fo.x,Z(a.y)-fo.z)-Math.hypot(X(b.x)-fo.x,Z(b.y)-fo.z));
  for(let i=0;i<2;i++){const v=vs[i],q=U.fP.value[i],c=U.fC.value[i];if(v){q.set(X(v.x)+Math.cos(v.dir)*2.1,3.9,Z(v.y)+Math.sin(v.dir)*2.1);const k=(v.dash>0?11:6.5)*(.78+Math.random()*.22+.12*Math.sin(tiempo*23+i));c.set(k,k*.36,k*.085)}else c.set(0,0,0)}lente.foco=Math.max(5,cam.position.distanceTo(c?_v.set(c.x,2,c.z):_v.set(0,2,0)));
  const alto=lente.a.height/(2*Math.tan(cam.fov*Math.PI/360));mundo.partida=S0;mundo.tick(tiempo,dt,alto,cam.position,c);fx.tick(dt,alto);
  lente.dibuja();hud(dt);
}
function cuadro(n){
  requestAnimationFrame(cuadro);const real=(n-ant)/1000;if(real<(modo==="menu"&&SUAVE?.038:.0125)||sinGL||ren.getContext().isContextLost())return;ant=n; // tope de 60 cuadros (24 en el menú del celular)
 if(!S0||!mundo)return;
  // las animaciones se suavizan, pero la partida avanza con el reloj real: en un equipo lento no se congela el conteo
  const dt=Math.min(.1,real),q=pausa&&modo==="solo"?0:dt;tiempo+=q;avanza(q?Math.min(.26,real):0);dibuja(q||1e-4);
  // baja la calidad sola, y rápido, si el equipo no alcanza
  if(document.hidden||real>3){tl=nc=0;return}
  tl+=real;nc++;if(tl<1.5||nc<4)return;fps=nc/tl;tl=nc=0;
  if(S0!==partidaV){partidaV=S0;tope=base;espera=4} // cada partida empieza sin techo
  if(mundo.cola.length||(modo!=="menu"&&S0.fase==="previa")){malas=buenas=0;return} // mientras carga no se juzga
  const piso=modo==="menu"&&SUAVE?13:32;
  if(fps<piso){buenas=0;if(nivelR<NITIDEZ.length-1&&(++malas>=2||fps<14)){if(malas>=2){tope=nivelR+1;espera=Math.min(40,Math.ceil(espera*1.5))}nivelR=Math.min(NITIDEZ.length-1,nivelR+(fps<14?2:1));malas=0;escala()}}
  else{malas=0;if(modo!=="menu"&&fps>49&&nivelR>base){if(++buenas>=(nivelR>tope?2:espera)){nivelR--;tope=Math.min(tope,nivelR);buenas=0;escala()}}else buenas=0} // un tropiezo no deja la imagen borrosa para siempre
}
// si el sistema le quita los gráficos a la página: se deja de dibujar, se pasa a suaves y se ofrece volver a empezar
let sinGL=false,tGL=0;
lz.addEventListener("webglcontextlost",e=>{e.preventDefault();sinGL=true;lz.style.visibility="hidden";guarda.pon({graf3:"suaves"});tGL=setTimeout(()=>{$("#sinGraf").hidden=false},2500)});
lz.addEventListener("webglcontextrestored",()=>{clearTimeout(tGL);$("#sinGraf").hidden=true;nivelR=NITIDEZ.length-1;tope=base=3;fabricaRelieve(ren);escala();if(mundo&&SUAVE){mundo.cola=mundo.g.children.filter(o=>o.visible);for(const o of mundo.cola)o.visible=false}setTimeout(()=>{sinGL=false;ant=performance.now();lz.style.visibility=""},400)});
// si no hay permiso para guardar preferencias, la elección viaja en la dirección
const reabre=g=>{guarda.pon({graf3:g});if(guarda.lee().graf3===g&&!/[?&]graficos=/.test(location.search))return location.reload();const u=new URL(location.href);u.searchParams.set("graficos",g);location.replace(u)};
$("#recarga").onclick=()=>reabre("suaves");
$("#graf").textContent="Gráficos: "+(SUAVE?"suaves":"altos");$("#graf").onclick=()=>reabre(SUAVE?"altos":"suaves");
// el anfitrión sigue simulando aunque su pestaña quede en segundo plano
try{const w=new Worker(URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),50)"])));w.onmessage=()=>{if(document.hidden&&modo!=="menu"&&modo!=="solo"&&S0){const n=performance.now(),d=(n-ant)/1000;if(d>.04){ant=n;avanza(Math.min(.25,d))}}}}catch(e){}
document.addEventListener("visibilitychange",()=>{Son.oculta(document.hidden);if(document.hidden){tec.clear();if(modo==="solo"&&S0&&S0.fase!=="fin")abrePausa()}});

/* ---------- menús ---------- */
function aviso(t){const d=document.createElement("div");d.textContent=t;$("#avisos").append(d);setTimeout(()=>d.classList.add("va"),3400);setTimeout(()=>d.remove(),3800)}
const panel=n=>{for(const s of $$("#menu .hoja"))s.hidden=s.id!==n;$("#menu").hidden=false;$("#menu").scrollTop=0;$("#menuPausa").hidden=true;$("#fin").hidden=true;document.body.dataset.hoja=n;if(n!=="hOnline"&&linea&&!linea.sala)linea.dejaMirar()};
function cierraPaneles(){$("#menu").hidden=true;$("#menuPausa").hidden=true;$("#fin").hidden=true}
function abrePausa(){if(modo==="menu"||!$("#fin").hidden)return;pausa=true;$("#menuPausa").hidden=false;$("#pTit").textContent=modo==="solo"?"Pausa":"Partida en línea";$("#pNota").textContent=modo==="solo"?"La fiesta te espera.":"La partida sigue corriendo mientras lees esto.";$("#sigue").focus()}
function sigue(){pausa=false;$("#menuPausa").hidden=true;ant=performance.now();if(document.activeElement)document.activeElement.blur()}
function alMenu(){if(linea&&linea.sala)linea.cierra();partida=-1;fondo();panel("hInicio")}
function ponPad(v){pad=v;document.body.classList.toggle("pad",v);$("#tPad").setAttribute("aria-pressed",v)}
function otraCam(){pref.camara=(pref.camara+1)%3;guarda.pon({camara:pref.camara});aviso(CAMS[pref.camara].n)}
function otroSon(){pref.sonido=!pref.sonido;Son.silencio(!pref.sonido);if(pref.sonido)Son.inicia();guarda.pon({sonido:pref.sonido});pintaSon()}
function pintaSon(){for(const b of $$("[data-son]")){b.setAttribute("aria-pressed",pref.sonido);b.querySelector("use").setAttribute("href",pref.sonido?"#i-son":"#i-mudo")}}
$("#tCam").onclick=otraCam;$("#tPad").onclick=()=>{ponPad(!pad);aviso(pad?"Controles táctiles activados":"Controles táctiles ocultos")};$("#tMenu").onclick=abrePausa;$$("[data-son]").forEach(b=>b.onclick=otroSon);
$("#sigue").onclick=sigue;$("#sale").onclick=alMenu;
$$("[data-ir]").forEach(b=>b.addEventListener("click",()=>{Son.inicia().then(()=>Son.volMus(.3));Son.fx("ui");panel(b.dataset.ir);if(b.dataset.ir==="hOnline")abreOnline()}));
$("#jugar").onclick=()=>{Son.fx("ui");solo()};$("#rapido").onclick=()=>solo();

/* opciones compartidas entre solitario y en línea */
function pinta(){
  $$("[data-op]").forEach(b=>b.setAttribute("aria-pressed",String(pref[b.dataset.op])===b.dataset.v));$("#nv").textContent=pref.nv;$("#ne").textContent=pref.ne;
  const m=pref.nv/pref.ne;$("#nota").textContent=m===1?`${pref.nv} contra ${pref.ne}: equipos parejos.`:`${pref.nv} contra ${pref.ne}: el bando con menos gente gana más puntos por acción.`;
  $$("input[data-nombre]").forEach(i=>{if(i!==document.activeElement)i.value=pref.nombre})}
$$("[data-op]").forEach(b=>b.onclick=()=>{const k=b.dataset.op,v=b.dataset.v;pref[k]=k==="nivel"?+v:v;guarda.pon({[k]:pref[k]});Son.fx("ui");pinta();if(k==="mapa"&&modo==="menu")fondo()});
$$("[data-mas]").forEach(b=>b.onclick=()=>{const [k,d]=b.dataset.mas.split(",");pref[k]=lim(pref[k]+ +d,1,4);guarda.pon({[k]:pref[k]});Son.fx("ui");pinta()});
$$("input[data-nombre]").forEach(i=>i.oninput=()=>{pref.nombre=limpiaNombre(i.value)==="Invitado"&&!i.value.trim()?"":limpiaNombre(i.value);guarda.pon({nombre:pref.nombre})});

/* resultados */
const cu=(n,s)=>`${n} ${s}${n===1?"":"s"}`;
function resultados(){
  if(modo==="menu"||!S0)return;const v=S0.total("v"),e=S0.total("e"),p=yo(),g=v===e?null:v>e?"v":"e",mi=p&&p.rol===g;
  $("#fTit").textContent=g===null?"¡Empate de feria!":g==="v"?"Ganan las Vacas Locas":"Ganan los Espectadores";$("#fSub").textContent=g===null?"Nadie quiso ceder.":mi?"Victoria de tu bando. ¡Que suene la papayera!":"Esta vez no fue. La revancha está a un toque.";
  $("#fin").dataset.g=g||"";$("#fv").textContent=v;$("#fe").textContent=e;
  const b=$("#fTabla");b.textContent="";const mejor=[...S0.j].sort((a,b)=>b.pts-a.pts);
  mejor.forEach((q,i)=>{const r=b.insertRow();if(q.id===yoId)r.className="yo";const c=[q.id===yoId&&q.nombre!=="Tú"?q.nombre+" (tú)":q.nombre,q.rol==="v"?`${cu(q.quemas,"quema")}, ${cu(q.cham,"chamuscado")}`:`${cu(q.premios,"premio")}, ${cu(q.oles,"olé")}, ${cu(q.quemado,"quemada")}`,q.pts];c.forEach((t,k)=>{const d=r.insertCell();d.textContent=t;if(k===0)d.className=q.rol==="v"?"cv":"ce"})});
  $("#otra").hidden=modo==="cliente";$("#otra").textContent=modo==="host"?"Volver a la sala":"Revancha";$("#esperaHost").hidden=modo!=="cliente";$("#fin").hidden=false;$("#menuPausa").hidden=true;pausa=false;Son.apuro(false);if(modo!=="cliente")$("#otra").focus({preventScroll:true}),$("#fin").scrollTop=0;if(mi)for(let i=0;i<5;i++)setTimeout(()=>fx.cohete(),i*260)}
$("#otra").onclick=()=>{if(modo==="host"){linea.sala.estado="sala";linea.sala.jj=null;linea.cambia();fondo();panel("hSala")}else solo()};$("#fMenu").onclick=alMenu;

/* ---------- pantallas en línea ---------- */
const ui={
  mensaje:t=>aviso(t),
  entrada(id,q){const p=S0&&modo==="host"&&S0.j.find(p=>p.id===id);if(!p)return;p.mx=q.mx;p.my=q.my;p.asist=q.a;if(q.p)S0.primaria(p);if(q.s)S0.secundaria(p)},
  seFue(id){const p=S0&&modo==="host"&&S0.j.find(p=>p.id===id);if(p){p.bot=true;p.nivel=.5}},
  releva(b,id,n){const p=S0&&S0.j.find(p=>p.id===b);if(p){p.id=id;p.nombre=n;p.bot=false;p.mx=p.my=0;const f=figs.get(p);if(f){esc.remove(f.g);f.libera();figs.delete(p)}}},
  caida(t){if(!linea.sala)return;linea.cierra(true);partida=-1;fondo();panel("hOnline");abreOnline();aviso(t)},
  estado(m){if(modo!=="cliente"||!(S0 instanceof Vista))return;const n=!S0.visto;S0.visto=true;S0.recibe(m);if(n){uEv=S0.evs.reduce((a,e)=>Math.max(a,e.n),0);const p=yo();if(p&&p.tx!=null){p.x=p.tx;p.y=p.ty;yaw=p.td;cam3=null}}},
  sala(s){
    if(s.estado==="juego"){
      if(linea.esHost)return;if(!s.jj)return;
      if(partida!==s.part){if(!s.jj.some(j=>j.id===linea.yo)){pintaSala(s);return}partida=s.part;pref.mapa=s.mapa;monta(new Vista(s,linea.yo),linea.yo);entraJuego("cliente")}else if(S0 instanceof Vista){const an=S0.j;S0.lista(s.jj);const v=S0.j.filter(p=>p.rol==="v").length,e=S0.j.length-v;S0.mult={v:v&&v<e?(e/v)**BAL.compensaV:1,e:e&&e<v?(v/e)**BAL.compensaE:1}}
    }else{if(modo==="cliente"||(modo==="menu"&&document.body.dataset.hoja!=="hSala")){if(modo==="cliente")fondo();panel("hSala")}pintaSala(s)}}
};
function pintaSala(s){
  pon("#cod",s.cod);pon("#sMapa",MAPAS[s.mapa].nombre);const h=linea.esHost;
  for(const r of ["v","e"]){const u=$("#l"+r);u.textContent="";const js=s.jug.filter(j=>j.r===r);for(let i=0;i<4;i++){const li=document.createElement("li"),j=js[i];li.textContent=j?j.n+(j.id===linea.yo?" (tú)":"")+(j.id===s.host?" · anfitrión":""):s.relleno?"Bot":"Libre";if(!j)li.className="vac";u.append(li)}const mio=js.some(j=>j.id===linea.yo);const b=$("#u"+r);b.disabled=mio||js.length>=4;b.textContent=mio?"Estás aquí":js.length>=4?"Lleno":"Pasarme aquí"}
  $("#soloHost").hidden=!h;$("#esperaIni").hidden=h;$("#rell").checked=s.relleno;$$("[data-smapa]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.smapa===s.mapa))}
function abreOnline(){pinta();$("#estRed").textContent="Buscando salas abiertas…";linea=linea||new Linea(ui);$("#salas").textContent="";
  linea.mira(pintaSalas).then(()=>setTimeout(()=>{if(!Object.keys(linea.salas||{}).length)$("#estRed").textContent="No hay salas abiertas ahora. Crea la tuya y comparte el código."},1800)).catch(e=>{$("#estRed").textContent="No pudimos conectar ("+e.message+"). El modo solitario funciona sin conexión."})}
function pintaSalas(o){const u=$("#salas");u.textContent="";const l=Object.values(o).sort((a,b)=>(a.v+a.e>=8)-(b.v+b.e>=8)||a.juego-b.juego);$("#estRed").textContent=l.length?"":"No hay salas abiertas ahora. Crea la tuya y comparte el código.";
  for(const s of l){const li=document.createElement("li"),d=document.createElement("div"),a=document.createElement("strong"),p=document.createElement("span"),b=document.createElement("button");a.textContent=s.cod;p.textContent=`${MAPAS[s.mapa].nombre} · Vacas ${s.v}/4 · Espectadores ${s.e}/4 · ${s.host}${s.juego?" · jugando":""}`;b.textContent="Entrar";b.className="bt chico";b.setAttribute("aria-label","Entrar a la sala "+s.cod);b.disabled=s.v+s.e>=8;b.onclick=()=>entrar(s.cod);d.append(a,p);li.append(d,b);u.append(li)}}
let ocup=false;
async function ocupado(b,f){if(ocup)return;ocup=true;b.disabled=true;const t=b.textContent;b.textContent="Conectando…";try{await f()}catch(e){aviso("No se pudo: "+e.message);if(document.body.dataset.hoja==="hOnline")abreOnline()}b.textContent=t;b.disabled=false;ocup=false}
const entrar=c=>ocupado($("#unir"),()=>{linea=linea||new Linea(ui);return linea.entra(c,{nombre:miNombre2(),rol:pref.rol})});
const miNombre2=()=>limpiaNombre(pref.nombre||"Invitado");
$("#crear").onclick=()=>ocupado($("#crear"),()=>linea.crea({nombre:miNombre2(),rol:pref.rol,mapa:pref.mapa,relleno:true}));
$("#fCod").onsubmit=e=>{e.preventDefault();const c=$("#codigo").value.trim().toUpperCase().replace(/[^A-Z0-9]/g,"");if(!/^[A-Z]{3}\d{3}$/.test(c)){aviso("El código tiene 3 letras y 3 números, como ABR420");$("#codigo").focus();return}entrar(c)};
$("#uv").onclick=()=>linea.pideRol("v");$("#ue").onclick=()=>linea.pideRol("e");$("#rell").onchange=e=>{linea.sala.relleno=e.target.checked;linea.cambia()};
$$("[data-smapa]").forEach(b=>b.onclick=()=>{linea.sala.mapa=pref.mapa=b.dataset.smapa;linea.cambia();fondo()});
$("#copiar").onclick=async()=>{const c=linea.sala.cod,t=window.claude?c:`${location.origin}${location.pathname}?sala=${c}`;try{await navigator.clipboard.writeText(t);aviso(window.claude?"Código copiado":"Enlace de la sala copiado")}catch(e){aviso("Tu código es "+c)}};
$("#dejar").onclick=()=>{linea.cierra();partida=-1;panel("hOnline");abreOnline()};
$("#inicia").onclick=()=>{const s=linea.sala,b=bots(4,4,.6),n=r=>s.jug.filter(j=>j.r===r);let l=[];for(const r of ["v","e"]){const q=n(r).map(j=>({id:j.id,nombre:j.n,rol:r}));if(s.relleno)q.push(...b.filter(x=>x.rol===r).slice(q.length));l.push(...q)}
  if(!l.some(q=>q.rol==="v")||!l.some(q=>q.rol==="e")){aviso("Falta gente en un bando. Activa los bots o invita a alguien");return}
  s.jj=l.map(q=>({id:q.id,n:q.nombre,r:q.rol,b:q.bot?1:0}));s.estado="juego";s.part=(s.part||0)+1;monta(nuevoSim(s.mapa,l),linea.yo);entraJuego("host");linea.cambia()};
addEventListener("pagehide",()=>{if(linea&&linea.sala)linea.cierra()});

/* ---------- arranque ---------- */
for(const e of ["pointerdown","pointerup","touchend","click","keydown"])addEventListener(e,()=>{if(pref.sonido)Son.inicia()},{capture:true,passive:true});Son.on=pref.sonido;if(pref.sonido)setTimeout(()=>Son.prepara(),900);
function arranca(){
  escala();ponPad(pad);pintaSon();pinta();fondo();panel("hInicio");document.body.classList.add("listo");requestAnimationFrame(cuadro);
  // la franja legal del sitio va dentro del menú, no debajo del juego
  const f=()=>{const p=$(".pl-legal");if(p)$("#legal").append(p)};f();setTimeout(f,600);
  const q=/[?&]sala=([A-Za-z]{3}\d{3})/.exec(location.search);if(q){panel("hOnline");$("#codigo").value=q[1].toUpperCase();abreOnline();aviso("Escribe tu nombre y toca Unirme para entrar a "+q[1].toUpperCase())}
}
(document.fonts&&document.fonts.load?Promise.race([document.fonts.load(`40px "Lilita One"`),new Promise(o=>setTimeout(o,1800))]):Promise.resolve()).then(arranca,arranca);
