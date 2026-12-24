const {abre,U}=require('./t.cjs');(async()=>{const [n,w,h,m]=process.argv.slice(2);const {b,p}=await abre({viewport:{width:+w,height:+h},hasTouch:m==='1',isMobile:m==='1'});
await p.goto(U+'?red=local');await p.waitForFunction(()=>document.body.classList.contains('listo'));await p.waitForTimeout(1200);await p.screenshot({path:`u_${n}_1.png`});
const ov=()=>p.evaluate(()=>[document.documentElement.scrollWidth>innerWidth,...[...document.querySelectorAll('button,h1,h2,strong,li')].filter(e=>e.offsetParent&&(e.scrollWidth>e.clientWidth+2||e.getBoundingClientRect().right>innerWidth+1)).map(e=>e.id+e.textContent.slice(0,20))]);
console.log(n,await ov());
await p.click('[data-ir=hSolo]');await p.waitForTimeout(400);await p.screenshot({path:`u_${n}_2.png`});console.log(await ov());
await p.click('#hSolo [data-ir=hInicio]');await p.click('[data-ir=hOnline]');await p.waitForTimeout(600);await p.click('#crear');await p.waitForSelector('#hSala:not([hidden])');await p.waitForTimeout(400);await p.screenshot({path:`u_${n}_3.png`});console.log(await ov());
await p.click('#dejar');await p.waitForTimeout(500);await p.screenshot({path:`u_${n}_4.png`});
await p.click('#hOnline [data-ir=hInicio]');await p.click('#rapido');await p.waitForTimeout(700);
await p.evaluate(()=>{for(let i=0;i<60*130&&S0.fase!=='fin';i++){S0.paso(1/60);uEv=S0.nEv-1}});await p.waitForSelector('#fin:not([hidden])',{timeout:15000});await p.waitForTimeout(500);await p.screenshot({path:`u_${n}_5.png`});console.log(await ov());
await p.click('#otra');await p.waitForTimeout(1500);console.log('revancha',await p.evaluate(()=>[modo,S0.fase,S0.j.length]));await p.keyboard.press('Escape');await p.waitForTimeout(300);await p.screenshot({path:`u_${n}_6.png`});await p.click('#sale');console.log(await p.evaluate(()=>modo),p.errs.filter(e=>!/Accurate-Timing/.test(e)));await b.close()})().catch(e=>{console.log('FALLA',e.message.slice(0,400));process.exit(1)})
