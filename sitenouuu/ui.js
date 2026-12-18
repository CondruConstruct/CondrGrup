
(()=>{'use strict';
const header=document.querySelector('header'),menu=header?.querySelector('.menu'),nav=header?.querySelector('nav');
if(menu&&!document.body.classList.contains('home')){
 const set=open=>{header.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Închide meniul':'Deschide meniul')};
 menu.addEventListener('click',()=>set(!header.classList.contains('open')));nav?.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
 document.addEventListener('click',e=>{if(!header.contains(e.target))set(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){set(false);menu.focus()}});
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
if(!motion.matches&&'IntersectionObserver' in window){
 const items=[...document.querySelectorAll('.home .panel .section-intro,.home .project,.home .about-copy,.home .about-media,.home .method-grid article,.home .services a,.home #contact > *, .subpage .ex-service-card,.subpage .ex-project-card,.subpage .case-fact,.subpage .section-head,.subpage .ex-section-heading')];
 const ob=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('entered');ob.unobserve(e.target)}},{threshold:.04,rootMargin:'0px 0px -24px 0px'});
 items.forEach((el,i)=>{el.dataset.enter='';el.style.setProperty('--enter-delay',Math.min(i%4,3)*55+'ms');if(el.getBoundingClientRect().top<innerHeight*.95)el.classList.add('entered');else ob.observe(el)});
 document.body.classList.add('motion-ready');
}
document.querySelectorAll('[data-email-form]').forEach(form=>form.addEventListener('submit',async e=>{
 e.preventDefault();if(form.getAttribute('aria-busy')==='true'||!form.reportValidity())return;
 const submit=form.querySelector('[type="submit"]'),status=form.querySelector('.form-status');
 const data=Object.fromEntries(new FormData(form));if(data._honey)return;delete data._honey;
 const svc=form.querySelector('select[name="Lucrare"]');if(svc?.value)data.Lucrare=svc.selectedOptions[0].textContent;
 const phone=form.querySelector('input[name="Telefon"]');if(phone&&(!/^\+?[\d .()\-]+$/.test(phone.value.trim())||phone.value.replace(/\D/g,'').length<6||phone.value.replace(/\D/g,'').length>15)){status.textContent='Introdu un număr de telefon valid.';phone.focus();return}
 data.Pagina=location.pathname;data._subject=form.dataset.subject||'Cerere de ofertă Condr Grup';data._template='table';data._captcha='false';
 form.setAttribute('aria-busy','true');submit.disabled=true;status.textContent='Se trimite…';status.classList.remove('error','success');
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),30000);
 try{const r=await fetch('https://formsubmit.co/ajax/condru01@gmail.com',{method:'POST',signal:c.signal,referrerPolicy:'strict-origin-when-cross-origin',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});if(!r.ok||![true,'true'].includes((await r.json()).success))throw Error();status.textContent='Mesajul a fost transmis. Îți mulțumim!';status.classList.add('success');form.reset()}
 catch{status.textContent='Trimiterea nu a putut fi confirmată. Încearcă din nou sau scrie-ne la condru01@gmail.com.';status.classList.add('error')}
 finally{clearTimeout(timer);submit.disabled=false;form.removeAttribute('aria-busy')}
}));
})();