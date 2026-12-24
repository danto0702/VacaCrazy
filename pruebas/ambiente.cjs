const {abre,U}=require('./t.cjs');(async()=>{const {b,p}=await abre({viewport:{width:400,height:300}});await p.goto(U);await p.waitForFunction(()=>document.body.classList.contains('listo'));
const z=()=>p.evaluate(()=>({amb:Son.amb,suena:Son.suena,vel:Son.vel,est:Son.mus&&Son.mus.state,activas:Object.entries(Son.pistas).filter(([k,v])=>v&&v.state==='started').map(x=>x[0])}));
await p.click('#rapido');await p.waitForFunction(()=>Son.mus,null,{timeout:30000});await p.waitForTimeout(400);console.log('juego',await z());
await p.waitForFunction(()=>Object.values(Son.pistas).filter(Boolean).length===3,null,{timeout:40000});console.log('tres listas',await z());
await p.evaluate(()=>Son.apuro(true));console.log('apuro',await z());await p.evaluate(()=>fondo());await p.waitForTimeout(500);console.log('menu',await z());
await p.evaluate(()=>Son.mus.stop());await p.waitForTimeout(600);console.log('siguiente',await z());
await p.evaluate(()=>Son.ambiente('juego'));await p.waitForTimeout(500);console.log('otra vez juego',await z());await p.evaluate(()=>Son.mus.stop());await p.waitForTimeout(500);console.log('repite',await z(),p.errs);await b.close()})()
