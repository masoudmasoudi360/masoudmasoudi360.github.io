const t=JSON.parse(document.querySelector('#labels').textContent), $=id=>document.getElementById(id), lang=document.documentElement.lang,key='mm360plan1'
const today=new Date();today.setMinutes(today.getMinutes()-today.getTimezoneOffset())
$('start').value=today.toISOString().slice(0,10)
let inputs=Array.from(document.querySelectorAll('input,select')),csv=[]
function calc(area,rate,extra,reserve,weights,days,paid,stamp){
 let round=x=>Math.round(x*100)/100,base=round(area*rate),sum=round(base+extra),buffer=Math.round(sum*reserve)/100,total=round(sum+buffer),spent=round(paid.reduce((a,b)=>a+b,0)),elapsed=0,used=0
 let rows=days.map((d,i)=>{let from=elapsed;elapsed+=d;let next=i===6?base:round(base*weights.slice(0,i+1).reduce((a,b)=>a+b,0)/100),cost=round(next-used);used=next;return {cost,from,to:elapsed-1}})
 rows.push({cost:extra},{cost:buffer})
 return {base,total,spent,left:round(total-spent),elapsed,end:stamp+(elapsed-1)*86400000,rows}
}
const nf=new Intl.NumberFormat(lang,{maximumFractionDigits:2}),df=new Intl.DateTimeFormat(lang==='fa'?'fa-IR':'en-GB',{timeZone:'UTC',year:'numeric',month:'2-digit',day:'2-digit'})
function roundForView(x){return Math.round(x*100)/100}
function update(){
 $('msg').textContent=''
 let sum=0,list=p=>inputs.filter(e=>e.id.startsWith(p+'_')).map(e=>Number(e.value)),w=list('w'),days=list('d'),paid=list('p'),start=$('start').valueAsNumber
 sum=w.reduce((a,b)=>a+b,0)
 let err=inputs.some(e=>!e.validity.valid)?t[36]:Math.abs(sum-100)>.00001?t[35]:''
 $('error').textContent=err;$('results').hidden=!!err
 for(let b of document.querySelectorAll('button'))b.disabled=!!err
 document.querySelectorAll('.out').forEach(e=>e.textContent='—')
 if(err)return
 const m=calc(+$('area').value,+$('rate').value,+$('extra').value,+$('reserve').value,w,days,paid,start)
 const unit=$('currency').selectedOptions[0].textContent,num=x=>nf.format(x),date=x=>df.format(x)
 function show(id,x){$(id).textContent=num(x);$(id).classList.toggle('minus',x<-.001)}
 for(let k of ['total','base','spent','left']){$(k).textContent=num(m[k])+' '+unit;$(k).classList.toggle('minus',m[k]<-.001)}
 $('end').textContent=date(m.end);$('duration').textContent=num(m.elapsed)+' '+t[18]
 $('meter').value=m.total?Math.min(m.spent/m.total,1):Number(m.spent>0)
 csv=[[t[3],$('name').value],[t[9],unit],[t[4],$('area').value],[t[5],$('rate').value],[t[7],$('reserve').value],[t[19],t[20],t[21],t[22],t[23],t[24],t[50],t[51]]]
 m.rows.forEach(({cost,from,to},i)=>{
 show('cost'+i,cost);show('left'+i,roundForView(cost-paid[i]))
 let a='',b=''
 if(i<7){a=date(start+from*86400000);b=date(start+to*86400000);$('time'+i).textContent=a+' – '+b;let bar=document.createElement('i');bar.style.marginInlineStart=100*from/m.elapsed+'%';bar.style.width=100*days[i]/m.elapsed+'%';$('time'+i).append(bar)}
 csv.push([t[26+i],w[i]??'',days[i]??'',cost.toFixed(2),paid[i],(cost-paid[i]).toFixed(2),a,b])
 })
 csv.push([t[44],100,m.elapsed,m.total.toFixed(2),m.spent.toFixed(2),m.left.toFixed(2),date(start),date(m.end)])
}
function save(){try{localStorage.setItem(key,JSON.stringify(inputs.map(e=>e.value)));$('msg').textContent=t[40]}catch{$('msg').textContent=t[46]}}
try{let v=JSON.parse(localStorage.getItem(key));if(v?.length===inputs.length)inputs.forEach((e,i)=>e.value=v[i])}catch{}
document.addEventListener('input',update);$('save').onclick=save;$('print').onclick=()=>window.print()
$('csv').onclick=()=>{let a=document.createElement('a'),data=csv.map((r,j)=>r.map((v,k)=>{let s=String(v);if(!j&&k&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}).join(',')).join('\r\n');a.href=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));a.download='MM360-budget.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
update()