/* Reconstructed reusable SVG material swatches from approved Architecture LAB prototypes. */
(function(g){
const palettes={W01:["#a65e48","#b57356","#97513e","#bc8060"],W02:["#e3ddc9","#b4aa94","#f8f2df","#c9c1ae"],W03:["#b69265","#aa8457","#c19b6c","#b08b60"],W04:["#b5b3a5","#a6a89d","#93998f","#c2bfb0"],R01:["#ad694e","#bd7959","#a05c45","#c18463"],R02:["#525d63","#647078","#49565e","#58656d"],R03:["#45605d","#78938b","#627f77","#3c5753"],R04:["#9f805a","#b49870","#806344","#a58b68"]};
const names={W01:"赤レンガ",W02:"漆喰",W03:"木製サイディング",W04:"天然石積み",R01:"洋風テラコッタ瓦",R02:"天然スレート",R03:"ガルバリウム鋼板",R04:"木製シングル",N01:"洋風格子窓",N02:"モダン大型窓",N03:"クラシックアーチ窓",N04:"和風木格子窓"};
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
const line=(d,c,w=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
function svg(id){let p=palettes[id],s="";
if(p){s=rect(0,0,100,100,p[0]);let rows=id==="W03"?9:12, h=100/rows;
if(id==="W02"){for(let i=0;i<650;i++)s+='<circle cx="'+(i*37.173%100)+'" cy="'+(i*17.319%100)+'" r="'+(.2+i%4*.18)+'" fill="'+p[i%4]+'" opacity=".45"/>';}
else if(id==="R03"){for(let i=0;i<8;i++){for(let j=0;j<10;j++)s+=rect(i*12.5+j*1.25,0,1.25,100,p[Math.min(3,Math.floor(j/2.5))]);s+=line("M"+(i*12.5+1)+" 0V100","#a3b8ad",1.3)+line("M"+(i*12.5+2.5)+" 0V100","#344e49");}}
else{let w=id==="W03"?100:id==="W01"?16:id==="W04"?15:10;for(let r=0;r<rows;r++)for(let x=-(r%2)*w/2;x<100;x+=w){s+=rect(x,r*h,w-.7,h-.8,p[(r*7+Math.round(x/w+2))%4]);s+=line("M"+x+" "+(r*h+h-.9)+"h"+(w-.7),"#554c43",.65);if(id==="R01")s+=line("M"+(x+2)+" "+(r*h+1)+"v"+(h-2),"#dfaa83",1.2);}
for(let i=0;i<350;i++){let x=i*37.71%100,y=i*13.37%100;s+=line("M"+x+" "+y+(id==="R04"?"v":"h")+(1+i%3*.5),i%2?p[1]:p[2],.35);}}
}else if(names[id]){let arch=id==="N03",wood=id==="N04",modern=id==="N02",frame=wood?"#76583b":modern?"#303b3f":"#f4ead8",glass=wood?"#c9a46d":"#789da9";s='<defs><linearGradient id="glass" x2=".8" y2="1"><stop stop-color="'+(wood?"#f0d5a1":"#b6d4dc")+'"/><stop offset="1" stop-color="'+(wood?"#93754f":"#344f61")+'"/></linearGradient></defs>';if(arch){s+='<path d="M15 95V40A35 35 0 0 1 85 40V95Z" fill="#e4d0ac"/><path d="M21 89V40A29 29 0 0 1 79 40V89Z" fill="url(#glass)"/>'+line("M50 11V89 M21 40H79 M21 65H79 M30 20L50 40 70 20",frame,3);}else{let x=id==="N01"?24:5,w=100-2*x;s+=rect(x,5,w,90,frame)+rect(x+4,9,w-8,82,"url(#glass)");for(let i=1;i<(wood?10:modern?3:2);i++){let n=wood?10:modern?3:2;s+=line("M"+(x+4+(w-8)*i/n)+" 9V91",frame,wood?1.5:3);}for(let i=1;i<(wood?6:modern?2:3);i++){let n=wood?6:modern?2:3;s+=line("M"+(x+4)+" "+(9+82*i/n)+"h"+(w-8),frame,2);}if(id==="N01")for(let x of [3,79]){s+=rect(x,5,18,90,"#42675c");for(let j=0;j<15;j++)s+=line("M"+(x+2)+" "+(8+j*5.7)+"h14","#87a297",1.4);}}}else throw Error("Unknown material "+id);
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><clipPath id="bounds"><rect width="100" height="100"/></clipPath></defs><g clip-path="url(#bounds)">'+s+'</g></svg>';}
g.ArchitectureMaterials={names,svg};
})(globalThis);
