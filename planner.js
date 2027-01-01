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
 fx(m);charts(m,paid,days,unit)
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
$('csv').onclick=()=>{let a=document.createElement('a'),data=[...csv,["MM360",brand,owner,"Tel: "+tel]].map((r,j)=>r.map((v,k)=>{let s=String(v);if(!j&&k&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}).join(',')).join('\r\n');a.href=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));a.download='MM360-'+tel+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
const owner=document.documentElement.lang==='ar'?'سيد مسعود مسعودي':'مسعود مسعودی',phone='۰۹۱۹۶۶۶۵۳۱۹',idx=['fa','en','ar'].indexOf(lang)
const tr=s=>s.split('|')[idx],brand=[owner,'Masoud Masoudi','سيد مسعود مسعودي'][idx],tel='09196665319'
let selected=0,chartData
function charts(m,paid,days,unit){
 chartData=[m,paid,days,unit]
 const palette=['#56baff','#486aff','#ae93ff','#42d1be','#ffba62','#ef789c','#9cdb67','#a1b6cd','#c6a889']
 const amount=x=>nf.format(x)+' '+unit
 let arc=0,parts='',legend='',bars='',gantt='',max=Math.max(1,...paid,...m.rows.map(r=>r.cost))
 m.rows.forEach(({cost,from},i)=>{
 const share=m.total?cost/m.total*100:0,color=palette[i],label=t[26+i]
 if(share)parts+='<circle cx="100" cy="100" r="79" fill="none" stroke="'+color+'" stroke-width="'+(selected===i?29:19)+'" pathLength="100" stroke-dasharray="'+share+' '+(100-share)+'" stroke-dashoffset="'+(-arc)+'" transform="rotate(-90 100 100)"/>'
 arc+=share
 legend+='<button type="button" data-part="'+i+'" aria-pressed="'+(selected===i)+'"><i style="background:'+color+'"></i>'+label+'<b>'+nf.format(Math.round(share*10)/10)+'%</b></button>'
 bars+='<div class="pair"><span>'+label+'</span><div><i style="width:'+100*cost/max+'%"></i><i style="width:'+100*paid[i]/max+'%;background:'+(paid[i]>cost?'#ff837a':'#48d5ba')+'"></i></div><b>'+nf.format(cost)+'<br>'+nf.format(paid[i])+'</b></div>'
 if(i<7)gantt+='<div class="pair"><span>'+label+'</span><div class="axis"><i style="background:'+color+';margin-inline-start:'+100*from/m.elapsed+'%;width:'+100*days[i]/m.elapsed+'%"></i></div><b>'+nf.format(days[i])+' '+t[18]+'</b></div>'
 })
 $('visual').innerHTML='<div class="plot"><h3>'+tr('سهم هر مرحله از بودجه|Budget breakdown|توزيع الميزانية')+'</h3><div class="mix"><div><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="79" fill="none" stroke="#283752" stroke-width="18"/>'+parts+'</svg><strong>'+t[26+selected]+'</strong><div>'+amount(m.rows[selected].cost)+'</div></div><div class="legend">'+legend+'</div></div></div><div class="plot"><h3>'+t[43]+' · '+unit+'</h3><div class="keys">'+t[22]+'　<span>'+t[23]+'</span>　<em>'+tr('بیش از بودجه|Over budget|تجاوز الميزانية')+'</em></div>'+bars+'</div><div class="plot wide"><h3>'+t[25]+' · '+nf.format(m.elapsed)+' '+t[18]+'</h3>'+gantt+'</div>'
 $('visual').querySelectorAll('button').forEach(b=>b.onclick=()=>{selected=+b.dataset.part;charts(...chartData);$('visual').querySelectorAll('button')[selected].focus({preventScroll:true})})
}
async function excel(){
 const book=new ExcelJS.Workbook();book.creator=brand
 const ws=book.addWorksheet('MM360',{views:[{rightToLeft:lang!=='en',showGridLines:false,state:'frozen',ySplit:8}],pageSetup:{orientation:'landscape',paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:1}})
 ws.columns=[26,14,13,22,22,22,17,17].map(width=>({width}))
 function style(c,bg,fg,bold=false,size=11){c.font={name:'Tahoma',size,bold,color:{argb:'FF'+fg}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+bg}};c.alignment={horizontal:'center',vertical:'middle',wrapText:true}}
 function band(r,a,b,text,bg='122745',sz=12){ws.mergeCells(r,a,r,b);let c=ws.getCell(r,a);c.value=text;style(c,bg,'FFFFFF',true,sz);ws.getRow(r).height=34}
 band(1,1,2,'MM360','2653D8',19);band(1,3,8,t[1],'122745',16)
 band(2,1,4,brand);band(2,5,8,'+98 919 666 5319')
 band(3,1,8,t[3]+' · '+($('name').value||'—')+'    /    '+t[9]+' · '+csv[1][1],'21416A')
 const [m,paid,days]=chartData
 ;[2,3,4,6].forEach((j,i)=>{band(5,1+2*i,2+2*i,i===3?t[34]:csv[j][0]);band(6,1+2*i,2+2*i,i===3?m.rows[8].cost:+csv[j][1],'146E70');ws.getCell(6,1+2*i).numFmt=i===2?'0.00"%"':'#,##0.##'})
 ws.addTable({name:'ProjectBudget',ref:'A8',headerRow:true,style:{theme:'TableStyleMedium2',showRowStripes:true},columns:csv[5].map(name=>({name})),rows:csv.slice(6,15).map(row=>row.map((v,k)=>k>=1&&k<=5&&v!==''?Number(v):v))})
 for(let r=8;r<=18;r++){ws.getRow(r).height=30;for(let j=1;j<=8;j++){let c=ws.getCell(r,j);if(r===18)c.value=csv[15][j-1];if(r>=9&&r<=17&&j===6)c.value={formula:'D'+r+'-E'+r,result:+csv[r-3][5]};if(r===18&&j>=2&&j<=6)c.value={formula:'SUM('+c.address[0]+'9:'+c.address[0]+'17)',result:+csv[15][j-1]};style(c,r===8?'2353B8':r===18?'096A69':r%2?'E6F0FF':'F6F9FF',r===8||r===18?'FFFFFF':'152B47',r===8||r===18);if(j>=4&&j<=6&&r>8)c.numFmt='#,##0.00;[Red](#,##0.00);"-"'}}
 band(20,1,8,'MM360   •   ' +brand+'   •   '+tel+'   •   masoudmasoudi360.github.io')
 const plan=book.addWorksheet('Timeline',{views:[{showGridLines:false,rightToLeft:lang!=='en'}],pageSetup:{orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:1}})
 plan.columns=[28,17,17,...Array(12).fill(7)].map(width=>({width}))
 plan.mergeCells('A1:O1');plan.getCell('A1').value='MM360   /   '+t[25]+'   •   '+brand+'   •   '+tel;style(plan.getCell('A1'),'122745','FFFFFF',true,15);plan.getRow(1).height=38
 plan.getRow(3).values=[t[19],t[50],t[51],...Array.from({length:12},(_,i)=>i+1)]
 plan.getRow(3).eachCell(c=>style(c,'2653D8','FFFFFF',true));plan.getRow(3).height=26
 days.forEach((d,i)=>{let r=plan.getRow(4+i),a=m.rows[i].from;r.height=36;r.values=[t[26+i],csv[6+i][6],csv[6+i][7],...Array.from({length:12},(_,k)=>Math.max(0,Math.min(a+d,Math.round(m.elapsed*(k+1)/12))-Math.max(a,Math.round(m.elapsed*k/12)))||'')];r.eachCell((c,j)=>{let active=j>3&&!!c.value;style(c,active?(i%2?'087568':'2255BE'):'EAF1F9',active?'FFFFFF':'102646')})})
 plan.mergeCells('A12:O12');plan.getCell('A12').value=tr('۱۲ بازه از کل زمان پروژه، اعداد نشان‌دهنده روزهای فعالیت‌اند.|12 project intervals. Values show active days.|١٢ فترة من مدة المشروع والأرقام تمثل أيام العمل.');style(plan.getCell('A12'),'EAF1F9','122745');plan.getRow(12).height=28
 return book.xlsx.writeBuffer()
}
$('xlsx').onclick=async()=>{try{if(!window.ExcelJS)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';s.crossOrigin='anonymous';s.integrity='sha384-Pqp51FUN2/qzfxZxBCtF0stpc9ONI6MYZpVqmo8m20SoaQCzf+arZvACkLkirlPz';s.onload=ok;s.onerror=no;document.head.append(s)});if($('results').hidden)return;let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await excel()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));a.download='MM360-'+tel+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}catch(e){$('msg').textContent=tr('دریافت اکسل ممکن نشد. اینترنت را بررسی کنید.|Excel unavailable. Check your connection.|تعذر تنزيل ملف إكسل. تحقق من الاتصال.')}}
let rates,stamp
try{const labels=new Intl.DisplayNames([lang],{type:'currency'});for(let option of Array.from($('currency').options).slice(3)){let code=option.value;option.value=code;option.textContent=labels.of(code)+' ('+code+')'}}catch{}
const codes=['IRT','IRR','USD'],cc=()=>codes[$('currency').value]||$('currency').value
$('results').insertAdjacentHTML('afterbegin','<div style="background:#14346d;color:white;padding:18px;border-radius:16px;margin:16px 0"><h3>'+tr('تبدیل بودجه به ارز مقصد|Budget conversion|تحويل الميزانية')+'</h3><label>'+tr('ارز نمایش|Show in|عملة العرض')+' <select id="dest">'+Array.from($('currency').options,(o,i)=>'<option value="'+(codes[i]||o.value)+'">'+o.text+'</option>').join('')+'</select></label> <label>'+tr('نرخ دستی اختیاری برای یک واحد مبدأ|Optional rate per source unit|سعر يدوي اختياري لكل وحدة مصدر')+' <input type="number" step="any" min="0.000000000001" id="manual"></label><p id="quote"></p><div id="equiv" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px"></div><small>'+tr('نرخ مرجع روزانه، ممکن است با بازار آزاد متفاوت باشد. اکسل به ارز ورودی است.|Daily reference, market rates may differ. Excel uses input currency.|سعر مرجعي يومي قد يختلف عن السوق. ملف إكسل بعملة الإدخال.')+' <a style="color:white;text-decoration:underline" href="https://www.exchangerate-api.com">ExchangeRate-API</a></small></div>')
$('dest').value=lang==='ar'?'AED':'USD'
for(let x of ['dest','currency'])$(x).oninput=()=>$('manual').value=''
function fx(m){
let a=cc(),b=$('dest').value,rate=x=>x==='IRT'?rates?.IRR/10:rates?.[x],manual=+$('manual').value,k=a===b?1:manual||rate(b)/rate(a)
$('manual').disabled=a===b
$('equiv').replaceChildren()
if(!(k>0&&isFinite(k))||!$('manual').validity.valid){$('quote').textContent=tr('نرخ در دسترس نیست؛ نرخ دستی وارد کنید.|Rate unavailable. Enter a manual rate.|أدخل السعر يدوياً لعدم توفره.');return}
$('quote').textContent='1 '+a+' = '+Number(k.toPrecision(8))+' '+b+' • '+(a===b?'':manual?tr('دستی|Manual|يدوي'):stamp)
let fmt=new Intl.NumberFormat(lang,{maximumFractionDigits:3})
;[m.total,m.base,m.spent,m.left,...m.rows.map(r=>r.cost)].forEach((v,i)=>{let e=document.createElement('div');e.textContent=(i<4?['total','base','spent','left'].map(id=>$(id)?.parentElement.firstChild.textContent)[i]:t[22+i])+' · '+fmt.format(v*k)+' '+b;$('equiv').append(e)})
}
update()
async function refresh(){
try{let x=JSON.parse(localStorage.getItem('mmfx3')||'null');if(x?.time_next_update_unix*1000>Date.now()){setRates(x);return}}catch{}
try{let x=await (await fetch('https://open.er-api.com/v6/latest/USD')).json();if(x.rates){setRates(x);try{localStorage.setItem('mmfx3',JSON.stringify(x))}catch{}}}catch{}
}
function setRates(x){rates=x.rates;stamp=new Date(x.time_last_update_unix*1000).toLocaleDateString(lang);update()}
refresh();setInterval(refresh,3600000)