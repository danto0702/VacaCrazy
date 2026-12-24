const fs=require('fs');const src=fs.readFileSync(process.argv[2]||__dirname+'/../src/sim.js','utf8');
const {Sim}=new Function(src+';return {Sim,BAL}')();
const N=+process.argv[3]||60;
function run(mapa,nv,ne,niv){let qc=0,qd=0,w=0,V=0,E=0,q=0,pr=0,o=0,ch=0,stuck=0,max=0,mg=0,cl=0,vir=0;for(let i=0;i<N;i++){const s=new Sim(mapa);
 for(let k=0;k<nv;k++)s.agrega({id:'v'+k,nombre:'v',rol:'v',bot:true,nivel:niv});for(let k=0;k<ne;k++)s.agrega({id:'e'+k,nombre:'e',rol:'e',bot:true,nivel:niv});
 let mov=0,l=0;while(s.fase!='fin'){s.paso(1/60);for(const x of s.evs)if(x.tipo=='quema'&&!x.z){x.z=1;x.c?qc++:qd++}if(s.t<10&&!mov){mov=1;l=Math.sign(s.total('v')-s.total('e'))}for(const p of s.j)if(!(isFinite(p.x)&&isFinite(p.pts)))throw 'nan'}
 const v=s.total('v'),e=s.total('e');if(v>e)w++;V+=v;E+=e;mg+=Math.abs(v-e)/(v+e);if(Math.sign(v-e)!=l)vir++;for(const p of s.j){q+=p.quemas;pr+=p.premios;o+=p.oles;ch+=p.cham}}
 console.log(mapa,`${nv}v${ne}`,'niv',niv,'gana vaca',(w/N*100|0)+'%','V',V/N|0,'E',E/N|0,'quemas',(q/N).toFixed(1),'(cuca',(qc/N).toFixed(0),'cuerpo',(qd/N).toFixed(0)+')','premios',(pr/N).toFixed(1),'ole',(o/N).toFixed(1),'cham',(ch/N).toFixed(1),'margen',(mg/N*100|0)+'%','remontada<10s',(vir/N*100|0)+'%')}
const [m,l]=[process.argv[4],process.argv[5]];for(const c of l.split(',')){const [a,b,n]=c.split('-').map(Number);run(m,a,b,n||.6)}
