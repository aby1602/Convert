(()=>{
const sky=document.getElementById('sky'),ctx=sky.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)'),base=document.createElement('canvas'),g=base.getContext('2d')
let w,h,d,seed,stars=[],planet,frame,x=0,y=0,mx=0,my=0
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function haze(c,x,y,r,col){let a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'transparent');c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r)}
function draw(){
seed=74;stars=[];w=innerWidth;h=innerHeight;d=Math.min(devicePixelRatio,1.7)
base.width=sky.width=w*d;base.height=sky.height=h*d;g.scale(d,d);ctx.scale(d,d)
g.fillStyle='#05071a';g.fillRect(0,0,w,h)
g.globalCompositeOperation='lighter'
haze(g,w*.75,h*.45,w*.53,'#231454');haze(g,0,h*.33,650,'#152a69')
g.save();g.translate(w*.5,h*.42);g.rotate(-.36);g.scale(1,.42)
let R=Math.hypot(w,h)*.64
for(let i=0;i<26000;i++){
let r=R*Math.pow(rand(),.76),a=(i%3)*2.094+2.5*Math.log(r/R+.07)+(rand()+rand()-1)*.62,px=r*Math.cos(a),py=r*Math.sin(a)+(rand()-.5)*65
if(i<950){haze(g,px,py,24+rand()*128,px<0?'#336cff0a':'#913aff0b')}
else{g.fillStyle=i%7?'#a9acff56':'#ffbcf599';let size=rand()*1.65;g.fillRect(px,py,size,size*1.7)}
}g.restore()
for(let i=0;i<w*h/580;i++){let u=w*rand(),v=h*rand(),r=.2+rand()**5*1.18;g.fillStyle='rgba(225,234,255,'+(.25+.68*rand())+')';g.beginPath();g.arc(u,v,r,0,7);g.fill();if(r>1.25){stars.push([u,v,rand()*7]);haze(g,u,v,9,'#8eaeff8a')}}
g.globalCompositeOperation='source-over'
planet=document.createElement('canvas');planet.width=planet.height=1000;let p=planet.getContext('2d');p.translate(500,500);p.rotate(-.37);p.globalCompositeOperation='lighter';haze(p,0,-36,418,'#8459ff9c');p.globalCompositeOperation='source-over'
function rings(start){let prev=seed;seed=199
for(let i=0;i<520;i++){let radius=254+rand()*209;if(radius>390&&radius<407)continue;p.beginPath();p.ellipse(0,0,radius,radius*.22,0,start,start+Math.PI);p.lineWidth=rand()*2;p.strokeStyle='rgba(188,169,255,'+rand()*(radius<380?.37:.16)+')';p.stroke()}seed=prev}
rings(Math.PI)
p.save();p.beginPath();p.arc(0,0,210,0,7);p.clip()
let a=p.createLinearGradient(0,-210,0,210);['#f1c7ff','#ad7bf4','#694fcf','#613598','#263778'].forEach((k,i)=>a.addColorStop(i/4,k));p.fillStyle=a;p.fillRect(-210,-210,420,420)
for(let i=0;i<900;i++){let v=rand()*460-230;p.strokeStyle=i%2?'#ffcaf315':'#29156b1a';p.lineWidth=rand()**5*9;p.beginPath();p.moveTo(-220,v);p.quadraticCurveTo(30,v+46,220,v);p.stroke()}
a=p.createRadialGradient(-137,-165,18,-130,-150,345);a.addColorStop(0,'#fff2');a.addColorStop(.49,'#36156a33');a.addColorStop(.81,'#0a0825de');a.addColorStop(1,'#070820');p.fillStyle=a;p.fillRect(-210,-210,420,420);p.restore();rings(0)
cancelAnimationFrame(frame);paint(0)}
function paint(t){
ctx.drawImage(base,0,0,w,h);x+=(mx-x)*.045;y+=(my-y)*.045
ctx.globalCompositeOperation='lighter'
for(let [u,v,a] of stars){let size=3+2*Math.sin(a+t*.001);ctx.fillStyle='#b1d3ff88';ctx.fillRect(u-size,v-.35,size*2,.7);ctx.fillRect(u-.35,v-size,.7,size*2)}
ctx.globalCompositeOperation='source-over'
let r=Math.min(239,w*.158),u=w*.915+x,v=h*.245+y+5*Math.sin(t*.0006)
if(w<820){r=82;u=w-19;v=103}
ctx.drawImage(planet,u-r,v-r,r*2,r*2)
let l=Math.min(134,w*.09);u=w*.055-x;v=h*.65-y;haze(ctx,u,v,l*1.5,'#397afa88')
let m=ctx.createRadialGradient(u+l*.55,v-l*.88,0,u+l*.4,v-l*.8,l*1.45);m.addColorStop(0,'#bcfaff');m.addColorStop(.14,'#518fff');m.addColorStop(.48,'#25367d');m.addColorStop(.87,'#060c29');ctx.fillStyle=m;ctx.beginPath();ctx.arc(u,v,l*.72,0,7);ctx.fill()
if(!still.matches)frame=requestAnimationFrame(paint)}
addEventListener('pointermove',e=>{mx=(e.clientX/w-.5)*21;my=(e.clientY/h-.5)*16})
let timer;addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(draw,125)});still.addEventListener('change',draw);draw()
})()
