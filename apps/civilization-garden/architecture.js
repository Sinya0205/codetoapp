/* Civilization Garden — procedural architecture renderer v1.
 * Separate from simulation: building types are stable from tile coordinates/style.
 * Canvas 2D only; no assets, dependencies or random calls during rendering. */
(() => {
  "use strict";
  const P=(ctx,pts,color)=>{ctx.fillStyle=color;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();};
  const L=(ctx,x,y,X,Y,color,w=1)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();};
  const B=(ctx,x,y,w,h,front,side,roof)=>{
    P(ctx,[[x,y-h],[x+w,y-h-w*.23],[x+w,y-w*.23],[x,y]],side);
    P(ctx,[[x-w,y-w*.23],[x,y],[x,y-h],[x-w,y-w*.23-h]],front);
    P(ctx,[[x,y-h],[x+w,y-h-w*.23],[x,y-h-w*.46],[x-w,y-h-w*.23]],roof);
  };
  const D=(ctx,x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
  const hash=(t)=>((Math.sin(t.x*127.1+t.y*311.7+t.style*59.2)*43758.5453)%1+1)%1;
  const roof=(ctx,x,y,w,z,c)=>P(ctx,[[x-w-2,y-z-w*.23],[x,y-z-w*.58-8],[x+w+2,y-z-w*.23],[x,y-z+3]],c);
  function windows(ctx,x,y,w,h,step=7,lit="#ffe9ae"){
    for(let j=6;j<h-4;j+=step){
      L(ctx,x-w+2,y-j-w*.17,x-2,y-j+1,lit,1.3);
      L(ctx,x+2,y-j-1,x+w-2,y-j-w*.17-1,"#b6eff2",1.2);
    }
  }
  function home(ctx,t,x,y,variant){
    const w=7+(variant%2),h=8+(variant%3)*2;
    B(ctx,x,y,w,h,variant===1?"#e2c5a4":"#cbbca3","#a77d73","#d4bd9e");
    roof(ctx,x,y,w,h,["#b7584e","#44798b","#8b8068","#c47855"][variant]);
    L(ctx,x-3,y-2,x-3,y-6,"#5d493e",2);
    if(variant===3){B(ctx,x+5,y+1,3,5,"#e5d5ba","#a9b6aa","#8a9e8b");}
    D(ctx,x-10,y-4,2.8,"#478e64");
  }
  function apartment(ctx,t,x,y,variant){
    const w=8,h=15+variant*2;
    B(ctx,x,y,w,h,"#d9cbb6","#8daba9","#e2e6d6");
    for(let j=5;j<h-3;j+=6){L(ctx,x-w+2,y-j,x-2,y-j+1,"#ffde9d",2);L(ctx,x+2,y-j-2,x+w-2,y-j-3,"#7ed0d7",2);}
    if(variant===2){B(ctx,x+3,y-h-1,4,5,"#d8e0d7","#789aa0","#d8ebe3");}
    if(variant===3)L(ctx,x,y-h-2,x,y-h-8,"#b4c4b9",1.2);
  }
  function civic(ctx,t,x,y,variant){
    const h=27+variant*4,w=8;
    if(variant===0){ // stepped civic / art deco tower
      B(ctx,x,y,11,11,"#b8b0a0","#7c9096","#e0d8b9");
      B(ctx,x,y-10,8,h-10,"#d6c4a1","#809ba0","#e8dcc2");
      B(ctx,x,y-h+1,5,8,"#b6c3b7","#5f8e9b","#dbe3d4");
      L(ctx,x,y-h-7,x,y-h-13,"#e4d8aa",1.5);
    }else if(variant===1){ // rounded glass office with banded facade
      B(ctx,x,y,w,h,"#79a9b6","#386d84","#c4e7e2");
      for(let j=6;j<h;j+=5)L(ctx,x-w,y-j,x+w,y-j-2,"#c6ecdd",1.4);
      D(ctx,x,y-h-4,3,"#e3d7a7");
    }else if(variant===2){ // tiered office
      B(ctx,x,y,10,h*.52,"#c2c9c2","#76969b","#e2d7b9");
      B(ctx,x,y-h*.52,7,h*.55,"#a7c4bf","#507c8b","#f0e5c8");
      windows(ctx,x,y,10,h*.52,6);
      windows(ctx,x,y-h*.52,7,h*.55,6);
    }else{ // block with rooftop infrastructure
      B(ctx,x,y,10,h,"#b8c8d0","#5e8e9e","#d5e5e2");
      windows(ctx,x,y,10,h,6);
      B(ctx,x-2,y-h,3,5,"#d7d8cb","#789aa1","#f5ead8");
      L(ctx,x+5,y-h-2,x+5,y-h-12,"#dfebdc",1.4);
    }
  }
  function tower(ctx,t,x,y,variant){
    const w=8+(variant===3?2:0),h=48+variant*11+t.style*18;
    if(variant===0){ // slender spire
      B(ctx,x,y,w,h,"#83c7d0","#285b78","#e5e4c9");
      windows(ctx,x,y,w,h,5);
      B(ctx,x,y-h,5,12,"#d3d4c4","#497c88","#ecdfba");
      L(ctx,x,y-h-12,x,y-h-29,"#e4efde",2);
      D(ctx,x,y-h-29,2.5,"#ffd49d");
    }else if(variant===1){ // stacked setback skyscraper
      B(ctx,x,y,11,h*.4,"#b9b6ad","#6d8d94","#e7d8bb");
      B(ctx,x,y-h*.4,9,h*.35,"#98c1c5","#49758b","#d7e9d9");
      B(ctx,x,y-h*.75,6,h*.28,"#6aa9bc","#32647b","#d2e9e6");
      windows(ctx,x,y,11,h*.4,7);
      windows(ctx,x,y-h*.4,9,h*.35,7);
      L(ctx,x,y-h-2,x,y-h-12,"#d6e9e5",2);
    }else if(variant===2){ // twin towers with connecting roof
      B(ctx,x-5,y+1,6,h*.88,"#7cb5c7","#305b7b","#d0e8df");
      B(ctx,x+5,y-1,6,h,"#9fd3d5","#4b718d","#e2ece6");
      windows(ctx,x-5,y+1,6,h*.88,6);
      windows(ctx,x+5,y-1,6,h,6);
      L(ctx,x-5,y-h*.66,x+5,y-h*.66,"#c5e4d7",3);
    }else{ // futuristic cylinder
      B(ctx,x,y,w,h,"#d5c6a4","#8d8b83","#e6dfc6");
      for(let j=5;j<h;j+=5){
        ctx.fillStyle=j%10?"#9cd0d1":"#e8d8a6";
        ctx.beginPath();ctx.ellipse(x,y-j,9,3,0,0,Math.PI);ctx.strokeStyle="#6d9ca2";ctx.lineWidth=1.6;ctx.stroke();
      }
      D(ctx,x,y-h-5,4,"#e1d4a7");
    }
  }
  function drawBuilding(ctx,t,x,y,level){
    const h=hash(t),variant=Math.floor(h*4)%4;
    ctx.save();
    ctx.fillStyle="#0b26334d";ctx.beginPath();ctx.ellipse(x+4,y+4,11,4,0,0,Math.PI*2);ctx.fill();
    if(level===1)home(ctx,t,x,y,variant);
    else if(level===2)apartment(ctx,t,x,y,variant);
    else if(level===3)civic(ctx,t,x,y,variant);
    else tower(ctx,t,x,y,variant);
    ctx.restore();
  }
  function drawLandmark(ctx,t,x,y,motion){
    const k=t.facility;
    if(k==="factory"||k==="power"){
      const power=k==="power";
      B(ctx,x,y,13,power?22:17,power?"#8d9da5":"#b3a995","#506b78","#c9c6b8");
      // Sawtooth roofs and individual smokestacks, with animated vapor.
      for(let i=-1;i<=1;i++){
        const xx=x+i*8;
        P(ctx,[[xx-5,y-17],[xx,y-25],[xx+5,y-17]],i%2?"#bfc9c5":"#e0cba7");
        B(ctx,xx,y-18,2,11+i%2*4,"#bd8c72","#7b7470","#d8c8b6");
        const sway=Math.sin(motion*.7+i)*3;
        D(ctx,xx+sway,y-36-i%2*4,2.5,"#e4ebdf77");
      }
      L(ctx,x-12,y+2,x+12,y+2,"#edc37e",2);
      return true;
    }
    if(k==="dome"||k==="stadium"){
      ctx.fillStyle="#617b83";ctx.beginPath();ctx.ellipse(x,y+1,20,9,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=k==="dome"?"#87c9d6":"#d0c7a7";ctx.beginPath();ctx.ellipse(x,y-8,19,13,0,Math.PI,Math.PI*2);ctx.lineTo(x+19,y+1);ctx.ellipse(x,y+1,19,8,0,0,Math.PI);ctx.fill();
      for(let i=-12;i<=12;i+=6)L(ctx,x+i,y-8,x+i*.6,y-18,"#f2e7c8",1.2);
      L(ctx,x-19,y+2,x+19,y+2,"#f9d88b",2);return true;
    }
    if(k==="pentagon"){
      B(ctx,x,y,15,12,"#b7c4c0","#657e85","#e2e0ce");
      const p=[];for(let i=0;i<5;i++){let a=-Math.PI/2+i*Math.PI*2/5;p.push([x+19*Math.cos(a),y-15+12*Math.sin(a)]);}
      P(ctx,p,"#c3d8d3");for(const q of p)L(ctx,q[0],q[1],x,y-15,"#668e98",1.3);D(ctx,x,y-15,4,"#6fa9ba");return true;
    }
    if(k==="tower"){
      B(ctx,x,y,9,72,"#80b7c5","#346b85","#e3e8df");
      for(let j=8;j<70;j+=8)L(ctx,x-6,y-j,x+6,y-j-2,"#d8ebd9",1.5);
      L(ctx,x,y-72,x,y-99,"#d8eee7",2.5);D(ctx,x,y-100,3,"#ffdb98");return true;
    }
    return false;
  }
  window.CGArchitecture=Object.freeze({drawBuilding,drawLandmark});
})();