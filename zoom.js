const zoom=document.querySelector('#zoom');
document.querySelectorAll('.shots a').forEach(a=>a.onclick=e=>{
if(e.ctrlKey||e.metaKey||!zoom.showModal)return;
e.preventDefault();const pic=zoom.querySelector('img');pic.src=a.href;pic.alt=a.querySelector('img').alt;zoom.showModal()
});zoom.onclick=()=>zoom.close()