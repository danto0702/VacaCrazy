// Huecos que se ven abiertos pero por los que no cabe un jugador: entre cada par de obstáculos debe haber paso cómodo o estar cerrado a la vista.
const fs=require('fs');const {MAPAS,R_JUG,R_PASO}=new Function(fs.readFileSync(__dirname+'/../src/sim.js','utf8')+';return {MAPAS,R_JUG,R_PASO}')();
let mal=0;const caja=i=>i.r?[i.x,i.y,0,0,i.r]:i.w?[i.x,i.y,i.w/2,i.h/2,0]:null;
for(const m of Object.values(MAPAS)){const s=m.items.filter(caja),nom=i=>`${i.k}(${i.x},${i.y})`;
 const ver=(a,b,g,pide=2*R_PASO+4)=>{if(g>5&&g<pide){mal++;console.log(m.id,nom(a),b,'hueco',Math.round(g),'necesita',pide)}};
 s.forEach((a,k)=>{const A=caja(a);s.slice(k+1).forEach(b=>{const B=caja(b),dx=Math.max(0,Math.abs(A[0]-B[0])-A[2]-B[2]),dy=Math.max(0,Math.abs(A[1]-B[1])-A[3]-B[3]);ver(a,nom(b),Math.hypot(dx,dy)-A[4]-B[4])});
  if(/poste|puesto|motos/.test(a.k))return; // arrimados a la fachada a propósito
  const L=m.lim,rx=A[2]+A[4],ry=A[3]+A[4];ver(a,'fachada O',A[0]-rx-L[0],R_PASO+R_JUG);ver(a,'fachada E',L[2]-A[0]-rx,R_PASO+R_JUG);ver(a,'fachada N',A[1]-ry-L[1],R_PASO+R_JUG);ver(a,'fachada S',L[3]-A[1]-ry,R_PASO+R_JUG)})}
console.log(mal?'FALLA '+mal:'OK');process.exit(mal?1:0)
