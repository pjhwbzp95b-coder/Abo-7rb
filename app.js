const form=document.getElementById('form');
const input=document.getElementById('message');
const chat=document.getElementById('chat');
const send=document.getElementById('send');
function addBubble(text,kind){const el=document.createElement('div');el.className=`bubble ${kind}`;el.textContent=text;chat.appendChild(el);chat.scrollTop=chat.scrollHeight;return el;}
form.addEventListener('submit',async e=>{
 e.preventDefault();const message=input.value.trim();if(!message)return;
 addBubble(message,'user');input.value='';send.disabled=true;const pending=addBubble('يفكر...','bot');
 try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message})});const data=await r.json();pending.textContent=data.reply||data.error||'حدث خطأ.';}
 catch{pending.textContent='تعذر الاتصال بالخادم.';}
 finally{send.disabled=false;input.focus();}
});
