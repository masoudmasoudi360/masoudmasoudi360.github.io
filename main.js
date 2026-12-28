
document.querySelectorAll('.languages a').forEach(a=>a.addEventListener('click',()=>{a.hash=location.hash}))
const $=s=>document.querySelector(s),dialog=$('dialog')
const c=$('canvas'),ctx=c.getContext('2d'),control=$('figure input'),play=$('#play'),{cos,sin,PI}=Math
let angle=35,moving=!matchMedia('(prefers-reduced-motion: reduce)').matches,drag,last=0,visible=true
function render(){
ctx.clearRect(0,0,1300,970)
let ribs=[],a=angle*PI/180
for(let i=0;i<164;i++){
 let t=i*PI/82,r=335+48*cos(3*t),u=t+a,z0=105*sin(3*t),k=t*Number($('#twist').value)/2+a*.38
 let p=new Path2D()
 for(let j=0;j<=64;j++){
 let q=PI*j/32,h=Number($('#depth').value)*cos(q),w=82*sin(q),rho=r+h*cos(k)-w*sin(k),z=z0+h*sin(k)+w*cos(k)
 let x=rho*cos(u),y=rho*sin(u)
 p.lineTo(650+x*1.04,485+y*.63-z*.81)}
 p.closePath();ribs.push({p,d:r*sin(u)*.81+z0*.63,l:cos(2*u+k)})}
ribs.sort((a,b)=>a.d-b.d)
for(const {p,d,l} of ribs){
let g=ctx.createLinearGradient(0,60,0,920),v=46+d*.033+10*l
g.addColorStop(0,'#a5eaff');g.addColorStop(.35,'hsl(208 100% '+(v+21)+'%)');g.addColorStop(.66,'hsl(226 100% '+(v+7)+'%)');g.addColorStop(1,'#365aff')
ctx.fillStyle='rgba(4,17,65,.58)';ctx.fill(p);ctx.strokeStyle=g;ctx.lineWidth=3.3;ctx.stroke(p)}
}
function state(){play.textContent=moving?'Ⅱ':'▶';play.setAttribute('aria-label',moving?'Pause':'Play')}
function rotate(n){angle=(n+360)%360;control.value=angle;render()}
function tick(now){if(moving&&visible&&!document.hidden&&now-last>39){rotate(angle+Math.min(now-last,80)*.007);last=now}requestAnimationFrame(tick)}
play.onclick=()=>{moving=!moving;state()}
control.oninput=()=>{moving=false;state();rotate(+control.value)}
c.onpointerdown=e=>{drag=e.clientX;moving=false;state();c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(drag!=null){rotate(angle+(e.clientX-drag)*.6);drag=e.clientX}}
c.onlostpointercapture=()=>drag=null
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(c)
state();render();requestAnimationFrame(tick)

;['#depth','#twist'].forEach(id=>$(id).oninput=render)
c.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&moving)c.style.transform='perspective(800px) rotateY('+((e.offsetX/c.clientWidth-.5)*16)+'deg)'})
c.onpointerleave=()=>c.style.transform=''
$('#reveal').oninput=e=>$('.compare svg+svg').style.clipPath='inset(0 '+(100-e.target.value)+'% 0 0)'
$('form').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target);location.href='https://wa.me/989196665319?text='+encodeURIComponent(['MM360',d.get('topic'),d.get('city'),d.get('details'),d.get('date'),Intl.DateTimeFormat().resolvedOptions().timeZone].join(String.fromCharCode(10)))}
const pins=document.querySelectorAll('.pins button')
pins.forEach(b=>b.onclick=()=>{pins.forEach(a=>a.setAttribute('aria-pressed',String(a===b)));let [y,x]=b.dataset.map.split(',').map(Number);$('iframe').src='https://www.openstreetmap.org/export/embed.html?bbox='+[x-0.18,y-0.1,x+0.18,y+0.1].join(',')+'&layer=mapnik&marker='+y+','+x;$('#place').textContent=document.querySelectorAll('#work aside h3')[[5,0,3,2][b.dataset.project]].textContent})
pins[0].click()
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.animate([{opacity:.3,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420});io.unobserve(e.target)}}));document.querySelectorAll('section').forEach(el=>io.observe(el))}

const mats=document.querySelectorAll('[data-mat]')
mats.forEach(b=>b.onclick=()=>{mats.forEach(m=>m.setAttribute('aria-pressed',String(m===b)));$('#result').textContent='Render a renovation of the supplied building with a ventilated '+b.dataset.mat+' facade and slim vertical sunshades. Preserve the existing openings, structure, camera angle and site context. Use neutral noon light. Show realistic joints and drainage details.'})
mats[0].click()
