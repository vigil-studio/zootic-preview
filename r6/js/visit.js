// The chosen day goes into the WhatsApp message; without JS the link still asks for location and hours.
const f=document.querySelector('.day'),go=document.getElementById('go');f.hidden=false;f.addEventListener('change',e=>{go.href=e.target.dataset.href});
