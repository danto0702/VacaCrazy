/* ============================================================
   4. SONIDO PROCEDURAL (Tone.js). Se descarga con el primer toque.
   ============================================================ */
const Son={on:true,listo:false,cargando:false,mus:null,
  gesto:false,
  /* Se llama en cada gesto. El iPhone solo da permiso dentro del propio gesto: por eso Tone ya debe estar cargado (prepara) y aquí no se espera nada. */
  inicia(){
    this.gesto=true;this.despierta();
    if(this.listo){if(!this.tocando){this.tocando=true;this.toca()}return Promise.resolve()}
    return this.prepara().then(()=>{if(!this.listo)return;this.despierta();if(!this.tocando){this.tocando=true;this.toca()}});
  },
  prepara(){return this.pre||(this.pre=(async()=>{
    try{await cargaLib("tone@14.8.49/build/Tone.js","sha384-c6Uo4N9c3SOEigMVzP6IshUG1wQ5uMp3xeoQFiHWAQ86joWdgyajkvopySyKy/Z6");this.arma();this.listo=true;this.silencio(!this.on)}
    catch(e){console.warn("Sin sonido:",e.message);this.pre=null}})())},
  /* El navegador puede volver a dormir el sonido (llamada, otra app); se reintenta en cada gesto y nunca se espera la respuesta. */
  despierta(){
    this.sesion();if(window.Tone&&Tone.context.state!=="running")try{Promise.resolve(Tone.context.resume()).catch(()=>{})}catch(e){}},
  /* En iPhone el interruptor de silencio apaga el audio web. Se pide sesión de reproducción, como la de un video;
     en iOS anteriores se logra igual con un audio mudo en bucle. El botón de sonido del juego sigue mandando. */
  sesion(){
    if(!this.on)return;try{if(navigator.audioSession){if(navigator.audioSession.type!=="playback")navigator.audioSession.type="playback";return}}catch(e){}
    if(!/iP(hone|ad|od)/.test(navigator.userAgent)&&!(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1))return;
    if(!this.mudo){const n=4000,v=new DataView(new ArrayBuffer(44+n)),t=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));t(0,"RIFF");v.setUint32(4,36+n,true);t(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,"data");v.setUint32(40,n,true);for(let i=0;i<n;i++)v.setUint8(44+i,128);
      const a=this.mudo=document.createElement("audio");a.loop=true;a.setAttribute("playsinline","");a.src=URL.createObjectURL(new Blob([v.buffer],{type:"audio/wav"}))}
    if(this.mudo.paused){const q=this.mudo.play();if(q)q.catch(()=>{})}},
  /* al salir de la página no debe quedar música sonando */
  oculta(x){
    if(x){if(this.mudo)this.mudo.pause();if(this.listo)try{Tone.context.rawContext.suspend().catch(()=>{})}catch(e){}}else if(this.gesto&&this.on)this.despierta()},
  silencio(m){this.on=!m;if(this.listo)Tone.Destination.mute=m;if(m&&this.mudo)this.mudo.pause()},
  arma(){
    const M=this.M=new Tone.Gain(.5).toDestination(),F=this.F=new Tone.Gain(.8).toDestination();
    // efectos
    const S=this.S={};
    S.silb=new Tone.Synth({oscillator:{type:"sine"},envelope:{attack:.005,decay:.25,sustain:.1,release:.1}}).connect(F);S.silb.volume.value=-13;
    const fx=new Tone.Filter(3200,"bandpass").connect(F);S.chis=new Tone.NoiseSynth({noise:{type:"white"},envelope:{attack:.003,decay:.22,sustain:0}}).connect(fx);S.chis.volume.value=-9;
    S.golpe=new Tone.MembraneSynth({pitchDecay:.09,octaves:6,envelope:{attack:.001,decay:.4,sustain:0}}).connect(F);S.golpe.volume.value=-3;
    const fb=new Tone.Filter(900,"lowpass").connect(F);S.fuego=new Tone.NoiseSynth({noise:{type:"brown"},envelope:{attack:.02,decay:.5,sustain:0}}).connect(fb);S.fuego.volume.value=2;
    S.camp=new Tone.PolySynth(Tone.Synth,{oscillator:{type:"triangle"},envelope:{attack:.004,decay:.18,sustain:.12,release:.25}}).connect(F);S.camp.volume.value=-10;
    S.guau=new Tone.Synth({oscillator:{type:"sawtooth"},envelope:{attack:.006,decay:.09,sustain:0,release:.03}}).connect(new Tone.Filter(1100,"bandpass").connect(F));S.guau.volume.value=-9;
  },
  /* La banda ya viene grabada (vacas_locas_lib/*.mp3, hecha con Papayera). Si falta el archivo, se fabrica aquí mismo.
     En el menú alternan fandango y porro; en la partida suena «Candela», el frenético. */
  listas:{menu:["fandango","porro"],juego:["candela"]},pistas:{},amb:"menu",turno:0,
  async toca(){
    for(let k=0;k<4;k++){ // primero lo que hace falta ya; lo demás, con calma
      const f=[...this.listas[this.amb],...this.listas.juego,...this.listas.menu].find(n=>!(n in this.pistas));if(!f)break;this.pistas[f]=null;
      try{const p=new Tone.Player(new Tone.ToneAudioBuffer(await this.pista(f))).connect(this.M);p.fadeOut=.12;this.pistas[f]=p;if(!this.mus||(this.listas[this.amb].includes(f)&&!this.listas[this.amb].includes(this.suena)))this.sigue()}catch(e){console.warn("Sin papayera:",e.message)}
      await new Promise(r=>setTimeout(r,1200));
    }
  },
  async pista(n){
    try{const q=await fetch(`vacas_locas_lib/${n}.mp3`);if(!q.ok)throw 0;const d=await q.arrayBuffer();return await new Promise((ok,mal)=>{const p=Tone.context.rawContext.decodeAudioData(d,ok,mal);if(p&&p.then)p.then(ok,mal)})}
    catch(e){return Papayera.graba(n)}
  },
  sigue(){
    const l=this.listas[this.amb].filter(n=>this.pistas[n]),n=l.length?l[this.turno++%l.length]:Object.keys(this.pistas).find(n=>this.pistas[n]);if(!n)return;
    if(this.mus){this.mus.onstop=()=>{};this.mus.stop()}
    const p=this.mus=this.pistas[n];this.suena=n;p.playbackRate=this.vel||1;p.onstop=()=>{if(this.mus===p)this.sigue()};p.start("+0.03");
  },
  ambiente(a){if(this.amb===a)return;this.amb=a;this.turno=0;if(this.mus)this.sigue()},
  apuro(x){const v=x?1.12:1;if(this.vel===v)return;this.vel=v;if(this.mus)this.mus.playbackRate=v},
  volMus(v){if(this.listo)this.M.gain.rampTo(v,.4)},
  /* f = fuerza 0–1 según la distancia */
  fx(n,f=1){
    if(!this.listo||!this.on||f<.06)return;const S=this.S,t=Tone.now()+.005;f=Math.min(1,f);
    try{
      if(n==="tiro"){S.silb.triggerAttackRelease("A6",.26,t,f*.7);S.silb.frequency.setValueAtTime(1900,t);S.silb.frequency.exponentialRampToValueAtTime(620,t+.3);S.chis.triggerAttackRelease(.16,t,f*.8)}
      if(n==="pum")S.chis.triggerAttackRelease(.05,t,f*.5);
      if(n==="quema"){S.golpe.triggerAttackRelease("E1",.3,t,f);S.fuego.triggerAttackRelease(.4,t,f)}
      if(n==="cham")S.golpe.triggerAttackRelease("A2",.1,t,f*.5);
      if(n==="premio")S.camp.triggerAttackRelease(["E5","G5","C6"],.1,t,f*.7);
      if(n==="estrella"){["C5","E5","G5","C6"].forEach((k,i)=>S.camp.triggerAttackRelease(k,.12,t+i*.06,f*.8))}
      if(n==="ole"){["G5","B5","D6"].forEach((k,i)=>S.camp.triggerAttackRelease(k,.14,t+i*.07,f))}
      if(n==="toreo")S.chis.triggerAttackRelease(.12,t,f*.35);
      if(n==="dash"){S.fuego.triggerAttackRelease(.35,t,f);S.chis.triggerAttackRelease(.2,t,f*.5)}
      if(n==="guau"){S.guau.triggerAttackRelease("E4",.07,t,f);S.guau.triggerAttackRelease("D4",.08,t+.14,f)}
      if(n==="cuenta")S.camp.triggerAttackRelease("G5",.1,t,.7);
      if(n==="ya")S.camp.triggerAttackRelease(["C5","G5","C6"],.4,t,.9);
      if(n==="fin"){["C5","E5","G5","E5","G5","C6"].forEach((k,i)=>S.camp.triggerAttackRelease(k,.22,t+i*.13,.9))}
      if(n==="ui")S.camp.triggerAttackRelease("C6",.05,t,.35);
    }catch(e){}
  }
};

/* Papayera sintetizada nota por nota: dos trompetas, dos clarinetes, bombardino, tuba, bombo con madera, redoblante y platillos.
   Los tres temas son originales de este juego. */
const Papayera={
  temas:{
    // el frenético de las partidas: tonalidad menor, semicorcheas corridas y golpes secos; melodía original
    candela:{paso:.103,n:16,furia:1,forma:"ABCADBCD",
      A:{ac:"Am Am E E E E Am Am",lid:"T",mel:["A5 1 G#5 1 A5 1 C6 2 A5 1 E5 2 A5 1 G#5 1 A5 1 C6 2 A5 1 E5 2", "E5 1 F5 1 E5 1 D#5 1 E5 2 C5 2 A4 4 - 4", "G#5 1 F5 1 G#5 1 B5 2 G#5 1 E5 2 G#5 1 F5 1 G#5 1 B5 2 G#5 1 E5 2", "E5 1 F5 1 E5 1 D5 1 C5 2 B4 2 G#4 4 - 4", "B5 1 A5 1 B5 1 D6 2 B5 1 G#5 2 B5 1 A5 1 B5 1 D6 2 B5 1 G#5 2", "F5 1 E5 1 F5 1 G#5 1 F5 2 D5 2 B4 4 - 4", "C6 2 B5 1 A5 1 G#5 2 A5 2 E5 2 F5 1 E5 1 D5 2 C5 2", "B4 1 C5 1 D5 1 B4 1 A4 2 - 2 A5 2 - 6"],
        res:["", "- 8 A3 1 C4 1 E4 2 C4 1 E4 1 A4 2", "", "- 8 E3 1 G#3 1 B3 2 G#3 1 B3 1 D4 2", "", "- 8 G#3 1 B3 1 D4 2 B3 1 D4 1 F4 2", "", ""]},
      B:{ac:"Dm Dm Am Am E E Am A",lid:"TK",mel:["D5 2 F5 2 A5 2 F5 2 D6 3 A5 3 F5 2", "A5 1 A5 1 A5 1 G5 1 F5 2 D5 2 - 2 A5 2 G#5 2 A5 2", "C5 2 E5 2 A5 2 E5 2 C6 3 A5 3 E5 2", "E5 1 E5 1 E5 1 D5 1 C5 2 A4 2 - 2 E5 2 D#5 2 E5 2", "B4 2 D5 2 G#5 2 E5 2 B5 3 G#5 3 D5 2", "D5 1 D5 1 D5 1 C5 1 B4 2 G#4 2 - 2 B4 2 C5 2 D5 2", "E5 3 C5 3 A4 2 C5 3 E5 3 A5 2", "C#6 3 B5 3 A5 2 G5 2 F5 2 E5 2 C#5 2"],
        res:["", "- 8 D4 1 A3 1 D4 1 F4 1 A4 2 F4 2", "", "- 8 C4 1 A3 1 C4 1 E4 1 A4 2 E4 2", "", "- 8 B3 1 G#3 1 B3 1 D4 1 E4 2 D4 2", "", ""]},
      C:{ac:"Am E E Am Am Dm E Am",lid:"K",boza:1,mel:["A5 1 B5 1 C6 1 B5 1 A5 1 G#5 1 A5 1 E5 1 A5 1 B5 1 C6 1 B5 1 A5 1 G#5 1 A5 1 E5 1", "G#5 1 A5 1 B5 1 A5 1 G#5 1 F5 1 E5 1 D5 1 E5 2 G#5 2 B5 2 - 2", "B5 1 C6 1 D6 1 C6 1 B5 1 A5 1 G#5 1 F5 1 B5 1 C6 1 D6 1 C6 1 B5 1 A5 1 G#5 1 F5 1", "E5 1 F5 1 E5 1 D5 1 C5 1 D5 1 C5 1 B4 1 A4 2 E5 2 A5 2 - 2", "C6 1 C6 1 - 1 C6 1 B5 1 A5 1 G#5 1 A5 1 E6 1 E6 1 - 1 E6 1 D6 1 C6 1 B5 1 A5 1", "D6 1 C6 1 A5 1 F5 1 A5 1 F5 1 D5 1 F5 1 A5 2 D6 2 F6 2 - 2", "E6 1 D6 1 B5 1 G#5 1 B5 1 G#5 1 F5 1 D5 1 E5 1 F5 1 G#5 1 B5 1 D6 1 B5 1 G#5 1 E5 1", "A5 2 - 2 A5 2 - 2 A5 2 - 6"],
        res:["A3 1 - 2 A3 1 - 2 E3 2 - 4 E3 1 E3 1 A3 2", "E3 1 - 2 E3 1 - 2 B3 2 - 4 B3 1 B3 1 E3 2", "E3 1 - 2 E3 1 - 2 B3 2 - 4 B3 1 B3 1 E3 2", "A3 1 - 2 A3 1 - 2 E3 2 - 4 E3 1 E3 1 A3 2", "A3 1 - 2 A3 1 - 2 E3 2 - 4 E3 1 E3 1 A3 2", "D4 1 - 2 D4 1 - 2 A3 2 - 4 A3 1 A3 1 D4 2", "E3 1 - 2 E3 1 - 2 B3 2 - 4 B3 1 B3 1 E3 2", "A3 2 - 2 A3 2 - 2 A3 2 - 6"]},
      D:{ac:"Am G F E Am G F E",lid:"TK",mel:["A5 2 A5 1 A5 1 - 2 A5 2 C6 2 A5 1 A5 1 - 2 C6 2", "B5 2 G5 1 G5 1 - 2 G5 2 B5 2 G5 1 G5 1 - 2 B5 2", "A5 2 F5 1 F5 1 - 2 F5 2 A5 2 F5 1 F5 1 - 2 A5 2", "G#5 1 F5 1 E5 1 F5 1 G#5 1 B5 1 D6 1 B5 1 E6 4 - 4", "E6 3 C6 3 A5 2 E6 3 C6 3 A5 2", "D6 3 B5 3 G5 2 D6 3 B5 3 G5 2", "C6 3 A5 3 F5 2 C6 3 A5 3 F5 2", "B5 1 B5 1 B5 1 B5 1 G#5 1 G#5 1 G#5 1 G#5 1 E5 2 - 2 E5 2 - 2"],
        res:["", "", "", "- 8 E4 1 D4 1 B3 1 G#3 1 E3 2 G#3 2", "", "", "", ""]}},
    porro:{paso:.142,n:16,forma:"ABCAD",
      A:{ac:"C G G C C F G C",lid:"T",mel:["G4 2 C5 2 E5 2 G5 4 E5 2 C5 4","D5 2 F5 2 D5 2 B4 4 G4 2 - 4","D5 2 F5 2 A5 2 G5 4 F5 2 D5 4","E5 2 G5 2 E5 2 C5 4 - 6","E5 2 E5 2 G5 2 C6 4 G5 2 E5 4","F5 2 A5 2 F5 2 C5 4 A4 2 - 4","D5 2 G5 2 F5 2 D5 4 B4 2 D5 2 F5 2","E5 3 D5 3 C5 4 - 6"],
        res:["","- 10 G3 2 B3 2 D4 2","","- 10 E4 2 D4 2 C4 2","","- 10 A3 2 C4 2 F4 2","","- 8 C4 2 E4 2 G4 2 E4 2"]},
      B:{ac:"A D G C A D G C",lid:"TK",mel:["A5 4 G5 2 E5 4 C#5 2 E5 4","F5 4 E5 2 D5 4 A4 2 - 4","G5 4 F5 2 D5 4 B4 2 D5 4","E5 2 F5 2 E5 2 C5 4 G4 2 - 4","A5 2 A5 2 G5 2 E5 4 C#5 2 E5 4","F5 2 F5 2 E5 2 D5 4 A4 2 - 4","G5 2 A5 2 B5 2 G5 4 F5 2 D5 4","C6 3 G5 3 C5 4 - 6"],
        res:["","- 8 D4 2 F4 2 A4 2 F4 2","","- 8 C4 2 E4 2 G4 2 E4 2","","- 8 D4 2 F4 2 A4 2 F4 2","","- 8 G3 2 B3 2 C4 4"]},
      // bozá: mandan los clarinetes, el bombo pasa a la madera y el bombardino contesta
      C:{ac:"C G G C C G G C",lid:"K",boza:1,mel:["- 2 G5 1 G5 1 E5 2 G5 2 - 2 C6 2 G5 2 E5 2","- 2 F5 1 F5 1 D5 2 F5 2 - 2 B5 2 G5 2 F5 2","- 2 F5 1 F5 1 D5 2 F5 2 - 2 A5 2 G5 2 F5 2","- 2 E5 1 F5 1 E5 2 C5 4 - 6","- 2 G5 1 G5 1 E5 2 G5 2 - 2 C6 2 D6 2 C6 2","- 2 B5 1 B5 1 G5 2 F5 2 - 2 D5 2 F5 2 G5 2","A5 2 G5 1 F5 1 D5 2 F5 2 - 2 B5 2 A5 2 G5 2","- 2 E5 1 D5 1 C5 4 - 8"],
        res:["C4 2 - 6 G3 2 - 6","G3 2 - 6 D4 2 - 6","G3 2 - 6 B3 2 - 6","- 10 C4 2 E4 2 G4 2","C4 2 - 6 G3 2 - 6","G3 2 - 6 D4 2 - 6","B3 2 - 6 D4 2 - 6","- 8 G4 2 E4 2 C4 4"]},
      D:{ac:"C F G C A D G C",lid:"TK",mel:["C6 6 G5 2 E5 4 G5 4","A5 6 F5 2 C5 4 - 4","B5 6 G5 2 D5 4 G5 4","C6 6 - 2 E5 2 F5 2 F#5 2 G5 2","A5 2 A5 2 - 2 A5 2 G5 2 E5 2 C#5 4","F5 2 F5 2 - 2 F5 2 E5 2 D5 2 A4 4","G5 2 G5 2 A5 2 B5 4 D6 2 B5 4","C6 2 - 2 G5 2 - 2 C6 4 - 4"],
        res:["","- 10 F3 2 A3 2 C4 2","","- 8 C4 2 D4 2 D#4 2 E4 2","","","",""]}},
    fandango:{paso:.158,n:6,forma:"AABBCCAB",
      A:{ac:"Am E E Am Am G F E",lid:"T",mel:["E5 1 E5 1 E5 1 A5 2 E5 1","D5 1 C5 1 B4 1 G#4 2 - 1","E5 1 E5 1 E5 1 G#5 2 F5 1","E5 1 D5 1 C5 1 A4 2 - 1","A5 1 A5 1 A5 1 C6 2 A5 1","B5 1 A5 1 G5 1 D5 2 - 1","A5 1 G5 1 F5 1 C5 2 F5 1","E5 3 G#4 1 B4 1 D5 1"],
        res:["","- 3 E3 1 G#3 1 B3 1","","- 3 A3 1 C4 1 E4 1","","- 3 B3 1 D4 1 G4 1","","E4 1 D4 1 B3 1 G#3 2 - 1"]},
      B:{ac:"Dm Am E Am Dm Am E Am",lid:"TK",mel:["D5 2 F5 1 A5 2 F5 1","E5 2 C5 1 A4 2 - 1","G#4 1 B4 1 D5 1 F5 2 E5 1","C5 1 E5 1 C5 1 A4 2 - 1","A5 2 A5 1 F5 1 G5 1 A5 1","C6 2 A5 1 E5 2 - 1","F5 1 E5 1 D5 1 B4 1 C5 1 D5 1","C5 1 B4 1 G#4 1 A4 2 - 1"],
        res:["","- 3 C4 1 E4 1 A4 1","","- 3 A3 1 B3 1 C4 1","","- 3 E4 1 C4 1 A3 1","","- 3 E3 1 G#3 1 A3 1"]},
      C:{ac:"Am Am E E E E Am Am",lid:"K",boza:1,mel:["A5 1 - 1 A5 1 C6 1 B5 1 A5 1","E5 1 - 1 E5 1 A5 2 - 1","G#5 1 - 1 G#5 1 B5 1 A5 1 G#5 1","E5 1 - 1 D5 1 E5 2 - 1","B5 1 - 1 B5 1 D6 1 C6 1 B5 1","G#5 1 - 1 F5 1 E5 2 - 1","E5 1 F5 1 E5 1 D5 1 C5 1 B4 1","C5 1 B4 1 C5 1 A4 2 - 1"],
        res:["A3 1 - 5","- 3 E4 1 C4 1 A3 1","E3 1 - 5","- 3 B3 1 G#3 1 E3 1","E3 1 - 5","- 3 D4 1 B3 1 G#3 1","A3 1 - 5","- 3 C4 1 B3 1 A3 1"]}}
  },
  acordes:{C:["C2",[0,4,7]],G:["G1",[7,11,2,5]],F:["F1",[5,9,0]],A:["A1",[9,1,4]],D:["D2",[2,5,9]],Am:["A1",[9,0,4]],E:["E2",[4,8,11,2]],Dm:["D2",[2,5,9]]},
  midi(n){const m=/^([A-G])(#?)(\d)$/.exec(n);return {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]?1:0)+12*(+m[3]+1)},
  async graba(nombre){
    const T0=this.temas[nombre],{paso,n}=T0,bar=paso*n,seg=T0.forma.length*8*bar+.02,OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    // cada compás se graba aparte (un solo grafo con miles de notas ahoga al navegador), se suman y al final van el eco y el compresor
    let sr=TACTIL?24000:32000;try{new OC(2,64,sr)}catch(e){sr=44100}
    const N=Math.ceil(seg*sr),dL=new Float32Array(N),dR=new Float32Array(N),hecho={},hace=c=>new Promise((ok,mal)=>{c.oncomplete=e=>ok(e.renderedBuffer);const q=c.startRendering();if(q&&q.catch)q.catch(mal)});
    let sem=nombre.length*977;const rnd=()=>(sem=(sem*16807)%2147483647)/2147483647,rui=new Float32Array(sr);for(let i=0;i<sr;i++)rui[i]=rnd()*2-1;
    const respira=()=>new Promise(o=>setTimeout(o,TACTIL?30:0)); // deja dibujar al juego entre compás y compás
    let b0=0;for(let iS=0;iS<T0.forma.length;iS++){const sec=T0.forma[iS],S=T0[sec],ult=T0.forma[iS+1]!==sec,entra=T0.forma[iS-1]!==sec;
      for(let i=0;i<8;i++,b0++){const corte=i===7&&ult,golpe=i===0&&entra,cl=sec+i+corte+golpe;
        const b=hecho[cl]||(hecho[cl]=await respira().then(()=>hace(this.compas(OC,sr,rui,rnd,T0,S,i,corte,golpe)))),o=Math.round(b0*bar*sr),x=b.getChannelData(0),y=b.getChannelData(1);
        for(let k=0,m=Math.min(x.length,N-o);k<m;k++){dL[o+k]+=x[k];dR[o+k]+=y[k]}}}
    const c=new OC(2,N,sr),fu=c.createBufferSource(),bu=c.createBuffer(2,N,sr);bu.getChannelData(0).set(dL);bu.getChannelData(1).set(dR);fu.buffer=bu;
    const sal=c.createDynamicsCompressor();sal.threshold.value=-14;sal.ratio.value=3;sal.attack.value=.006;sal.release.value=.16;const G=c.createGain();G.gain.value=.95;fu.connect(G);G.connect(sal);sal.connect(c.destination);
    const eco=c.createConvolver(),ib=c.createBuffer(2,sr*.9|0,sr);for(let k=0;k<2;k++){const d=ib.getChannelData(k);let y=0;for(let i=0;i<d.length;i++){const u=i/d.length;y+=(rnd()*2-1-y)*.35;d[i]=y*Math.pow(1-u,3.2)*(i<sr*.012?0:1)}}eco.buffer=ib;
    const pa=c.createBiquadFilter(),ge=c.createGain();pa.type="highpass";pa.frequency.value=300;ge.gain.value=.13;fu.connect(pa);pa.connect(eco);eco.connect(ge);ge.connect(G);fu.start();
    return hace(c);
  },
  compas(OC,sr,rui,rnd,T0,S,i,corte,golpe){
    const {paso,n}=T0,c=new OC(2,Math.ceil((paso*n+.45)*sr),sr),G=c.destination;
    const canal=(pan,vol)=>{const g=c.createGain();g.gain.value=vol;let o=g;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p);o=p}o.connect(G);return g};
    const ruido=c.createBuffer(1,sr,sr);ruido.getChannelData(0).set(rui);
    const onda=a=>{const im=new Float32Array(a.length+1),re=new Float32Array(a.length+1);a.forEach((v,i)=>im[i+1]=v);return c.createPeriodicWave(re,im)};
    const I={
      T:{w:onda([1,.95,.9,.78,.62,.5,.38,.28,.2,.14,.1,.07,.05]),lp:[900,5200,2600],at:.022,vib:16,desc:55,out:canal(-.28,.34,.5)},
      T2:{w:onda([1,.95,.85,.7,.55,.42,.3,.2,.14,.1,.06]),lp:[800,4300,2200],at:.026,vib:13,desc:70,des:7,out:canal(-.48,.24,.5)},
      K:{w:onda([1,.06,.72,.08,.46,.1,.3,.1,.18,.07,.1,.04]),lp:[1800,4600,3400],at:.03,vib:9,desc:25,out:canal(.34,.27,.45)},
      K2:{w:onda([1,.06,.66,.08,.4,.1,.24,.08,.12]),lp:[1600,4000,3000],at:.034,vib:8,desc:25,des:-8,out:canal(.55,.19,.45)},
      B:{w:onda([1,.8,.55,.36,.22,.13,.08,.04]),lp:[420,2100,1200],at:.03,vib:12,desc:60,out:canal(.14,.36,.4)},
      U:{w:onda([1,.72,.42,.24,.13,.07,.03]),lp:[260,1300,700],at:.024,vib:0,desc:90,out:canal(0,.3,.12)}};
    const nota=(q,t,m,d,v=1)=>{
      const s=I[q];t=Math.max(0,t+(rnd()-.45)*.013);v*=.88+rnd()*.2;const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),hz=440*Math.pow(2,(m-69)/12);
      o.setPeriodicWave(s.w);o.frequency.value=hz;const base=(s.des||0)+(rnd()-.5)*9;o.detune.setValueAtTime(base-s.desc,t);o.detune.linearRampToValueAtTime(base,t+.05);
      if(s.vib&&d>.26)for(let x=t+.2,k=0;x<t+d;x+=.045,k++)o.detune.linearRampToValueAtTime(base+Math.sin(k*1.55)*s.vib*Math.min(1,k/5),x);
      f.type="lowpass";f.Q.value=.8;const [l0,l1,l2]=s.lp;f.frequency.setValueAtTime(l0,t);f.frequency.linearRampToValueAtTime(l1*(.75+v*.3),t+s.at*1.7);f.frequency.setTargetAtTime(l2,t+s.at*1.7,.09);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+s.at);g.gain.setTargetAtTime(v*.72,t+s.at,.07);g.gain.setTargetAtTime(0,t+d,.022);
      o.connect(f);f.connect(g);g.connect(s.out);o.start(t);o.stop(t+d+.16)};
    // percusión
    const pB=canal(0,.52,.14),pM=canal(.2,.42,.2),pR=canal(-.12,.3,.16),pP=canal(.42,.24,.3);
    const chasquido=(o,t,d,tipo,fr,Q,v)=>{const b=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();b.buffer=ruido;f.type=tipo;f.frequency.value=fr;f.Q.value=Q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);b.connect(f);f.connect(g);g.connect(o);b.start(t,rnd()*.6,d+.02)};
    const tono=(o,t,d,a,b,v,tp="sine")=>{const s=c.createOscillator(),g=c.createGain();s.type=tp;s.frequency.setValueAtTime(a,t);s.frequency.exponentialRampToValueAtTime(b,t+d*.4);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(g);g.connect(o);s.start(t);s.stop(t+d+.02)};
    const P={bombo:(t,v)=>{tono(pB,t,.34,118,58,v);chasquido(pB,t,.03,"lowpass",900,.7,v*.5)},tapa:(t,v)=>{tono(pB,t,.12,130,82,v*.6)},madera:(t,v)=>{tono(pM,t,.055,1150,820,v,"triangle");chasquido(pM,t,.03,"bandpass",2300,3,v*1.3)},
      caja:(t,v)=>{chasquido(pR,t,.1,"bandpass",3100,.6,v);tono(pR,t,.06,235,185,v*.5,"triangle")},plato:(t,v,ab)=>{chasquido(pP,t,ab?.34:.05,"highpass",6200,.8,v);if(ab)for(const h of [3170,4430,5390])tono(pP,t,.22,h,h*.995,v*.06,"square")}};
    const lee=(txt,f)=>{if(!txt)return;const a=txt.split(" ");let p=0;for(let i=0;i<a.length;i+=2){if(a[i]!=="-")f(p,this.midi(a[i]),+a[i+1]);p+=+a[i+1]}};
    // segunda voz: nota del acorde más cercana, por lo menos una tercera por debajo
    const segunda=(m,ac)=>{const g=this.acordes[ac][1];for(let k=3;k<10;k++)if(g.includes((m-k+120)%12))return m-k;return m-12};
    const ac=S.ac.split(" ")[i],[raiz]=this.acordes[ac],r=this.midi(raiz),q=r+7>43?r-5:r+7,at=k=>.02+k*paso;
        lee(S.mel[i],(p,m,d)=>{const D=d*paso*(d<2?.78:.86),ac1=p%(n===16?8:3)===0?1:.88;
          if(S.lid.includes("T")){nota("T",at(p),m,D,ac1);nota("T2",at(p),segunda(m,ac),D,ac1)}
          if(S.lid.includes("K")){const u=S.lid==="K"||m>79?0:12;nota("K",at(p),m+u,D,S.lid==="K"?1.25:.6);nota("K2",at(p),segunda(m,ac)+u,D,S.lid==="K"?1.2:.55)}});
        lee(S.res[i],(p,m,d)=>nota("B",at(p),m,d*paso*.84,1));
        // clarinetes a contratiempo cuando mandan las trompetas
        if(S.lid==="T"){const g=this.acordes[ac][1],x=60+g[1]%12,y=60+g[2]%12;for(const p of n===16?[4,7,12,15]:[1,2,4,5]){nota("K",at(p),x+(x<62?12:0),paso*.7,.56);nota("K2",at(p),y+(y<62?12:0),paso*.7,.54)}}
        // bombardino lleno por debajo cuando no contesta
        if(!S.res[i]&&!S.boza){const g=this.acordes[ac][1],x=48+g[0]%12,y=48+g[1]%12;if(n===16){nota("B",at(0),x,paso*5,.55);nota("B",at(6),y,paso*2,.5);nota("B",at(8),y,paso*6,.55)}else{nota("B",at(0),x,paso*2.6,.55);nota("B",at(3),y,paso*2.6,.5)}}
        for(const [p,m,d,v] of T0.furia?[[0,r,2,1],[3,r,1.6,.8],[6,q,1.7,.95],[8,r,2,1],[11,r,1.6,.8],[14,q,1.7,.95]]:n===16?[[0,r,3.4,1],[6,q,1.6,.8],[8,q,3.2,1],[12,r,1.7,.8],[14,q,1.6,.75]]:[[0,r,1.8,1],[2,q,.8,.7],[3,q,1.7,1],[5,r,.8,.7]])nota("U",at(p),m,d*paso*.84,v);
        if(T0.furia){
          // bombo de 3-3-2, redoblante corrido, platillo en cada contratiempo y madera sin descanso
          const pica=i===7&&S.boza;for(const [p,v] of pica?[[0,1],[4,1],[8,1]]:S.boza?[[0,.7],[6,.6],[8,.7],[14,.7]]:[[0,1],[3,.55],[6,.85],[8,.95],[11,.55],[14,.9]])P.bombo(at(p),v);
          if(!pica){for(let p=0;p<16;p++){P.caja(at(p)+(rnd()-.5)*.004,({0:.7,3:.85,6:.95,8:.6,11:.85,14:1}[p]||.32)*(S.boza?.7:1));if(S.boza||p%4===3)P.madera(at(p),[.9,.35,.5,.85,.35,.5,.9,.4][p%8])}
            for(const p of [2,6,10,14])P.plato(at(p),.9,1);for(const p of [0,4,8,12])P.plato(at(p),.4)}
          else for(let p=10;p<16;p+=.5)P.caja(at(p),.45+(p-10)*.12);
          if(corte&&!pica)for(let p=12;p<16;p+=.5)P.caja(at(p),.6+(p-12)*.14);
        }else if(n===16){
          if(S.boza){for(const [p,v] of [[0,.9],[3,.7],[4,.5],[6,.95],[8,.6],[10,.9],[11,.5],[12,.8],[14,.6],[15,.45]])P.madera(at(p),v);P.tapa(at(0),.5);if(i%2)P.bombo(at(14),.55)}
          else{P.tapa(at(0),.75);P.tapa(at(6),.5);P.bombo(at(8),1);P.tapa(at(12),.4);P.bombo(at(14),.62);P.madera(at(3),.6);P.madera(at(11),.5)}
          for(let p=0;p<16;p++)P.caja(at(p)+(rnd()-.5)*.006,({0:.5,3:.72,6:.8,8:.4,10:.75,12:.6,14:.7}[p]||.2)*(S.boza?.6:1));
          for(const p of [2,6,10,14])P.plato(at(p),p%8===6?.5:.34);P.plato(at(4),.85,1);P.plato(at(12),.95,1);
          if(corte)for(const [p,v] of [[8,.5],[9,.55],[10,.65],[11,.7],[12,.85],[12.5,.7],[13,.9],[13.5,.75],[14,1],[14.5,.8],[15,1.1]])P.caja(at(p),v);
        }else{
          if(S.boza){for(const [p,v] of [[0,.9],[1,.45],[2,.8],[3,.6],[4,.85],[5,.55]])P.madera(at(p),v);P.tapa(at(0),.5)}else{P.tapa(at(0),.8);P.bombo(at(3),1);P.tapa(at(5),.55);P.madera(at(2),.55)}
          for(let p=0;p<6;p++){P.caja(at(p),[.55,.3,.75,.45,.8,.4][p]*(S.boza?.6:1));P.caja(at(p+.5),.16)}
          P.plato(at(1),.35);P.plato(at(2),.8,1);P.plato(at(4),.4);P.plato(at(5),.8,1);
          if(corte)for(let p=3;p<6;p+=.5)P.caja(at(p),.5+(p-3)*.2);
        }
        if(golpe)P.plato(at(0),1.2,1);
    return c;
  }
};
