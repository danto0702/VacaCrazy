// comprueba que todo el mapa sea alcanzable y que nada tape los puntos de salida
const fs=require('fs');const {MAPAS,solido}=new Function(fs.readFileSync(__dirname+'/../src/sim.js','utf8')+';return {MAPAS,solido}')();
for(const m of Object.values(MAPAS)){const P=10,L=m.lim,W=(L[2]-L[0])/P|0,H=(L[3]-L[1])/P|0,lib=(i,j)=>i>=0&&j>=0&&i<=W&&j<=H&&!solido(m,L[0]+i*P,L[1]+j*P,24.5);
 for(const [n,l] of [['vacas',m.vacas],['esp',m.esp]])for(const [x,y] of l)if(solido(m,x,y,30))console.log('SALIDA TAPADA',m.id,n,x,y);
 const v=new Set,s0=m.esp[0],q=[[Math.round((s0[0]-L[0])/P),Math.round((s0[1]-L[1])/P)]];v.add(q[0]+'');while(q.length){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=[i+a,j+b];if(!v.has(k+'')&&lib(...k)){v.add(k+'');q.push(k)}}}
 let t=0,f=[];for(let i=0;i<=W;i++)for(let j=0;j<=H;j++)if(lib(i,j)){t++;if(!v.has(i+','+j))f.push([L[0]+i*P,L[1]+j*P])}
 console.log(m.id,'libre',t,'de',(W+1)*(H+1),'inalcanzable',f.length,f.slice(0,8).join(' | '))}
