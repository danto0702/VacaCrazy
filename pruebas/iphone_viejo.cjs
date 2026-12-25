// iPhone sin navigator.audioSession: debe sonar el audio mudo de respaldo, y callarse al silenciar o al salir de la página.
const {abre,U}=require('./t.cjs');(async()=>{const {b,p}=await abre({viewport:{width:390,height:760},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 Version/16.0 Mobile/15E148 Safari/604.1'});
await p.addInitScript(()=>{try{delete Navigator.prototype.audioSession}catch(e){}});await p.goto(U+'?graficos=suaves');await p.waitForFunction(()=>document.body.classList.contains('listo'));await p.waitForTimeout(1500);await p.tap('#rapido');await p.waitForTimeout(2500);
const e=()=>p.evaluate(()=>({mudo:Son.mudo&&!Son.mudo.paused,ctx:Tone.context.state,suena:Son.suena,muda:Tone.Destination.mute}));console.log('jugando',await e());
await p.evaluate(()=>Son.oculta(true));await p.waitForTimeout(500);console.log('oculta',await e());await p.evaluate(()=>Son.oculta(false));await p.waitForTimeout(700);console.log('vuelve',await e());
await p.evaluate(()=>Son.silencio(true));await p.waitForTimeout(300);console.log('silencio',await e(),p.errs);await b.close()})()
