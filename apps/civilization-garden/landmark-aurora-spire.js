// Landmark LAB geometry module; extracted unchanged from Aurora Spire, commit 413193f.
export const metadata=Object.freeze({id:'aurora-spire',name:'AURORA SPIRE',version:1,units:'m',up:'Z',floors:56,height:248,source:'landmark-aurora-spire.html',occupancy:null});
export function buildGeometry(){
const faces=[];
const rgb=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const C={stone:['#dce3df','#536678'],edge:['#b8cbd0','#66869c'],dark:['#354e5e','#25394d'],steel:['#d7e7e8','#6c9aab'],roof:['#8ea4a7','#3f535f'],ground:['#aab7b1','#35434f'],paving:['#c7d0c9','#4c5a63'],grass:['#72986c','#254f48'],leaf:['#527e61','#244d45'],leaf2:['#83ac73','#38685a'],trunk:['#756450','#343b3a'],water:['#77c7d5','#225c71'],gold:['#f6dab1','#ffd28b'],led:['#a1dce3','#69f5ee'],road:['#5d6d72','#252e3b'],stripe:['#e2ddd0','#77868c']};
function face(p,mat,em=0){faces.push({p,mat,em})}
function rect(x,y,z,w,d,mat){face([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],mat)}
function shell(a,b,mat,cap=true,em=0){for(let i=0;i<a.length;i++){let j=(i+1)%a.length;face([a[i],a[j],b[j],b[i]],mat,em)}if(cap)face(b,mat,em)}
function box(x,y,z,w,d,h,mat,em=0){let a=[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],b=a.map(p=>[p[0],p[1],p[2]+h]);shell(a,b,mat,true,em)}
function ring(x,y,z,rx,ry,n=12){return Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*2*Math.PI/n),y+ry*Math.sin(i*2*Math.PI/n),z])}
function tube(a,b,r,mat,n=6,em=0){let d=norm(sub(b,a)),u=norm(cross(d,Math.abs(d[2])>.9?[1,0,0]:[0,0,1])),v=cross(d,u);let rr=p=>Array.from({length:n},(_,i)=>p.map((x,k)=>x+r*(u[k]*Math.cos(i*2*Math.PI/n)+v[k]*Math.sin(i*2*Math.PI/n))));shell(rr(a),rr(b),mat,false,em)}
function oct(cx,cy,z,w,d,k=5){let x=w/2,y=d/2;return [[-x+k,-y],[x-k,-y],[x,-y+k],[x,y-k],[x-k,y],[-x+k,y],[-x,y-k],[-x,-y+k]].map(p=>[p[0]+cx,p[1]+cy,z])}
function edged(a,b,mat){shell(a,b,mat);for(let i=0;i<a.length;i++)tube(a[i],b[i],.19,C.steel,4)}
function tree(x,y,z,scale=1){tube([x,y,z],[x,y,z+3.8*scale],.3*scale,C.trunk);let a=ring(x,y,z+2.4*scale,1.2*scale,1.2*scale,7),b=ring(x,y,z+4.2*scale,2.5*scale,2.3*scale,7),c=ring(x+.2,y,z+7.2*scale,.25*scale,.25*scale,7);shell(a,b,C.leaf,false);shell(b,c,C.leaf2)}
function random(i,j,k){let f=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return f-Math.floor(f)}
const glassDay=['#719daf','#86b6c5','#4b7d98','#a3c6d1','#6597b0'];const glassNight=['#173951','#25465b','#132d49','#32617a','#203d58'];
function facade(a,b,floor,seed){
 shell(a,b,C.dark,false);
 for(let i=0;i<a.length;i++){
  const j=(i+1)%a.length,len=Math.hypot(a[j][0]-a[i][0],a[j][1]-a[i][1]),cols=Math.max(1,Math.round(len/5.2));
  const dx=a[j][0]-a[i][0],dy=a[j][1]-a[i][1],n=norm([dy,-dx,0]);
  const p=(t,v,off=.08)=>mix(mix(a[i],a[j],t),mix(b[i],b[j],t),v).map((q,k)=>q+n[k]*off);
  for(let col=0;col<cols;col++){
   let u0=(col+.06)/cols,u1=(col+.94)/cols,idx=Math.floor(random(floor,i,col+seed)*glassDay.length),lit=random(floor+3,col,i+seed)>.68;
   let glass=[glassDay[idx],lit?(random(col,i,floor)>.45?'#ffe1a1':'#bde9ed'):glassNight[idx]];
   face([p(u0,.1),p(u1,.1),p(u1,.88),p(u0,.88)],glass,lit?.8:0);
   if((col+floor)%3===0){let v0=u0+(u1-u0)*.07,v1=v0+(u1-u0)*.12;face([p(v0,.13,.11),p(v1,.13,.11),p(v1,.85,.11),p(v0,.85,.11)],[ '#b5d2db',lit?'#e9f6ed':'#385b71'],lit?.35:0)}
  }
  // Horizontal spandrel and embossed metal mullions.
  face([p(0,.91,.12),p(1,.91,.12),p(1,.985,.12),p(0,.985,.12)],C.edge);
  if(floor%5===0)face([p(0,.05,.14),p(1,.05,.14),p(1,.11,.14),p(0,.11,.14)],C.steel);
 }
}
function tier(cx,cy,z,w,d,floors,tw,td,seed){
 const fh=3.75;const at=t=>oct(cx,cy,z+t*floors*fh,w+(tw-w)*t,d+(td-d)*t,Math.min(5,(w+(tw-w)*t)/6));
 for(let f=0;f<floors;f++){let a=at(f/floors),b=at((f+1)/floors);facade(a,b,f,seed)}
 const a=at(0),b=at(1);
 for(let i=0;i<8;i++){tube(a[i],b[i],.43,C.steel,5);let j=(i+1)%8,len=Math.hypot(a[j][0]-a[i][0],a[j][1]-a[i][1]);if(len>14){for(let k=1;k<=2;k++)tube(mix(a[i],a[j],k/3),mix(b[i],b[j],k/3),.2,C.edge,4)}}
 let top=z+floors*fh;let r=oct(cx,cy,top,tw+1.5,td+1.5,4.9);
 shell(r,r.map(p=>[p[0],p[1],p[2]+1]),C.stone);
 return top+1;
}
function terrace(cx,cy,z,w,d,innerW,innerD){
 const ringOuter=oct(cx,cy,z,w,d,5),ringInner=oct(cx,cy,z,innerW,innerD,4);
 for(let i=0;i<8;i++){const j=(i+1)%8;face([ringOuter[i],ringOuter[j],ringInner[j],ringInner[i]],C.paving);tube(ringOuter[i].map((v,k)=>k===2?v+1.5:v),ringOuter[j].map((v,k)=>k===2?v+1.5:v),.12,C.steel);tube(ringOuter[i],ringOuter[i].map((v,k)=>k===2?v+1.5:v),.16,C.edge)}
 for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2, x=cx+Math.cos(a)*(w/2-4),y=cy+Math.sin(a)*(d/2-4);box(x-2.1,y-2.1,z,4.2,4.2,.45,C.stone);rect(x-1.85,y-1.85,z+.46,3.7,3.7,C.grass);tree(x,y,z+.5,.62)}
}
function build(){
 // City plaza: stone plinth, paving joints, road and green terraces.
 box(-78,-65,-3,156,130,3,C.ground);
 rect(-76,-63,.05,152,126,C.paving);
 for(let x=-70;x<=70;x+=10)rect(x,-60,.09,.15,120,C.edge);
 for(let y=-60;y<=60;y+=10)rect(-70,y,.1,140,.15,C.edge);
 rect(-77,41,.12,154,22,C.road);for(let x=-72;x<76;x+=12)rect(x,51,.16,6,.3,C.stripe);
 for(let i=0;i<8;i++)rect(-28+i*2.5,43,.18,1.2,17,C.stripe);
 box(-56,-43,0,112,78,1.4,C.stone);
 // Front entrance steps, canopy, glazed lobby with separate columns.
 for(let i=0;i<4;i++)box(-18,31+i*1.8,.25*i,36,8-i*1.8,.28,C.stone);
 box(-50,-38,1.4,100,70,5,C.dark);
 let pa=oct(0,-3,6.4,97,67,6),pb=oct(0,-3,14.4,97,67,6);facade(pa,pb,0,7);
 let pc=oct(0,-3,14.4,104,73,6);shell(pc,pc.map(p=>[p[0],p[1],p[2]+2]),C.stone);
 box(-16,30,6.5,32,12,1.25,C.steel);for(let k of [-15,15])tube([k,40,1.4],[k,40,6.5],.65,C.dark,8);
 for(let k=-42;k<=42;k+=10)tube([k,30,1.5],[k,30,14],.36,C.steel,4);
 // Reflecting pool and landscaped plaza.
 box(-51,34,.2,18,5,.7,C.stone);rect(-50.5,34.5,.92,17,4,C.water);box(33,34,.2,18,5,.7,C.stone);rect(33.5,34.5,.92,17,4,C.water);
 for(let x of [-65,65])for(let y=-43;y<=33;y+=19){box(x-3.7,y-3.7,.1,7.4,7.4,.5,C.stone);rect(x-3.3,y-3.3,.62,6.6,6.6,C.grass);tree(x,y,.63,1.12)}
 for(let x of [-69,69])for(let y of [42,-55]){tube([x,y,0],[x,y,7],.24,C.dark);tube([x,y,7],[x+3,y,7],.19,C.steel);box(x+2.2,y-.65,6.6,2,1.3,.4,C.gold,.8)}
 // 56-floor tower: three sculptural tapering octagonal tiers.
 let z=16.4;
 z=tier(0,-3,z,72,51,27,65,49,14);
 terrace(0,-3,z,66.5,50.5,56,39);
 // Crowned sky lobby and wrap-around belt.
 let aa=oct(0,-3,z,56,39,5),bb=oct(0,-3,z+3,56,39,5);shell(aa,bb,C.led,true,.35);
 z+=3;
 z=tier(0,-3,z,56,39,17,48,35,33);
 terrace(0,-3,z,49.5,36.5,36,24);
 let ba=oct(0,-3,z,36,24,4),bc=oct(0,-3,z+2.8,36,24,4);shell(ba,bc,C.led,true,.45);z+=2.8;
 z=tier(0,-3,z,36,24,12,30,19,79);
 // Crystalline crown, metal fins, antenna.
 const r1=oct(0,-3,z,30,19,4),r2=oct(0,-3,z+9,22,14,3);edged(r1,r2,C.dark);
 const r3=oct(0,-3,z+12,11,7,1.5);edged(r2,r3,C.steel);
 for(let i=0;i<8;i++){tube(r1[i],r2[i],.4,C.led,5,.5);tube(r2[i],r3[i],.28,C.led,5,.5)}
 tube([0,-3,z+12],[0,-3,248],.63,C.steel,8);tube([0,-3,246.5],[0,-3,248],1.1,['#ed6663','#ff7373'],8,1);
 // Slim rear service annex and rooftop cooling units, only 7 floors.
 let s=tier(-35,-27,16.4,19,16,7,17,15,52);box(-40,-30,s,5,5,1.8,C.roof);box(-33,-30,s,5,5,1.8,C.roof);
 // Plaza furniture and bollards.
 for(let i=0;i<5;i++){let x=-26+i*13;box(x,37,0,4.5,1,.8,C.stone);box(x,37,.8,4.5,1,.2,C.dark)}
}
build();return faces;
}
export function buildMesh(faces=buildGeometry()){
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},rgb=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const N=norm([-1,2,3]),data=[];
for(const f of faces){const n=norm(cross(sub(f.p[1],f.p[0]),sub(f.p[2],f.p[0])));const light=.58+.42*Math.max(.04,dot(n,N));const d=rgb(f.mat[0]).map(v=>v*light),ni=rgb(f.mat[1]).map(v=>v*(light+(1-light)*f.em));for(let i=1;i+1<f.p.length;i++)for(const p of [f.p[0],f.p[i],f.p[i+1]])data.push(...p,...d,...ni)}
const mesh=new Float32Array(data);
return mesh;
}
// Compatibility with Factory Module Test build() contract. No implicit shrink; placement scale must be chosen explicitly.
export function build({night=false,scale=1}={}){if(!Number.isFinite(scale)||scale<=0)throw new Error('scale must be positive');return [{alpha:1,faces:buildGeometry().map(f=>({p:f.p.map(p=>p.map(v=>v*scale)),color:f.mat[night?1:0]}))}]}
