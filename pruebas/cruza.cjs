// Camina de verdad por cada hueco entre objetos y, además, por el sitio que reportó un jugador (matera y motos frente a la miscelánea).
const fs=require('fs');const {MAPAS,R_PASO,R_JUG,mover,solido}=new Function(fs.readFileSync(__dirname+'/../src/sim.js','utf8')+';return {MAPAS,R_PASO,R_JUG,mover,solido}')();
let n=0,mal=0;for(const m of Object.values(MAPAS)){const s=m.items.filter(i=>i.r||i.w);
 const cerca=(i,x,y)=>i.r?[i.x+(x-i.x)*Math.min(1,i.r/Math.hypot(x-i.x,y-i.y)),i.y+(y-i.y)*Math.min(1,i.r/Math.hypot(x-i.x,y-i.y))]:[Math.max(i.x-i.w/2,Math.min(i.x+i.w/2,x)),Math.max(i.y-i.h/2,Math.min(i.y+i.h/2,y))];
 s.forEach((a,k)=>s.slice(k+1).forEach(b=>{let p=[a.x,a.y],q;for(let t=0;t<30;t++){q=cerca(b,...p);p=cerca(a,...q)}const g=Math.hypot(q[0]-p[0],q[1]-p[1]);if(g<26||g>70)return;
  const cx=(p[0]+q[0])/2,cy=(p[1]+q[1])/2,ux=-(q[1]-p[1])/g,uy=(q[0]-p[0])/g,A=[cx-ux*34,cy-uy*34],B=[cx+ux*34,cy+uy*34];if([A,B,[cx,cy]].some(c=>solido(m,...c,R_PASO,R_JUG)))return;
  for(const rol of ['v','e']){n++;const j={rol,x:A[0],y:A[1],vx:0,vy:0,dir:0,mx:ux,my:uy,dash:0,atur:0,imp:0,toreo:0,invul:0,cd1:0,cd2:0,vel:0};for(let i=0;i<60;i++)mover(m,j,1/60);if((j.x-cx)*ux+(j.y-cy)*uy<25){mal++;console.log('no pasa',rol,m.id,a.k,a.x,a.y,b.k,b.x,b.y,Math.round(g))}}}))}
console.log(n+' cruces',mal?'FALLA '+mal:'OK');process.exit(mal?1:0)
