'use strict';
const AU=149597870.7,TAU=Math.PI*2;
// km, days; all orbital planes are flattened for this educational model.
const bodies=[{id:'sun',name:'太陽',r:695700,a:0,e:0,p:0,c:'#ffd37a',parent:null}];
const planets=[
['mercury','水星',2439.4,.38709927,.20563593,.2408467,'#b8a69a'],
['venus','金星',6051.8,.72333566,.00677672,.61519726,'#e2c28e'],
['earth','地球',6371.0084,1.00000261,.01671123,1.0000174,'#4e9fd0'],
['mars','火星',3389.5,1.52371034,.09339410,1.8808476,'#ce7a56'],
['jupiter','木星',69911,5.202887,.04838624,11.862615,'#c7a88e'],
['saturn','土星',58232,9.53667594,.05386179,29.447498,'#dac79c'],
['uranus','天王星',25362,19.18916464,.04725744,84.016846,'#8bcfd8'],
['neptune','海王星',24622,30.06992276,.00859048,164.79132,'#4b77dc']];
planets.forEach(([id,name,r,a,e,p,c],i)=>bodies.push({id,name,r,a:a*AU,e,p:p*365.25,c,parent:'sun',phase:i*.87,angle:i*.7}));
const moons=[
['moon','月球','earth',1737.4,384400,.0554,27.322],
['phobos','火衛一','mars',11.08,9375,.015,.3187],['deimos','火衛二','mars',6.2,23457,0,1.2625],
['io','木衛一・埃歐','jupiter',1821.49,421800,.004,1.769138],['europa','木衛二・歐羅巴','jupiter',1560.8,671100,.009,3.551181],['ganymede','木衛三・蓋尼米德','jupiter',2631.2,1070400,.001,7.154553],['callisto','木衛四・卡利斯托','jupiter',2410.3,1882700,.007,16.689018],
['mimas','土衛一・米瑪斯','saturn',198.2,186000,.020,.942422],['enceladus','土衛二・恩塞拉多斯','saturn',252.1,238400,.005,1.370218],['tethys','土衛三・特提斯','saturn',531.1,295000,.001,1.887802],['dione','土衛四・狄俄涅','saturn',561.4,377700,.002,2.736916],['rhea','土衛五・瑞亞','saturn',763.5,527200,.001,4.518212],['titan','土衛六・泰坦','saturn',2574.76,1221900,.029,15.945448],['iapetus','土衛八・伊阿珀托斯','saturn',734.3,3561700,.028,79.331002],
['miranda','天衛五・米蘭達','uranus',235.8,129846,.001,1.413479],['ariel','天衛一・艾瑞爾','uranus',578.9,190929,.001,2.520379],['umbriel','天衛二・烏姆柏里厄','uranus',584.7,265986,.004,4.144176],['titania','天衛三・泰坦妮亞','uranus',788.9,436298,.002,8.705867],['oberon','天衛四・奧伯隆','uranus',761.4,583511,.002,13.463234],['triton','海衛一・崔頓','neptune',1352.6,354800,0,-5.8792]];
moons.forEach(([id,name,parent,r,a,e,p],i)=>bodies.push({id,name,parent,r,a,e,p,c:id==='titan'?'#d7aa60':'#c1c5ce',phase:i*1.93,angle:i*.47}));
const byId=Object.fromEntries(bodies.map(b=>[b.id,b]));
function localPosition(b,days){if(!b.parent)return{x:0,y:0};const M=((days%b.p)/b.p*TAU+(b.phase||0))%TAU;let E=M;for(let i=0;i<10;i++)E-=(E-b.e*Math.sin(E)-M)/(1-b.e*Math.cos(E));const x=b.a*(Math.cos(E)-b.e),y=b.a*Math.sqrt(1-b.e*b.e)*Math.sin(E),v=b.angle||0;return{x:x*Math.cos(v)-y*Math.sin(v),y:x*Math.sin(v)+y*Math.cos(v)}}
function positions(days){const p={};for(const b of bodies){const q=localPosition(b,days),o=p[b.parent]||{x:0,y:0};p[b.id]={x:q.x+o.x,y:q.y+o.y}}return p}
if(typeof module!=='undefined')module.exports={AU,bodies,byId,localPosition,positions};
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id),canvas=$('sky'),ctx=canvas.getContext('2d');let W=800,H=600,dpr=1,k=2e7,days=0,last=0,playing=true,dir=1,selected='sun',camera={x:0,y:0},points={},screen=[],transition=null;
for(const b of bodies){const o=document.createElement('option');o.value=b.id;o.textContent=(b.parent&&b.parent!=='sun'?'　':'')+b.name;$('target').append(o)}
const fmt=n=>n.toLocaleString('zh-TW',{maximumFractionDigits:2});
function selectedBody(){return byId[selected]}
function clampK(v){return Math.max(.01,Math.min(1e8,v))}
function resize(){const r=canvas.getBoundingClientRect();W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
function setZoom(v){transition=null;k=clampK(v);$('zoom').value=Math.log10(k)}
function focus(id,mode){selected=id;$('target').value=id;$('follow').checked=true;const b=byId[id],children=bodies.filter(t=>t.parent===id);let extent=mode==='close'?b.r*3.5:Math.max(b.r*5,...children.map(t=>t.a*(1+t.e)*1.22));if(id==='sun'&&mode!=='close')extent=36*AU;transition={from:{...camera},log:Math.log(k),end:clampK(extent/(Math.min(W,H)/2)),start:performance.now()};updateInfo()}
function updateInfo(){const b=selectedBody();$('name').textContent=b.name;$('info').innerHTML='<div>平均直徑<strong>'+fmt(b.r*2)+' 公里</strong></div><div>繞行對象<strong>'+(b.parent?byId[b.parent].name:'—')+'</strong></div><div>軌道半長軸<strong>'+(b.a?fmt(b.a)+' 公里':'—')+'</strong></div><div>公轉週期<strong>'+(b.p?fmt(Math.abs(b.p))+' 天'+(b.p<0?'（逆行）':''):'—')+'</strong></div>';}
function projection(p){return{x:W/2+(p.x-camera.x)/k,y:H/2-(p.y-camera.y)/k}}
function draw(){ctx.fillStyle='#060b14';ctx.fillRect(0,0,W,H);for(let i=0;i<110;i++){ctx.fillStyle=i%3?'#8098b233':'#b8d2ed66';ctx.fillRect((i*173.37)%W,(i*i*19.31)%H,1,1)}points=positions(days);const now=performance.now(),goal=points[selected];if(transition){let t=Math.min(1,(now-transition.start)/1000);t=t*t*(3-2*t);camera.x=transition.from.x+(goal.x-transition.from.x)*t;camera.y=transition.from.y+(goal.y-transition.from.y)*t;k=Math.exp(transition.log+(Math.log(transition.end)-transition.log)*t);if(t>=1)transition=null}else if($('follow').checked)camera={...goal};$('zoom').value=Math.log10(k);
for(const b of bodies){if(!b.parent)continue;const a=b.a/k;if(a<8||a>Math.max(W,H)*20)continue;const o=points[b.parent],v=b.angle||0,center=projection({x:o.x-b.a*b.e*Math.cos(v),y:o.y-b.a*b.e*Math.sin(v)});ctx.beginPath();ctx.strokeStyle=b.parent==='sun'?'#758cae36':'#86c9c644';ctx.lineWidth=1;ctx.ellipse(center.x,center.y,a,a*Math.sqrt(1-b.e*b.e),-v,0,TAU);ctx.stroke()}
screen=[];const labels=[];for(const b of bodies){const p=projection(points[b.id]),r=b.r/k;if(p.x+r<0||p.x-r>W||p.y+r<0||p.y-r>H)continue;if(r>=Math.max(W,H)*100){ctx.fillStyle=b.c;ctx.fillRect(0,0,W,H)}else if(r>.08){const g=ctx.createRadialGradient(p.x-r*.32,p.y-r*.3,r*.05,p.x,p.y,r);g.addColorStop(0,b.c);g.addColorStop(.6,b.c);g.addColorStop(1,b.id==='sun'?'#db7d2d':'#182330');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,r,0,TAU);ctx.fill()}
screen.push({id:b.id,x:p.x,y:p.y,r:Math.max(r,10)});if($('markers').checked){const parent=byId[b.parent];if(parent&&parent.parent&&b.a/k<18&&b.id!==selected)continue;ctx.strokeStyle=b.id===selected?'#a6f8dc':'#a6b9cf88';ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(5,r+5),0,TAU);ctx.stroke();ctx.font='14px system-ui';const label=b.name.split('・')[0],lw=ctx.measureText(label).width;const lx=p.x+Math.max(10,r+10),ly=p.y+4;if(lx+lw<W&&ly>20&&ly<H-45&&!labels.some(q=>Math.abs(q.y-ly)<18&&lx<q.x+q.w+5&&lx+lw>q.x)){ctx.fillStyle=b.id===selected?'#c1ffe9':'#c3d3e7';ctx.fillText(label,lx,ly);labels.push({x:lx,y:ly,w:lw})}}}
const distance=k*Math.min(120,W*.2),pow=10**Math.floor(Math.log10(distance)),nice=[5,2,1].map(n=>n*pow).find(n=>n<=distance)||pow/2;$('scale').style.width=(nice/k)+'px';$('scale').textContent=nice>=AU?fmt(nice/AU)+' AU':fmt(nice)+' km';$('clock').textContent='模擬經過 '+fmt(days)+' 天';const b=selectedBody();$('badge').textContent='大小與距離同一比例 · '+fmt(k)+' km／像素';$('warning').textContent=Math.abs(Number($('speed').value))>(b.p?Math.abs(b.p):1)*3?'高速播放，快速軌道可能跳動':'';
}
function frame(t){const dt=last?Math.min((t-last)/1000,.1):0;last=t;if(playing)days+=dt*Number($('speed').value)*dir;draw();requestAnimationFrame(frame)}
$('target').onchange=()=>focus($('target').value,'system');$('close').onclick=()=>focus(selected,'close');$('system').onclick=()=>{const b=selectedBody();focus(b.parent&&b.parent!=='sun'?b.parent:b.id,'system')};$('all').onclick=()=>focus('sun','system');$('inner').onclick=()=>{focus('sun','system');transition.end=2*AU/(Math.min(W,H)/2)};$('plus').onclick=()=>setZoom(k/2);$('minus').onclick=()=>setZoom(k*2);$('zoom').oninput=()=>setZoom(10**Number($('zoom').value));$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'暫停':'播放'};$('reverse').onclick=()=>{dir*=-1;$('reverse').textContent=dir===1?'順向':'倒轉'};$('reset').onclick=()=>{days=0};$('follow').onchange=()=>{transition=null};
function zoomAt(f,x,y){const old=k;setZoom(k*f);if(!$('follow').checked){camera.x+=(x-W/2)*(old-k);camera.y-=(y-H/2)*(old-k)}}
canvas.addEventListener('wheel',e=>{e.preventDefault();const r=canvas.getBoundingClientRect();zoomAt(Math.exp(Math.max(-1,Math.min(1,e.deltaY*.002))),e.clientX-r.left,e.clientY-r.top)},{passive:false});
const pointers=new Map();let dragged=false,start=null;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});start={x:e.clientX,y:e.clientY};dragged=false};
canvas.onpointermove=e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId),next={x:e.clientX,y:e.clientY};if(Math.hypot(next.x-start.x,next.y-start.y)>5)dragged=true;transition=null;if(pointers.size===2){const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1],d0=Math.hypot(old.x-other.x,old.y-other.y),d1=Math.hypot(next.x-other.x,next.y-other.y),r=canvas.getBoundingClientRect();if(d1>1)zoomAt(d0/d1,(next.x+other.x)/2-r.left,(next.y+other.y)/2-r.top)}else{$('follow').checked=false;camera.x-=(next.x-old.x)*k;camera.y+=(next.y-old.y)*k}pointers.set(e.pointerId,next)};
canvas.onpointerup=e=>{if(!dragged&&pointers.size===1){const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,hit=screen.filter(p=>Math.hypot(p.x-x,p.y-y)<=p.r).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(hit){selected=hit.id;$('target').value=selected;updateInfo()}}pointers.delete(e.pointerId)};canvas.onpointercancel=e=>pointers.delete(e.pointerId);
window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>last=0);resize();updateInfo();focus('sun','system');requestAnimationFrame(frame);
}
