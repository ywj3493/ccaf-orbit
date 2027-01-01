/* Pixel sprites and procedurally shaded planetary surfaces */
const sprites = (()=>{
const cache={};
function raster(w,h,fn){
 const b=document.createElement('canvas');b.width=w;b.height=h;
 const c=b.getContext("2d");c.imageSmoothingEnabled=false;
 function fill(x,y,a,d,q){c.fillStyle=q;c.fillRect(x,y,a,d)}
 const pt=(x,y,q)=>fill(x,y,1,1,q);
 function oval(x,y,w,h,q){for(let j=-h;j<=h;j++){let k=Math.round(w*Math.sqrt(1-j*j/h/h));fill(x-k,y+j,k*2+1,1,q)}}
 function block(x,y,w,h,r,q){for(let j=0;j<h;j++){let a=Math.max(0,r-j,r-h+1+j);fill(x+a,y+j,w-2*a,1,q)}}
 fn(pt,fill,oval,block);
 return b.toDataURL();
}
const color=s=>s.split(' ').map(c=>'#'+c);
const ink='#090c32';
function pixels(rows,p){return raster(Math.max(...rows.map(x=>x.length)),rows.length,put=>rows.forEach((row,y)=>[...row].forEach((k,x)=>{if(p[k])put(x,y,p[k])})))}
cache.star=pixels([
'.....oo.....','.....yy.....','....oWWo....','....yyyy....','ooooyyyyoooo','oyyWyyyyyyyo','.oyyyyyyyyo.','..oyyyyyyo..','...yyyyyy...','..oyyoyyyo..','..oyoooooo..','..oo....oo..'
],{o:'#f09928',W:'#fffada',y:'#ffdc47'});
cache.rocket=pixels([
'.................kkkkkk',
'..............kkkrrrrok',
'............kkwwrrrrook',
'...........kwwwwrrrrsok',
'..........kwwwwwwrrrsk.',
'.........kwwwwwwwwrrok.',
'.....kkkkwwwbbwwwwwsk..',
'...kkrrkwwwbCCbbwwwsk..',
'..krrrrkwwbCWCCbwwsdk..',
'.krrosskwwbCCCbbwsdk...',
'kookkkkwwwwbbbwwssdk...',
'......ksswwwwwwssdk....',
'.....kbksswwwssddrk....',
'.....kbbkssssddkrrk....',
'...y..kbbkddkkkrrok....',
'..oyo..kbkk..krrok.....',
'..yyww..k....krok......',
'oyyywy..o....kok.......',
'.oyyy..y....kok........',
'..yy..o.....kk.........',
'.oy....................',
'y......................'
],{k:ink,b:'#28305f',w:'#fffef0',s:'#bcd1ef',d:'#647ac2',r:'#fa5353',o:'#fb9230',y:'#ffe44c',C:'#31ccf8',W:'#dbffff'});
function rand(x,y){let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967295}
function noise(x,y){
 let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
 return (rand(i,j)*(1-a)+rand(i+1,j)*a)*(1-b)+(rand(i,j+1)*(1-a)+rand(i+1,j+1)*a)*b
}
const palettes=[
['172670 163995 1950c5 1d74e1 228ff6 34b5ff 64d9ff 9aeeff e9ffff','124c79 116b78 109475 15b380 48d882 81ed89 b0fba2 deffce f1ffed','627acb 80a8eb 94cefa bbe6fe d9faff f5ffff ffffff ffffff ffffff'],
['5c214c 8c2851 b53442 e55238 f87637 ff9b44 ffc463 ffd489 ffe7ac','511e4a 712149 902948 ad3331 ce5030 e66623 fc8945 fba859 fcc388'],
['361976 512794 6636c3 8850e1 a76dff bc85ff d7a5ff e6c1ff f8e3ff','301860 432185 5d30ae 8040cc 9852e8 a968f4 b179fe d48cff eb9eff'],
['074765 086681 078993 0aa497 27c998 47e8a3 84feb5 bfffd8 effff3','143879 13537e 086c84 139997 2dbba2 2ccf9f 46eba7 77ffba b8ffd6'],
['57185d 84236f b83281 e84a93 fa64a2 ff84a5 ffaab9 ffd1d0 ffe6d7','451557 79236a 9d2679 c73477 ea488f f26390 ff779d ff98ac ffd7af']
].map(a=>a.map(color));
function planet(id){
 const pal=palettes[id-1],R=id==3?27:29;
 return raster(108,84,(dot,fill,oval)=>{
 const ring=(fore)=>{
 for(let j=-29;j<=29;j++)for(let i=-53;i<=53;i++){
 let a=.94*i-.34*j,b=.34*i+.94*j,d=Math.hypot(a,b*4.5);
 if((b>=0)!=fore||d<33||d>54||(d>47&&d<49))continue;
 const q=d>53?'#7057bf':d>49?'#ecb8ff':d>44?'#ae6cde':d>41?'#ffe7ce':d>38?'#ffd5a6':d>34?'#ffb8de':'#bc75c9';
 dot(i+54,j+42,q)
 }}
 if(id===3)ring(false);
 for(let j=-R-1;j<=R+1;j++)for(let i=-R-1;i<=R+1;i++){
 let x=i/R,y=j/R,d=Math.hypot(x,y),z=Math.sqrt(Math.max(0,1-d*d));
 if(d>1.025)continue;
 const u=Math.asin(x/(Math.hypot(z,x)||1))*4+id*6,v=Math.asin(Math.max(-1,Math.min(1,y)))*4;
 const n=noise(u,v)+.45*noise(2*u,2*v)+.2*noise(5*u,5*v);
 const f=rand(i,j)-.5;
 let L=2+5*(-.51*x-.64*y+.55*z),type=0;
 if(id===1){
 const t=noise(u*.66,v*.67)*.67+.38*n;
 if(t>.665){type=1; L+=t>.82?.6:-.5}
 else if(t>.61)L+=1.15;
 const cl=noise(u*.8+1,v*3.3+x)+.2*noise(u*2,v*5);
 if(cl>.85||y<-.89){type=2;L+=1}
 }else if(id===2){
 L+=Math.floor(n*3)-2;
 for(let [a,b,rx,ry] of [[-14,-8,6,7],[-8,-17,3,3],[10,12,8,7],[18,-6,4,5],[7,-10,2,2],[-14,15,4,4],[-20,10,2,2],[0,6,2,2],[0,-21,4,3],[19,4,2,2]]){
 let h=Math.hypot((i-a)/rx,(j-b)/ry);
 if(h<1){type=1;L+=j-b<0?-1.6:-.6}
 else if(h<1.28)L+=j-b>=0?1.7:-.6
 }
 }else if(id===3||id===4){
 const w= y*10+x*(id===3?3:-3)+z*2+(id===4?1.9:.47)*n;
 const k=Math.sin(w*1.77)+.3*Math.sin(w*4)+.22*f;
 if(k>.46)type=1; if(k<-.6)L+=1.05;if(k>.84)L-=.72;
 if(id===4&&noise(u*.75+6,v*2-x)>.78)L+=1;
 }else {
 const t=Math.sin((x*.25+y)*9+n*2.1)+.8*n;
 if(t>1.01)type=1;
 if(n>1.07)L+=1.2;if(n<.52)L-=1.2;if(t<-.18)L+=.96
 }
 if(d>.945)L+=d>.993?2.3:1;
 if(d>.99&&x+y<0)L=8;
 dot(i+54,j+42,pal[type][Math.max(0,Math.min(8,Math.floor(L+f*.48)))])
 }
 if(id===3)ring(true);
 if(id===5){oval(84,17,6,6,'#95519b');oval(83,16,5,5,'#f78eb3');oval(82,15,4,4,'#ffc9ce');fill(80,13,2,2,'#fffddc');fill(84,15,2,2,'#f794b6')}
 });
}
for(let i=1;i<6;i++)cache['p'+i]=planet(i);
cache.pilot=raster(57,57,(pt,draw,oval,block)=>{
const [edge,deep,shade,mid,light,white,glass,sky,aqua,orange,yellow]=color('090d2e 222751 5d6daa 9aade1 d5e3ff fffefa 102450 208ddd 6dfff8 fe7c48 ffd46d');
draw(7,13,2,29,edge);draw(8,14,1,27,mid);oval(8,11,2,2,edge);draw(7,10,3,3,orange);pt(7,10,white);
block(3,28,18,27,3,edge);block(5,29,13,25,2,shade);draw(5,32,3,17,mid);draw(5,36,3,4,orange);
block(9,38,36,23,7,edge);block(11,39,31,23,6,mid);block(16,39,25,22,4,light);
block(34,40,14,18,4,edge);block(36,41,10,15,2,mid);draw(38,42,6,4,white);
block(19,40,20,5,1,shade);draw(23,46,11,2,white);
block(21,48,15,9,1,deep);draw(23,50,11,6,shade);draw(24,51,4,2,orange);draw(29,51,4,2,aqua);
block(7,42,14,17,4,edge);block(9,43,11,15,4,mid);block(10,43,9,9,2,white);draw(9,50,11,3,orange);draw(11,50,5,2,yellow);
block(9,3,38,39,11,edge);block(10,4,36,37,10,shade);block(10,4,36,35,10,mid);block(11,4,34,31,9,light);block(14,5,28,24,7,white);
draw(22,4,15,2,white);draw(16,7,6,2,white);
block(16,10,33,27,7,mid);block(17,11,32,25,7,edge);block(19,13,28,21,6,sky);block(20,13,27,20,5,glass);block(22,14,23,18,5,edge);block(22,15,23,14,4,deep);block(22,18,24,11,4,glass);
draw(25,14,12,1,sky);draw(23,15,7,2,aqua);draw(21,17,4,2,'#bbffff');draw(21,20,2,2,sky);draw(41,15,2,1,mid);
for(let x of [30,40]){draw(x,21,3,6,sky);draw(x,21,2,5,aqua);draw(x,21,2,2,white)}
draw(31,31,9,1,sky);draw(26,30,5,1,shade);draw(40,30,3,1,shade);draw(34,36,5,2,white);
block(7,17,10,15,2,edge);block(8,18,8,13,2,shade);block(8,18,6,11,2,white);draw(9,21,4,6,orange);draw(9,21,2,4,yellow);draw(14,19,1,10,mid);
block(31,44,24,16,2,edge);block(32,45,22,15,2,sky);block(33,46,20,13,1,deep);draw(34,46,17,1,aqua);draw(38,50,7,1,sky);draw(38,52,4,1,aqua);draw(38,54,10,1,shade);
block(28,50,9,8,2,edge);block(29,51,7,7,1,light);draw(29,53,6,2,mid);
block(48,50,8,8,2,edge);block(49,51,6,6,1,white);draw(49,53,6,2,mid);
});
return cache;
})();
function sprite(n,cl=''){return '<img alt="" draggable="false" class="sprite '+cl+'" src="'+sprites[n]+'">'}
