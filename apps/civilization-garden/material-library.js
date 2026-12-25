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

Object.assign(names,{P01:"ギリシャ風石柱",P02:"洋風レンガ柱",P03:"和風木造柱",P04:"モダンコンクリート柱",C01:"洋風レンガ煙突",C02:"石造り煙突",C03:"モダン金属煙突",C04:"工業用大型煙突",F01:"コンクリート土間",F02:"乱形天然石敷き",F03:"テラコッタタイル",F04:"洗い出し仕上げ",D01:"洋風木製玄関",D02:"モダンガラス玄関",D03:"重厚アイアン扉",D04:"和風引き戸"});
function part(id){
let n=Number(id.slice(1))-1,k=id[0],s="",p=["#d9cfb8","#ad7156","#a78150","#bfc4be"],shade=["#968c79","#80503d","#735132","#8d9692"];
const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
if(k==="P"||k==="C"){
let chimney=k==="C",metal=chimney&&n>=2,x=metal?38:30,w=metal?24:40,y=chimney?18:12;
if(metal){s+='<defs><linearGradient id="metal"><stop stop-color="#657574"/><stop offset=".35" stop-color="#e0e5e1"/><stop offset="1" stop-color="#535e5b"/></linearGradient></defs>';s+=rect(x,y,w,72,"url(#metal)");s+='<ellipse cx="50" cy="'+y+'" rx="12" ry="5" fill="#a9b5b1"/><ellipse cx="50" cy="'+y+'" rx="8" ry="3" fill="#303b39"/>';for(let j=0;j<3;j++)s+=rect(x,y+15+j*22,w,3,n===3?"#a65843":"#667471");}
else{s+=path("M30 "+y+"L50 "+(y+10)+"V90L30 80Z",chimney?n===0?p[1]:"#b0ada0":p[n])+path("M50 "+(y+10)+"L70 "+y+"V80L50 90Z",chimney?n===0?shade[1]:"#85877d":shade[n]);if(n===1||chimney){for(let j=0;j<10;j++){let a=y+j*6.5;s+=line("M30 "+a+"l20 10 20 -10","#d2b49b",.7);s+=line("M"+(j%2?36:43)+" "+(a+(j%2?3:6.5))+"v6","#d2b49b",.6);}}else{for(let j=0;j<12;j++)s+=line("M"+(31+j*1.5)+" "+(y+j*.75)+"V"+(80+j*.75),n===0?"#a49a84":"#795333",.45);}
s+=path("M25 "+(y-3)+"L50 "+(y-15)+" 75 "+(y-3)+" 50 "+(y+10)+"Z","#d5c9b4")+path("M25 "+(y-3)+"L50 "+(y+10)+"V"+(y+15)+"L25 "+(y+2)+"Z","#b8ab95")+path("M50 "+(y+10)+"L75 "+(y-3)+"V"+(y+2)+"L50 "+(y+15)+"Z","#958977");if(chimney)s+=path("M35 "+(y-3)+"L50 "+(y-10)+" 65 "+(y-3)+" 50 "+(y+4)+"Z","#303530");}
if(!chimney)s+=path("M24 84L50 97 76 84 50 72Z","#c8c4b6")+path("M24 84L50 97V100L24 87Z","#99998c")+path("M50 97L76 84V87L50 100Z","#777e75");
}else if(k==="F"){
s=rect(0,0,100,100,["#c2c5bd","#9c9e90","#b7a18b","#b7b4a5"][n]);
if(n===0||n===3){for(let j=0;j<(n===3?1450:750);j++)s+='<circle cx="'+(j*37.173%100)+'" cy="'+(j*19.731%100)+'" r="'+(n===3?.4+j%5*.17:.15+j%5*.12)+'" fill="'+(n===3?["#77786e","#d8d2c0","#a28f77","#e2dfd1","#92968c","#b3a58d"][j%6]:j%2?"#e5e7df":"#92998f")+'" opacity=".75"/>';if(n===0)s+=line("M50 0V100 M0 50H100","#888f86",1.2);}
else{let count=n===1?6:7,w=100/count;for(let j=0;j<count*count;j++){let x=j%count*w,y=Math.floor(j/count)*w,c=(n===1?["#c1c0ae","#a8ac9f","#b5b4a4","#929a8f"]:["#b87c59","#c38a64","#aa6e4e","#c18a6a"])[(j*7+Math.floor(j/count))%4];s+=n===1?path("M"+(x+1)+" "+(y+2)+"l"+(w*.5)+" -1 "+(w*.38)+" 4 -1 "+(w*.55)+" -6 2 -7 -2Z",c):rect(x+.6,y+.6,w-1.2,w-1.2,c);s+=line("M"+(x+2)+" "+(y+w-2)+"V"+(y+2)+"h"+(w-4),"#dfc4a5",.6);}}
}else if(k==="D"){
s=rect(17,4,66,96,"#514b40")+rect(21,8,58,92,["#9b6944","#303e43","#4e5551","#a38051"][n]);
if(n===0){for(let j=0;j<45;j++)s+=line("M"+(22+j*1.25)+" 9q2 40 0 90",j%2?"#c09565":"#714b32",.35);for(let y of [15,55])s+=rect(27,y,46,32,"#704c32")+rect(30,y+3,40,26,"#a97a50");}
if(n===1){s+=rect(25,12,50,83,"#789da8")+path("M25 12H48L25 60Z M65 12H75V38L40 95H25Z","#a9c6cc")+line("M50 12V95","#34454b",2)+line("M45 48V65 M55 48V65","#d5dfdf",2);}
if(n===2){s+=path("M27 47V32A23 23 0 0 1 73 32V47Z","#758f96");for(let x of [34,42,50,58,66])s+=line("M"+x+" 22V47","#343b37",1.6);s+=rect(27,55,46,36,"#343b37")+rect(30,58,40,30,"#59615b")+line("M50 60Q30 73 50 85Q70 73 50 60Z","#a79b7c",1.4);}
if(n===3){s+=rect(24,12,52,83,"#e0c28b");for(let j=0;j<=10;j++)s+=line("M"+(24+j*5.2)+" 12V95","#785735",1.3);for(let y of [12,33,54,75,95])s+=line("M24 "+y+"H76","#785735",1.5);s+=line("M50 8V100","#62482e",3)+line("M46 55V64 M54 55V64","#463e31",2);}
if(n===0||n===2)s+='<circle cx="73" cy="51" r="2.5" fill="#d9bb70"/>';s+=rect(13,97,74,3,"#bcb8aa");
}
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'+s+'</svg>';
}

Object.assign(names,{E01:"棟瓦",E02:"破風板",E03:"軒・垂木",E04:"雨樋・竪樋"});
function edge(id){
let s="",n=Number(id.slice(1));
const p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
if(n===1){for(let j=0;j<8;j++){let x=8+j*10.5,y=30+j*5.25;s+=p("M"+x+" "+y+"q5 -12 12 -5l8 4q-7 -7 -12 5Z","#bd805e")+p("M"+x+" "+y+"l12 6 8 -7 -12 -6Z","#965b43")+line("M"+x+" "+y+"q5 -12 12 -5","#e2ac83",1);}}
if(n===2){s+=p("M5 70L50 15 95 70V77L50 23 5 77Z","#e5d8bc")+p("M5 77L50 23 95 77V82L50 30 5 82Z","#aa9578")+line("M5 70L50 15 95 70","#f3e9d2",1.5);}
if(n===3){s+=p("M5 30L95 75V82L5 37Z","#d0ae7c");for(let j=0;j<8;j++){let x=7+j*11,y=39+j*5.5;s+=p("M"+x+" "+y+"l12 -6 5 2 -12 6v5l-5 -2Z","#8c603b")+p("M"+x+" "+y+"l12 -6 5 2 -12 6Z","#c6a16b");}s+=p("M5 30L95 75V81L5 36Z","#e5d7ba");}
if(n===4){s+=p("M5 15L50 38 95 15V21L50 45 5 22Z","#526765")+line("M5 15L50 38 95 15","#a6b9b5",2);s+=line("M50 43Q50 50 57 53V85Q57 90 63 92","#3d514e",6)+line("M50 43Q50 50 57 53V85Q57 90 63 92","#8fa4a0",2.5);for(let y of [62,78])s+=line("M53 "+y+"h8","#4c5f5b",1.5);}
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'+s+'</svg>';
}
Object.assign(names,{B01:"コンクリート布基礎",B02:"天然石積み基礎",B03:"木造高床式基礎",B04:"段差対応型基礎"});
function base(id){let n=Number(id.slice(1)),s="",p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
if(n===3){for(let [x,y] of [[22,39],[50,53],[78,39],[50,24]]){s+=p("M"+(x-6)+" "+(y+30)+"l6 -3 7 3 -6 3Z","#a8aaa0")+p("M"+(x-3)+" "+y+"l4 2v30l-4 -2Z","#a27b4e")+p("M"+(x+1)+" "+(y+2)+"l4 -2v30l-4 2Z","#735337");}s+=p("M12 33L50 14 88 33 50 52Z","#c5a577")+p("M12 33L50 52V58L12 39Z","#a18056")+p("M50 52L88 33V39L50 58Z","#876745");for(let j=0;j<9;j++)s+=line("M"+(12+j*4.2)+" "+(33-j*2.1)+"l38 19","#8c6d48",.6);}
else{s+=p("M10 39L50 59 90 39V67L50 87 10 67Z",n===2?"#aaa99c":"#b9bdb4")+p("M50 59L90 39V67L50 87Z",n===2?"#85897e":"#8e9890");if(n===2){for(let r=0;r<4;r++)for(let j=0;j<6;j++){let x=10+j*6.6,y=39+j*3.3+r*7;s+=p("M"+x+" "+y+"l5 2 1 4 -3 1 -3 -2Z",["#c0bfb1","#9a9e92","#b2b5a8"][(r+j)%3]);x=50+j*6.6;y=59-j*3.3+r*7;s+=p("M"+x+" "+y+"l5 -2 1 4 -3 3 -3 -1Z",["#92998e","#a5aa9d","#7e887c"][(r+j)%3]);}}else{for(let j=0;j<220;j++){let x=11+j*37.1%38,y=40+j*17.3%25+(x-10)*.5;s+='<circle cx="'+x+'" cy="'+y+'" r=".25" fill="'+(j%2?"#d9ddd4":"#8e978e")+'"/>';}}s+=p("M8 36L50 15 92 36 50 57Z","#d5d7cc")+p("M8 36L50 57V62L8 41Z","#b6bbb0")+p("M50 57L92 36V41L50 62Z","#919c91")+p("M15 36L50 19 85 36 50 53Z","#aaa99b");if(n===1)s+=p("M20 52l8 4v4l-8 -4Z M36 60l8 4v4l-8 -4Z","#58645d");if(n===4)s+=p("M10 67L50 87 90 67V73L50 93 10 73Z","#858f86")+p("M62 82L78 74 91 81 75 89Z","#d1d4c9")+p("M62 82L75 89V94L62 87Z","#a8afa4");}
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'+s+'</svg>';}
Object.assign(names,{S01:"天然石階段",S02:"木製階段",S03:"鉄製階段",S04:"コンクリート階段"});
function stairs(id){let n=Number(id.slice(1))-1,s="",p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';for(let j=6;j>=0;j--){let x=8+j*6,y=70-j*6.5;s+=p("M"+x+" "+y+"l30 15 8 -4 -30 -15Z",["#c0bdb0","#bc9869","#7e9292","#c9cec5"][n])+p("M"+x+" "+y+"l30 15v4l-30 -15Z",["#96978a","#947046","#536666","#a1aaa1"][n])+p("M"+(x+30)+" "+(y+15)+"l8 -4v4l-8 4Z",["#797f73","#725235","#3e5252","#818d83"][n]);for(let k=0;k<25;k++){let a=k*7.13%27,b=k*3.71%3;s+=line("M"+(x+1+a)+" "+(y+a*.5-b)+"l"+(n===1?"3 1.5":"1 .5"),["#8e9286","#795737","#b5c4c2","#939e94"][n],.3);}if(n===0)s+=line("M"+(x+10)+" "+(y+5)+"l8 -4 M"+(x+20)+" "+(y+10)+"l8 -4","#8d9185",.5);}if(n===1||n===2){let c=n===1?"#795635":"#425857";for(let side of [0,1]){for(let j of [0,2,4,6])s+=line("M"+(8+j*6+side*30)+" "+(70-j*6.5+side*15)+"v-16",c,n===1?2:1.4);s+=line("M"+(8+side*30)+" "+(54+side*15)+"l36 -39",c,n===1?2.5:1.7);}}return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'+s+'</svg>';}
Object.assign(names,{L01:"木製バルコニー",L02:"装飾アイアンバルコニー",L03:"モダンガラスバルコニー",L04:"クラシック石造バルコニー"});
function balcony(id){let n=Number(id.slice(1))-1,s="",p=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';let c=["#88613e","#39423e","#738581","#c9bda5"][n];s+=p("M8 52L66 81 94 67 36 38Z",["#b38d5e","#b4b6ac","#c2c9c3","#d2c7af"][n])+p("M8 52L66 81V86L8 57Z",c)+p("M66 81L94 67V72L66 86Z","#8b9184");for(let j=0;j<9;j++)s+=line("M"+(8+j*6.4)+" "+(52+j*3.2)+"l28 -14",n===0?"#89653e":"#a6aca0",.5);if(n===2)s+='<path d="M8 31L66 60V81L8 52Z M66 60L94 46V67L66 81Z" fill="#91c4ce" opacity=".55"/><path d="M12 35L22 40 12 49Z M40 48L50 53 40 63Z" fill="#e3f4f3" opacity=".65"/>';let count=n===2?4:12;for(let j=0;j<count;j++){let x=8+j*58/(count-1),y=52+j*29/(count-1);s+=line("M"+x+" "+y+(n===3?"q-2 -4 0 -10q2 -4 0 -11":"v-21"),c,n===3?3.5:n===0?2.3:1.2);if(n===1&&j<count-1)s+=line("M"+x+" "+(y-10)+"q6 -6 5 3q-6 6 -5 -3",c,.8);}for(let j=0;j<6;j++)s+=line("M"+(66+j*5.6)+" "+(81-j*2.8)+"v-21",c,n===3?3:n===0?2.3:1.2);s+=line("M8 31L66 60 94 46",["#b08a58","#424c46","#b9c8c6","#e7deca"][n],n===3?4:2.3)+line("M8 52L66 81 94 67",c,1.8);return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'+s+'</svg>';}
g.ArchitectureMaterials={names,svg:id=>id[0]==="L"?balcony(id):id[0]==="S"?stairs(id):id[0]==="B"?base(id):id[0]==="E"?edge(id):/^[PCFD]/.test(id)?part(id):svg(id)};
})(globalThis);
