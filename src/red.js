/* ============================================================
   5. EN LÍNEA. El anfitrión simula la partida y reparte el estado.
   - Aviso y encuentro de salas por un "bus" de mensajes:
       · Supabase Realtime (sitio web; no guarda nada en base de datos)
       · la sala del artefacto de Claude, cuando se abre allí
       · BroadcastChannel (?red=local) para probar con dos pestañas
   - La partida viaja directa entre equipos (WebRTC). Si la red no lo
     permite, pasa por el mismo bus a menor frecuencia.
   ============================================================ */
const RED={url:"wss://dfzoqenxvpqkzkuakmli.supabase.co/realtime/v1/websocket",llave:"sb_publishable_G5iw4LT4fX6uzHxmOskAjw_nvNqffbe",prefijo:"vacas-locas-1-",
  hielo:[{urls:"stun:stun.l.google.com:19302"}]};
const nuevoId=()=>{const a=new Uint8Array(6);crypto.getRandomValues(a);return [...a].map(x=>(x%36).toString(36)).join("")};

class BusSupa{
  constructor(){this.hz=8;this.directo=true;this.ch={};this.n=1}
  conecta(){
    return this.pr||(this.pr=new Promise((ok,mal)=>{
      const w=this.w=new WebSocket(`${RED.url}?vsn=1.0.0&apikey=${RED.llave}`),x=setTimeout(()=>{w.close();mal(new Error("sin respuesta"))},9000);
      w.onopen=()=>{clearTimeout(x);this.lat=setInterval(()=>this.env("phoenix","heartbeat",{}),25000);for(const k in this.ch)this.une(k);ok()};
      w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}const c=this.ch[m.topic];if(!c)return;
        if(m.event==="phx_reply"&&m.ref===c.ref){m.payload.status==="ok"?c.ok():c.mal(new Error("canal rechazado"))}
        if(m.event==="broadcast"&&m.payload&&m.payload.payload)c.fn(m.payload.payload)};
      w.onclose=()=>{clearInterval(this.lat);clearTimeout(x);this.pr=null;mal(new Error("sin conexión"));if(Object.keys(this.ch).length)setTimeout(()=>this.conecta().catch(()=>{}),1500)};
    }))}
  env(topic,event,payload,ref){if(this.w&&this.w.readyState===1)this.w.send(JSON.stringify({topic,event,payload,ref:ref||String(this.n++),join_ref:this.ch[topic]&&this.ch[topic].ref}))}
  une(k){const c=this.ch[k];c.ref=String(this.n++);this.env(k,"phx_join",{config:{broadcast:{self:false,ack:false},presence:{key:""},postgres_changes:[],private:false}},c.ref)}
  async abre(nombre,fn){const k="realtime:"+RED.prefijo+nombre;await this.conecta();
    await new Promise((ok,mal)=>{this.ch[k]={fn,ok,mal};this.une(k);setTimeout(()=>mal(new Error("canal sin respuesta")),8000)});
    return {envia:m=>this.env(k,"broadcast",{type:"broadcast",event:"m",payload:m}),cierra:()=>{if(!this.ch[k])return;this.env(k,"phx_leave",{});delete this.ch[k];if(!Object.keys(this.ch).length&&this.w)this.w.close()}}}
}
class BusClaude{
  constructor(sala){this.r=sala;this.hz=10;this.directo=false}
  async abre(nombre,fn){const s=await this.r.join(nombre.toLowerCase());const q=s.on("m",m=>{if(!m.sameTab&&m.data)fn(m.data)});
    return {envia:m=>s.emit("m",m).catch(e=>{if(e&&e.code==="not_permitted")aviso("Para jugar en línea aquí necesitas permiso de colaborador")}),cierra:()=>{q();s.leave().catch(()=>{})}}}
}
class BusLocal{
  constructor(){this.hz=15;this.directo=!/rtc=0/.test(location.search)}
  async abre(nombre,fn){const b=new BroadcastChannel(RED.prefijo+nombre);b.onmessage=e=>fn(JSON.parse(e.data));return {envia:m=>b.postMessage(JSON.stringify(m)),cierra:()=>b.close()}}
}
let _bus=null;
async function dameBus(){
  if(_bus)return _bus;
  if(/red=local/.test(location.search))return _bus=new BusLocal;
  if(window.claude&&claude.use){const r=await Promise.race([claude.use("room"),new Promise(o=>setTimeout(()=>o(null),15000))]).catch(()=>null);if(!r)throw new Error("esta vista no permite salas");return _bus=new BusClaude(r)}
  return _bus=new BusSupa;
}
const limpiaNombre=s=>String(s==null?"":s).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g,"").trim().slice(0,12)||"Invitado";
const num=(v,a,b,d=0)=>typeof v==="number"&&isFinite(v)?lim(v,a,b):d;

async function ofertaLista(pc){if(pc.iceGatheringState==="complete")return;await Promise.race([new Promise(o=>{pc.onicegatheringstatechange=()=>pc.iceGatheringState==="complete"&&o()}),new Promise(o=>setTimeout(o,1800))])}

class Linea{
  constructor(ui){this.ui=ui;this.yo=nuevoId();this.sala=null;this.esHost=false;this.ts=[]}
  cada(ms,f){this.ts.push(setInterval(f,ms))}
  /* ---- explorador ---- */
  async mira(fn){this.dejaMirar();const b=await dameBus();this.salas={};this._f=fn;const v=this._mv=Symbol();
    const c=await b.abre("lobby",m=>{if(m.t==="aviso"&&/^[A-Z]{3}\d{3}$/.test(m.cod)){this.salas[m.cod]={cod:m.cod,mapa:MAPAS[m.mapa]?m.mapa:"parque",v:num(m.v,0,4),e:num(m.e,0,4),host:limpiaNombre(m.host),juego:!!m.juego,h:Date.now()};fn(this.salas)}
      if(m.t==="fuera"){delete this.salas[m.cod];fn(this.salas)}});
    if(this._mv!==v){c.cierra();return}this.cl=c;c.envia({t:"lista"});
    this.tl=setInterval(()=>{for(const k in this.salas)if(Date.now()-this.salas[k].h>11000)delete this.salas[k];fn(this.salas)},2000)}
  dejaMirar(){this._mv=null;clearInterval(this.tl);if(this.cl){this.cl.cierra();this.cl=null}}
  /* ---- anfitrión ---- */
  async crea({nombre,rol,mapa,relleno}){
    this.dejaMirar();const b=this.bus=await dameBus();const L="ABCDEFGHJKLMNPRSTUVXYZ";const cod=Math.random()<.25?"ABR"+(100+Math.random()*900|0):elige(L)+elige(L)+elige(L)+(100+Math.random()*900|0);
    this.esHost=true;this.con={};this.seq=0;
    this.sala={cod,mapa,relleno,estado:"sala",part:0,host:this.yo,jug:[{id:this.yo,n:nombre,r:rol}],jj:null};
    this.c=await b.abre("sala-"+cod,m=>this.enHost(m));
    const l=this.cl=await b.abre("lobby",m=>{if(m.t==="lista")setTimeout(()=>this.anuncia(),Math.random()*400)});
    this.anuncia();this.cada(3500,()=>this.anuncia());this.cada(2500,()=>this.difunde());
    this.cada(2000,()=>{for(const id in this.con)if(Date.now()-this.con[id].h>9000)this.saca(id,true)});
    this.ui.sala(this.sala)}
  cuenta(r){return this.sala.jug.filter(j=>j.r===r).length}
  anuncia(){const s=this.sala;if(s&&this.cl)this.cl.envia({t:"aviso",cod:s.cod,mapa:s.mapa,v:this.cuenta("v"),e:this.cuenta("e"),host:s.jug[0].n,juego:s.estado==="juego"})}
  difunde(){if(this.sala&&this.c)this.c.envia({t:"sala",de:this.yo,s:this.sala})}
  cambia(){this.difunde();this.anuncia();this.ui.sala(this.sala)}
  enHost(m){
    if(!m||typeof m.id!=="string"||!/^[a-z0-9]{6}$/.test(m.id)||m.id===this.yo)return;const s=this.sala,id=m.id;if(!s)return;
    if(this.con[id])this.con[id].h=Date.now();
    if(m.t==="entrar"){
      if(!s.jug.some(j=>j.id===id)){
        if(s.jug.length>=8){this.c.envia({t:"no",a:id,de:this.yo,m:"La sala ya tiene sus 8 cupos llenos"});return}
        let r=m.rol==="v"?"v":"e";if(this.cuenta(r)>=4)r=r==="v"?"e":"v";const n=limpiaNombre(m.n);
        if(s.estado==="juego"){let b=s.jj.find(j=>j.b&&j.r===r)||s.jj.find(j=>j.b);if(!b){this.c.envia({t:"no",a:id,de:this.yo,m:"La partida ya empezó. Intenta en un par de minutos"});return}
          r=b.r;this.ui.releva(b.id,id,n);b.id=id;b.n=n;b.b=0}
        s.jug.push({id,n,r});this.con[id]={h:Date.now(),np:-1,ns:-1};this.ui.mensaje(n+" entró a la sala")}
      this.cambia()}
    else if(!this.con[id])return;
    else if(m.t==="rol"){const j=s.jug.find(j=>j.id===id),r=m.rol==="v"?"v":"e";if(s.estado==="sala"&&j.r!==r&&this.cuenta(r)<4){j.r=r;this.cambia()}}
    else if(m.t==="sale")this.saca(id);
    else if(m.t==="i")this.entrada(id,m);
    else if(m.t==="rele"&&!this.con[id].c){const k=this.con[id];k.c={envia(){},cierra(){}};this.bus.abre(`sala-${s.cod}-${id}`,q=>{if(q&&q.t==="i"){k.h=Date.now();this.entrada(id,q)}}).then(c=>k.c=c,()=>k.c=null)}
    else if(m.t==="rtc"&&m.d)this.responde(id,m.d)}
  entrada(id,m){const k=this.con[id];if(!k)return;const p=num(m.p,0,1e9),s=num(m.s,0,1e9);const q={mx:num(m.x,-1,1),my:num(m.y,-1,1),a:m.a?2:1,p:k.np>=0&&p>k.np,s:k.ns>=0&&s>k.ns};k.np=Math.max(k.np,p);k.ns=Math.max(k.ns,s);this.ui.entrada(id,q)}
  async responde(id,d){const k=this.con[id];if(!k||!window.RTCPeerConnection)return;try{if(k.pc)k.pc.close();const pc=k.pc=new RTCPeerConnection({iceServers:RED.hielo});
    pc.ondatachannel=e=>{const c=e.channel;c.onopen=()=>{k.dc=c};c.onclose=()=>{if(k.dc===c)k.dc=null};if(c.readyState==="open")k.dc=c;c.onmessage=v=>{k.h=Date.now();try{const q=JSON.parse(v.data);if(q.t==="i")this.entrada(id,q)}catch(_){}}};
    await pc.setRemoteDescription(d);await pc.setLocalDescription(await pc.createAnswer());await ofertaLista(pc);this.c.envia({t:"rtc",a:id,de:this.yo,d:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}})}catch(e){console.warn("RTC",e.message)}}
  saca(id,mudo){const k=this.con[id],s=this.sala;if(!k)return;delete this.con[id];if(k.pc)k.pc.close();if(k.c)k.c.cierra();const j=s.jug.find(j=>j.id===id);s.jug=s.jug.filter(j=>j.id!==id);
    if(s.jj){const q=s.jj.find(j=>j.id===id);if(q){q.b=1;this.ui.seFue(id)}}if(j)this.ui.mensaje(j.n+(mudo?" perdió la conexión":" salió de la sala"));this.cambia()}
  /* reparte el estado: directo a quien tenga WebRTC; por el bus al resto */
  reparte(snap,ahora){
    const ks=Object.values(this.con);if(!ks.length)return;let bus=false,tx=null;
    if(ahora-(this.uR||0)>=1000/20-3){this.uR=ahora;for(const k of ks)if(k.dc&&k.dc.readyState==="open"){if(!tx)tx=JSON.stringify({t:"s",de:this.yo,q:++this.seq,...snap()});if(k.dc.bufferedAmount<60000)k.dc.send(tx)}}
    for(const k of ks)if(!(k.dc&&k.dc.readyState==="open"))bus=true;
    if(bus&&ahora-(this.uB||0)>=1000/this.bus.hz){this.uB=ahora;this.c.envia({t:"s",de:this.yo,q:++this.seq,...snap()})}}
  /* ---- invitado ---- */
  async entra(cod,{nombre,rol}){
    this.dejaMirar();const b=this.bus=await dameBus();this.esHost=false;this.uq=-1;this.uh=Date.now();this.np=0;this.ns=0;
    this.c=await b.abre("sala-"+cod,m=>this.enCliente(m));this.cod=cod;
    const pide=()=>this.c&&this.c.envia({t:"entrar",id:this.yo,n:nombre,rol});pide();
    await new Promise((ok,mal)=>{this._ok=ok;let n=0;const t=setInterval(()=>{if(this.sala)return clearInterval(t);if(++n>5){clearInterval(t);mal(new Error("no encontramos la sala "+cod))}else pide()},1100);this._mal=e=>{clearInterval(t);mal(e)}}).catch(e=>{this.cierra(true);throw e});
    this.cada(2500,()=>{this.c&&this.c.envia({t:"lat",id:this.yo});if(Date.now()-this.uh>11000)this.ui.caida("Se perdió la conexión con el anfitrión")});
    if(b.directo&&window.RTCPeerConnection)this.ofrece();else this.rele();
    this.trr=setTimeout(()=>{if(!(this.dc&&this.dc.readyState==="open"))this.rele()},5500)}
  async ofrece(){try{const pc=this.pc=new RTCPeerConnection({iceServers:RED.hielo});const c=this.dc=pc.createDataChannel("j",{ordered:false,maxRetransmits:0});c.onmessage=e=>{try{this.enCliente(JSON.parse(e.data))}catch(_){}};c.onclose=()=>{if(this.sala)this.rele()};
    await pc.setLocalDescription(await pc.createOffer());await ofertaLista(pc);if(this.c)this.c.envia({t:"rtc",id:this.yo,d:{type:pc.localDescription.type,sdp:pc.localDescription.sdp}})}catch(e){this.rele()}}
  rele(){if(this.cr||!this.c)return;this.cr={envia(){},cierra(){}};this.bus.abre(`sala-${this.cod}-${this.yo}`,()=>{}).then(c=>{this.cr=c;if(this.c)this.c.envia({t:"rele",id:this.yo})},()=>this.cr=null)}
  enCliente(m){
    if(!m||m.id||(this.sala&&m.de!==this.sala.host))return;this.uh=Date.now();
    if(m.t==="sala"&&m.s&&Array.isArray(m.s.jug)){const s=m.s;s.cod=this.cod;s.mapa=MAPAS[s.mapa]?s.mapa:"parque";s.host=m.de;for(const j of [...s.jug,...(s.jj||[])]){j.n=limpiaNombre(j.n);j.r=j.r==="v"?"v":"e";j.id=String(j.id)}s.jug=s.jug.slice(0,8);if(s.jj)s.jj=s.jj.slice(0,8);
      if(!s.jug.some(j=>j.id===this.yo)){if(this.sala)this.ui.caida("Saliste de la sala");return}
      const n=!this.sala;this.sala=s;if(n&&this._ok)this._ok();this.ui.sala(s)}
    else if(m.t==="no"&&m.a===this.yo&&this._mal)this._mal(new Error(String(m.m).slice(0,90)));
    else if(m.t==="rtc"&&m.a===this.yo&&this.pc&&this.pc.signalingState==="have-local-offer")this.pc.setRemoteDescription(m.d).catch(()=>this.rele());
    else if(m.t==="s"&&m.q>this.uq){this.uq=m.q;this.ui.estado(m)}
    else if(m.t==="cierra")this.ui.caida("El anfitrión cerró la sala")}
  manda(e,ahora){ // entradas del invitado: al cambiar, y un latido cada 250 ms
    if(e.p)this.np++;if(e.s)this.ns++;const d=this.dc&&this.dc.readyState==="open",x=Math.round(e.mx*50)/50,y=Math.round(e.my*50)/50,k=x+","+y+","+this.np+","+this.ns;const min=d?33:1000/7;
    if((k!==this.uk&&ahora-(this.ui_||0)>min)||ahora-(this.ui_||0)>250){this.uk=k;this.ui_=ahora;const m={t:"i",id:this.yo,x,y,p:this.np,s:this.ns,a:e.a};if(d)this.dc.send(JSON.stringify(m));else if(this.cr)this.cr.envia(m)}}
  pideRol(r){if(this.esHost){const j=this.sala.jug[0];if(j.r!==r&&this.cuenta(r)<4){j.r=r;this.cambia()}}else this.c.envia({t:"rol",id:this.yo,rol:r})}
  cierra(callado){
    this.ts.forEach(clearInterval);this.ts=[];clearTimeout(this.trr);
    if(this.c&&!callado)try{this.c.envia(this.esHost?{t:"cierra",de:this.yo}:{t:"sale",id:this.yo})}catch(_){}
    if(this.esHost&&this.cl&&this.sala)this.cl.envia({t:"fuera",cod:this.sala.cod});
    for(const k of Object.values(this.con||{})){if(k.pc)k.pc.close();if(k.c)k.c.cierra()}this.con={};
    const c=this.c,r=this.cr,l=this.cl;this.sala=null;this.c=this.cr=this.cl=null;if(this.pc){this.pc.close();this.pc=null;this.dc=null}
    setTimeout(()=>{c&&c.cierra();r&&r.cierra();l&&l.cierra()},250);this.esHost=false}
}

/* Vista del invitado: mismos campos que Sim, alimentada por el anfitrión */
const foto=s=>({T:+s.t.toFixed(2),F:s.fase,P:+s.previa.toFixed(2),L:s.lider,
  j:s.j.map(p=>[p.id,Math.round(p.x),Math.round(p.y),+p.dir.toFixed(2),Math.round(p.vx),Math.round(p.vy),p.pts,p.combo,p.racha,...["cd1","cd2","dash","toreo","boost","invul","atur"].map(k=>+p[k].toFixed(2)),p.quemas,p.premios,p.oles,p.quemado,p.cham]),
  g:s.g.map(o=>[o.id,o.k,o.x,o.y]),c:s.c.map(c=>[c.id,Math.round(c.x),Math.round(c.y),+c.a.toFixed(2),Math.round(c.vel)]),
  d:[Math.round(s.perro.x),Math.round(s.perro.y),+s.perro.dir.toFixed(2),Math.round(s.perro.vx),Math.round(s.perro.vy)],
  e:s.evs.filter(e=>s.hh-e.h<.7||e.tipo==="fin")});
class Vista{
  constructor(sala,yo){this.m=MAPAS[sala.mapa];this.yo=yo;this.j=[];this.g=[];this.c=[];this.evs=[];this.t=DUR;this.previa=3.6;this.fase="previa";this.lider=null;this.perro={x:1000,y:1300,dir:0,vx:0,vy:0};this.mult={v:1,e:1};this.lista(sala.jj);this.lat=0}
  lista(jj){const nv={v:0,e:0},an=this.j;this.j=jj.map(q=>{const c=nv[q.r]++,p=an.find(p=>p.rol===q.r&&p.c===c);if(p&&p.id===q.id){p.nombre=q.n;return p}const s=(q.r==="v"?this.m.vacas:this.m.esp)[c%4];return {id:q.id,nombre:q.n,rol:q.r,c,x:s[0],y:s[1],dir:0,vx:0,vy:0,mx:0,my:0,pts:0,combo:0,racha:0,cd1:0,cd2:0,dash:0,toreo:0,boost:0,invul:0,atur:0,quemas:0,premios:0,oles:0,quemado:0,cham:0,...(p?{x:p.x,y:p.y,pts:p.pts}:{})}})}
  total(r){let s=0;for(const p of this.j)if(p.rol===r)s+=p.pts;return s}
  recibe(m){
    if(!Array.isArray(m.j))return;this.t=num(m.T,0,DUR);this.fase=["previa","juego","fin"].includes(m.F)?m.F:"juego";this.previa=num(m.P,-1,5);this.lider=m.L;this.ed=0;
    const K=["pts","combo","racha","cd1","cd2","dash","toreo","boost","invul","atur","quemas","premios","oles","quemado","cham"];
    for(const a of m.j){const p=this.j.find(p=>p.id===a[0]);if(!p)continue;p.tx=num(a[1],0,ANCHO);p.ty=num(a[2],0,ALTO);p.td=num(a[3],-1e4,1e4);p.tvx=num(a[4],-900,900);p.tvy=num(a[5],-900,900);K.forEach((k,i)=>p[k]=num(a[6+i],0,1e6))}
    this.g=(m.g||[]).slice(0,12).map(a=>({id:a[0],k:num(a[1],0,3)|0,x:num(a[2],0,ANCHO),y:num(a[3],0,ALTO)}));
    this.c=(m.c||[]).slice(0,30).map(a=>{const o=this.c.find(c=>c.id===a[0]);return {id:a[0],x:num(a[1],0,ANCHO),y:num(a[2],0,ALTO),a:num(a[3],-1e4,1e4),vel:num(a[4],0,900),ox:o?o.x-a[1]:0,oy:o?o.y-a[2]:0}});
    for(const c of this.c){c.x+=c.ox;c.y+=c.oy}
    if(m.d){const d=this.perro;d.tx=num(m.d[0],0,ANCHO);d.ty=num(m.d[1],0,ALTO);d.dir=num(m.d[2],-1e4,1e4);d.vx=num(m.d[3],-900,900);d.vy=num(m.d[4],-900,900)}
    this.evs=(m.e||[]).slice(0,40).filter(e=>e&&typeof e.n==="number")}
  paso(dt){
    this.ed=(this.ed||0)+dt;if(this.fase==="juego")this.t=Math.max(0,this.t-dt);if(this.fase==="previa")this.previa-=dt;
    for(const p of this.j){for(const k of ["cd1","cd2","dash","toreo","boost","invul","atur"])if(p[k]>0)p[k]=Math.max(0,p[k]-dt);if(p.tx==null)continue;const mio=p.id===this.yo,e=Math.min(.25,this.ed);
      if(mio&&this.fase==="juego"){mover(this.m,p,dt);const ax=p.tx+p.tvx*(e+.06),ay=p.ty+p.tvy*(e+.06),d=Math.hypot(ax-p.x,ay-p.y),k=d>170?1:1-Math.exp(-(d>60?7:2.6)*dt);p.x+=(ax-p.x)*k;p.y+=(ay-p.y)*k}
      else{const ax=p.tx+p.tvx*e,ay=p.ty+p.tvy*e,d=Math.hypot(ax-p.x,ay-p.y),k=d>260?1:1-Math.exp(-13*dt);p.x+=(ax-p.x)*k;p.y+=(ay-p.y)*k;p.vx=p.tvx;p.vy=p.tvy;p.dir=p.td}}
    for(const c of this.c){c.x=lim(c.x+Math.cos(c.a)*c.vel*dt,0,ANCHO);c.y=lim(c.y+Math.sin(c.a)*c.vel*dt,0,ALTO)}
    const d=this.perro;if(d.tx!=null){d.tx+=d.vx*dt;d.ty+=d.vy*dt;d.x+=(d.tx-d.x)*Math.min(1,dt*9);d.y+=(d.ty-d.y)*Math.min(1,dt*9)}
  }
}
