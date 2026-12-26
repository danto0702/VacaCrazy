// La resolución debe subir sola cuando el equipo va fluido y bajar cuando no alcanza (el pintado se simula: aquí solo se prueba la decisión).
const {abre,U}=require('./t.cjs');(async()=>{const {b,p}=await abre({viewport:{width:393,height:730},isMobile:true,hasTouch:true,deviceScaleFactor:2.95});await p.goto(U);await p.waitForFunction(()=>document.body.classList.contains('listo'));
const e=()=>p.evaluate(()=>({nivelR,tope,fps:Math.round(fps),lienzo:lz.width,escena:lente.a.width}));
await p.evaluate(()=>{window.lento=0;lente.dibuja=()=>{const t=performance.now();while(performance.now()-t<lento);};for(const o of mundo.cola)o.visible=true;mundo.cola=[];pref.rol='e';solo();S0.previa=.05});
await p.waitForTimeout(18000);const a=await e();console.log('fluido',a);await p.evaluate(()=>{lento=45});await p.waitForTimeout(7000);const c=await e();console.log('lento',c);await p.evaluate(()=>{lento=0});await p.waitForTimeout(20000);const d=await e();console.log('fluido otra vez',d);
const ok=a.nivelR===0&&c.nivelR>=2&&d.nivelR<c.nivelR&&c.lienzo>=c.escena;console.log(ok?'OK':'FALLA',p.errs);await b.close();process.exit(ok?0:1)})()
