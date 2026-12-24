const {abre,U}=require('./t.cjs');(async()=>{const {b,p}=await abre();await p.goto(U);await p.waitForFunction(()=>document.body.classList.contains('listo'));await p.waitForTimeout(3000);await p.screenshot({path:'a1.png'});
console.log('menu',await p.evaluate(()=>({calls:ren.info.render.calls,tri:ren.info.render.triangles})));
await p.evaluate(()=>{pref.rol='v';solo();S0.previa=.05});await p.waitForTimeout(4000);console.log('juego',await p.evaluate(()=>({calls:ren.info.render.calls,tri:ren.info.render.triangles,bots:(()=>{const s=S0,t=performance.now();for(let i=0;i<600;i++)s.paso(1/60);return ((performance.now()-t)/600).toFixed(3)+' ms/paso'})()})));
await b.close()})()
