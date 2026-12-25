/* Architecture LAB — isometric geometry core */
(function(root){
"use strict";
function create(ctx, options={}){
 const s=options.scale||16, ox=options.x||0, oy=options.y||0;
 const project=([x,y,z])=>[ox+(x-y)*s,oy+(x+y)*s*.5-z*s];
 const faces=[];
 function face(points,color,stroke){faces.push({points,color,stroke});}
 function flush(){
 const W=ctx.canvas.width,H=ctx.canvas.height;
 const image=ctx.getImageData(0,0,W,H), data=image.data;
 const depth=new Float32Array(W*H);depth.fill(-Infinity);
 function rgb(c){if(!/^#[0-9a-f]{6}$/i.test(c))throw Error("Expected six-digit hex color");return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}
 function triangle(a,b,c,color){
 const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-8)return;
 const minX=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),maxX=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0])));
 const minY=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),maxY=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])));
 for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
 const u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/den;
 const v=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/den;
 const w=1-u-v;if(Math.min(u,v,w)<-1e-7)continue;
 const z=u*a[2]+v*b[2]+w*c[2],i=y*W+x;
 if(z+1e-5<depth[i])continue;depth[i]=z;const j=i*4;data[j]=color[0];data[j+1]=color[1];data[j+2]=color[2];data[j+3]=255;
 }
 }
 for(const f of faces){const p=f.points.map(v=>[...project(v),v[0]+v[1]+v[2]]),c=rgb(f.color);for(let i=1;i<p.length-1;i++)triangle(p[0],p[i],p[i+1],c);}
 ctx.putImageData(image,0,0);faces.length=0;
 }
 function box(x,y,z,w,d,h,c={}){
 const a=[x,y,z],b=[x+w,y,z],e=[x,y+d,z],f=[x+w,y+d,z], A=[x,y,z+h],B=[x+w,y,z+h],E=[x,y+d,z+h],F=[x+w,y+d,z+h];
 face([e,f,F,E],c.front||"#e5d2b4");face([b,f,F,B],c.side||"#ad9c85");face([A,B,F,E],c.top||"#f5e6ce");
 }
 function roof(x,y,z,w,d,h,c={}){
 const a=[x,y,z],b=[x+w,y,z],e=[x,y+d,z],f=[x+w,y+d,z],r=[x,y+d/2,z+h],t=[x+w,y+d/2,z+h];
 face([b,f,t],c.gable||"#d7c4a5");face([e,f,t,r],c.light||"#a36c52");
 for(let i=1;i<8;i++){const k=i/8;face([[x,y+d-d*k/2,z+h*k],[x+w,y+d-d*k/2,z+h*k],[x+w,y+d-d*(k+.025)/2,z+h*(k+.025)],[x,y+d-d*(k+.025)/2,z+h*(k+.025)]],c.seam||"#79513f")}
 }
 function window(x,y,z,w,h,side=false){
 const p=(u,v)=>side?[x,y+u,z+v]:[x+u,y,z+v];
 face([p(0,0),p(w,0),p(w,h),p(0,h)],"#e9dfca");
 const m=.06;face([p(m,m),p(w-m,m),p(w-m,h-m),p(m,h-m)],"#527788");
 face([p(w/2-.025,m),p(w/2+.025,m),p(w/2+.025,h-m),p(w/2-.025,h-m)],"#e9dfca");
 face([p(m,h/2-.025),p(w-m,h/2-.025),p(w-m,h/2+.025),p(m,h/2+.025)],"#e9dfca");
 }
 function house(){
 face([[0,0,0],[5,0,0],[5,5,0],[0,5,0]],"#91a76f");
 box(.8,.7,0,2.7,2.5,2.2);
 roof(.65,.55,2.2,3,2.8,.85);
 box(1.1,1.1,2.65,.35,.35,.65,{front:"#a78069",side:"#795b4c",top:"#53483e"});
 for(const z of [.55,1.4])for(const x of [1.05,2.45])window(x,3.201,z,.55,.55);
 for(const z of [.55,1.4])window(3.501,1.5,z,.65,.55,true);
 box(3.5,1.4,0,1.1,1.7,1,{front:"#cdb99c",side:"#a99a84",top:"#746158"});
 window(3.75,3.101,.15,.65,.7);
 face([[1.8,3.202,0],[2.3,3.202,0],[2.3,3.202,.85],[1.8,3.202,.85]],"#68513d");
 face([[1.7,3.2,.01],[2.4,3.2,.01],[2.4,5,.01],[1.7,5,.01]],"#c6bda9");
 }
 return {project,face,box,roof,window,house,flush};
}
root.ArchitectureLab={create,version:"0.2"};
})(globalThis);
