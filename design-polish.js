/* Shared progressive enhancements. No form submission, tracking or remote requests. */
'use strict';
(function(){
 document.documentElement.classList.add('js');
 const menu=document.querySelector('.menu-button'),nav=document.querySelector('#navigation');
 const dock=document.querySelector('.mobile-contact');
 const primary=document.querySelector('.hero-actions')||document.querySelector('main h1');
 const contact=document.querySelector('#contact')||document.querySelector('.site-footer');
 let dockFrame=0;
 const clamp=value=>Math.max(0,Math.min(1,value));
 function syncDock(){
  if(!dock)return;
  const accessibility=document.querySelector('.asw-menu');
  const accessibilityOpen=accessibility&&accessibility.parentElement.style.display!=='none';
  const editing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const primaryBottom=primary?primary.getBoundingClientRect().bottom:0;
  const contactTop=contact?contact.getBoundingClientRect().top:Infinity;
  const allowed=menu?.getAttribute('aria-expanded')!=='true'&&!accessibilityOpen&&!editing&&matchMedia('(max-width:760px)').matches;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const progress=!allowed?0:reduced?(primaryBottom<=0&&contactTop>=innerHeight?1:0):Math.min(clamp(-primaryBottom/160),clamp((contactTop-innerHeight)/160));
  dock.hidden=progress<=0;dock.inert=progress<1;dock.setAttribute('aria-hidden',String(progress<1));
  const offset=`${(1-progress)*100}%`;if(dock.style.getPropertyValue('--dock-offset')!==offset)dock.style.setProperty('--dock-offset',offset);
  dock.classList.toggle('is-visible',progress===1);
  document.documentElement.classList.toggle('tx-dock-visible',progress>0);
 }
 const clientSection=document.querySelector('.clients'),clientCards=[...document.querySelectorAll('.client-card')];
 function syncClientLogos(){
  const mobile=matchMedia('(max-width:760px)').matches;
  const phase=clientSection?(innerHeight*.5-clientSection.getBoundingClientRect().top)/90:0;
  clientCards.forEach((card,index)=>{
   const emphasis=mobile?Math.max(0,1-Math.abs(phase-index)):0;
   const value=emphasis.toFixed(4);
   if(card.style.getPropertyValue('--client-emphasis')!==value)card.style.setProperty('--client-emphasis',value);
  });
 }
 function queueDock(){if(dockFrame)return;dockFrame=requestAnimationFrame(()=>{dockFrame=0;syncDock();syncClientLogos();});}
 window.addEventListener('scroll',queueDock,{passive:true});window.addEventListener('resize',queueDock);
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',queueDock);
 if(menu)new MutationObserver(syncDock).observe(menu,{attributes:true,attributeFilter:['aria-expanded']});
 function clearDockedFocus(){
  if(!dock||dock.hidden)return;
  const el=document.activeElement;
  if(!el||el===document.body||el===document.documentElement||dock.contains(el))return;
  const r=el.getBoundingClientRect();
  if(r.width===0&&r.height===0)return;
  const d=dock.getBoundingClientRect();
  const overlap=Math.min(r.bottom,d.bottom)-Math.max(r.top,d.top);
  if(overlap<=0)return;
  const header=document.querySelector('.site-header');
  const clearance=(header?header.getBoundingClientRect().bottom:0)+8;
  const delta=Math.min(r.bottom-d.top+12,Math.max(0,r.top-clearance));
  if(delta>0)window.scrollBy({top:delta,behavior:'instant'});
 }
 document.addEventListener('focusin',event=>{
  syncDock();
  // Let native focus scrolling finish before checking the fixed bar.
  if(event.target.matches(':focus-visible'))requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(document.activeElement===event.target)clearDockedFocus();
  }));
 });
 document.addEventListener('focusout',()=>setTimeout(syncDock,0));
 document.addEventListener('click',()=>queueMicrotask(syncDock));
 // The widget is inserted after load; style changes tell us when its dialog opens.
 const widgetObserver=new MutationObserver(syncDock);
 widgetObserver.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});
 syncDock();syncClientLogos();
 const rail=document.querySelector('.reviews-window');
 if(rail){
  const cards=[...rail.querySelectorAll('.review-card')],back=document.querySelector('[data-review-prev]'),next=document.querySelector('[data-review-next]'),status=document.querySelector('.reviews-status');
  const visibleCount=()=>matchMedia('(max-width:760px)').matches?1:3;
  const index=()=>{const edge=rail.getBoundingClientRect().right;let best=0,distance=Infinity;cards.forEach((card,i)=>{const d=Math.abs(card.getBoundingClientRect().right-edge);if(d<distance){distance=d;best=i;}});return best;};
  const update=()=>{const i=index();back.disabled=i===0;next.disabled=i>=cards.length-visibleCount();const end=Math.min(cards.length,i+visibleCount());status.textContent=end===i+1?`ביקורת ${i+1} מתוך ${cards.length}`:`ביקורות ${i+1} עד ${end} מתוך ${cards.length}`;};
  const go=step=>{const i=Math.max(0,Math.min(cards.length-visibleCount(),index()+step));const delta=cards[i].getBoundingClientRect().right-rail.getBoundingClientRect().right;rail.scrollBy({left:delta,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches||window.technixMotionStopped?'instant':'smooth'});};
  back.addEventListener('click',()=>go(-1));next.addEventListener('click',()=>go(1));
  rail.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();
 }
 const phoneLabel=document.querySelector('.header-phone>span:not(.sr-only)');
 if(phoneLabel)phoneLabel.textContent=phoneLabel.textContent.trim().replace(/:$/,'')+':';
 const active=document.querySelector('.site-header a[href="/guides"]');
 if(active&&/guides|electrical-fault|electrical-panel|energy-site|utility-inspection/.test(location.pathname))active.setAttribute('aria-current','page');
 if(location.pathname==='/'||location.pathname.endsWith('/index.html')){
  const sections=[...document.querySelectorAll('main>section[id]')];
  if('IntersectionObserver' in window){const sectionObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){document.querySelectorAll('#navigation a').forEach(a=>{const on=a.getAttribute('href')==='#'+e.target.id;if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}},{rootMargin:'-15% 0px -60% 0px'});sections.forEach(s=>sectionObserver.observe(s));}
 }
})();

/* Technix theme switch, shared by all site headers. */
(function(){
 const root=document.documentElement,header=document.querySelector('.site-header');if(!header)return;
 const key='technix-theme';let saved=null;try{saved=localStorage.getItem(key)}catch(_){}
 const system=matchMedia('(prefers-color-scheme:dark)');
 const toggle=document.createElement('button');toggle.type='button';toggle.className='tx-theme-toggle';
 // The outline, rays and day/night Tet artwork are from the approved bulb demo.
 toggle.innerHTML=`<span class="tx-bulb" aria-hidden="true">
  <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="tx-bulb-glass" d="M14 28c0-5-4.5-5.7-4.5-12a10.5 10.5 0 0 1 21 0c0 6.3-4.5 7-4.5 12zm1 4h10m-8 3h6"/><path class="tx-bulb-rays" d="M20 1.5v1M5 8.5l2 1M33 9.5l2-1M3.5 19l2.3-.5m28.4 0 2.3.5"/></svg>
  <span class="tx-bulb-tet"><img class="tx-bulb-tet-day" src="data:image/png;base64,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" alt="" draggable="false"><img class="tx-bulb-tet-night" src="data:image/png;base64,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" alt="" draggable="false"></span>
 </span>`;
 header.append(toggle);
 function apply(dark){root.dataset.txTheme=dark?'dark':'light';toggle.setAttribute('aria-pressed',String(dark));const label=dark?'מעבר למצב יום':'מעבר למצב לילה';toggle.setAttribute('aria-label',label);toggle.title=label;root.style.colorScheme=dark?'dark':'light';}
 apply(saved==='dark'||(saved!=='light'&&system.matches));
 toggle.addEventListener('click',()=>{const dark=root.dataset.txTheme!=='dark';apply(dark);saved=dark?'dark':'light';try{localStorage.setItem(key,saved)}catch(_){}});
 system.addEventListener('change',e=>{if(saved!=='dark'&&saved!=='light')apply(e.matches)});
 window.addEventListener('storage',e=>{if(e.key===key){saved=e.newValue;apply(saved==='dark'||(saved!=='light'&&system.matches))}});
})();

(function(){
 if(document.querySelector('.tx-fab'))return;
 const wa=document.querySelector('.mobile-contact a[href*="wa.me"],a[href*="wa.me/972587060190"]');
 const call=document.querySelector('a[href^="tel:"]');
 if(!wa||!call)return;
 const waIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1l-.9 1.2c-.2.2-.3.2-.6.1-1.6-.8-2.7-1.5-3.8-3.3-.3-.5.3-.5.8-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zM12 0C5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6A12 12 0 1 0 12 0z"/></svg>';
 const callIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
 const formIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4.5 8 7.5 5.5L19.5 8"/></svg>';
 const mainIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3.5h10A2.5 2.5 0 0 1 20.5 6v6a2.5 2.5 0 0 1-2.5 2.5h-.5V18l-3-3.5H8A2.5 2.5 0 0 1 5.5 12V6A2.5 2.5 0 0 1 8 3.5z"/><path d="M5.5 8.5H5A2.5 2.5 0 0 0 2.5 11v5A2.5 2.5 0 0 0 5 18.5h1.5V21l3-2.5H14a2.5 2.5 0 0 0 2.5-2.5"/></svg>';
 const box=document.createElement('div');box.className='tx-fab';
 box.innerHTML='<a class="tx-fab-opt tx-fab-form" href="/#contact">'+formIcon+'השאירו פרטים בטופס</a><a class="tx-fab-opt tx-fab-call" href="'+call.getAttribute('href')+'">'+callIcon+'חייגו עכשיו</a><a class="tx-fab-opt tx-fab-wa" href="'+wa.getAttribute('href')+'" rel="noopener">'+waIcon+'וואטסאפ</a><button class="tx-fab-main" type="button" aria-expanded="false" aria-label="פתיחת אפשרויות יצירת קשר">'+mainIcon+'</button>';
 document.body.appendChild(box);
 const main=box.querySelector('.tx-fab-main');
 const set=open=>{box.classList.toggle('open',open);main.setAttribute('aria-expanded',String(open));main.setAttribute('aria-label',open?'סגירת אפשרויות יצירת קשר':'פתיחת אפשרויות יצירת קשר');};
 main.addEventListener('click',e=>{e.stopPropagation();set(!box.classList.contains('open'));});
 box.querySelector('.tx-fab-form').addEventListener('click',()=>set(false));
 document.addEventListener('click',e=>{if(!box.contains(e.target))set(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('open')){set(false);main.focus();}});
})();
(function(){
 const form=document.getElementById('contact-form');if(!form)return;
 const status=document.getElementById('form-status'),btn=form.querySelector('button[type=submit]');
 const phoneOk=v=>/^(?:0[23489]\d{7}|05\d{8}|\+972[23489]\d{7}|\+9725\d{8})$/.test(v.replace(/[\s().-]/g,''));
 const sendI='<svg class="bolt-send" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path class="bolt-line" d="M13 2 4.5 13.5H11L10 22l9.5-12H13z"/><path class="bolt-fill" d="M13 2 4.5 13.5H11L10 22l9.5-12H13z"/></svg>';
 const say=(t,state,extra)=>{status.hidden=false;status.dataset.state=state;status.textContent=t;if(extra){status.append(' ');status.append(extra)}if(state==='info')status.insertAdjacentHTML('afterbegin',sendI)};
 const waLink=document.querySelector('a[href*="wa.me/972587060190"]'),callLink=document.querySelector('a[href^="tel:"]');
 const waI='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1l-.9 1.2c-.2.2-.3.2-.6.1-1.6-.8-2.7-1.5-3.8-3.3-.3-.5.3-.5.8-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zM12 0C5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6A12 12 0 1 0 12 0z"/></svg>';
 const callI='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
 const hideFb=()=>{const x=document.getElementById('form-fallback');if(x)x.hidden=true};
 const showFb=()=>{let x=document.getElementById('form-fallback');if(!x){x=document.createElement('div');x.id='form-fallback';x.className='form-fallback';x.innerHTML='<p>אפשר ליצור קשר ישירות:</p><div class="form-fallback-actions"><a class="button fb-call" href="'+(callLink?callLink.getAttribute('href'):'tel:+972587060190')+'">'+callI+'<span>חייגו עכשיו</span></a><a class="button button-dark fb-wa" rel="noopener" href="'+(waLink?waLink.getAttribute('href'):'https://wa.me/972587060190')+'">'+waI+'<span>שלחו הודעה בוואטסאפ</span></a></div>';status.after(x)}x.hidden=false};
 const showDone=()=>{hideFb();status.hidden=true;form.style.display='none';let d=document.getElementById('form-done');if(!d){d=document.createElement('div');d.id='form-done';d.className='form-done';d.setAttribute('role','status');d.tabIndex=-1;d.innerHTML='<span class="done-icon"><svg class="done-bolt" viewBox="0 0 24 24" width="56" height="56" aria-hidden="true"><path class="bolt-line" d="M13 2 4.5 13.5H11L10 22l9.5-12H13z"/><path class="bolt-fill" d="M13 2 4.5 13.5H11L10 22l9.5-12H13z"/></svg><svg class="done-check" viewBox="0 0 24 24" width="56" height="56" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg></span><h3>הפנייה התקבלה בהצלחה</h3><p>אצור איתכם קשר בהקדם.</p>';form.after(d)}d.hidden=false;d.focus()};
 const newId=()=>{const b=new Uint8Array(16);crypto.getRandomValues(b);return Array.from(b,x=>x.toString(16).padStart(2,'0')).join('')};
 let pending=null;
 form.elements.consent.addEventListener('change',()=>{const c=form.elements.consent;c.removeAttribute('aria-invalid');if(c.checked&&status.dataset.state==='error'&&status.textContent.indexOf('לאשר יצירת קשר')>-1){status.hidden=true;status.textContent=''}});
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  const f=form.elements,name=f.name.value.trim(),phone=f.phone.value.trim();
  [f.name,f.phone,f.consent].forEach(x=>x.removeAttribute('aria-invalid'));
  if(!name){f.name.setAttribute('aria-invalid','true');f.name.focus();say('נא למלא שם.','error');return}
  if(!phoneOk(phone)){f.phone.setAttribute('aria-invalid','true');f.phone.focus();say('נא למלא מספר טלפון ישראלי תקין.','error');return}
  if(!f.consent.checked){f.consent.setAttribute('aria-invalid','true');f.consent.focus();say('כדי להמשיך יש לאשר יצירת קשר.','error');return}
  const payload={name,phone,town:f.town.value.trim(),message:f.message.value.trim(),_honey:f._honey.value};
  const key=JSON.stringify(payload);
  if(!pending||pending.key!==key)pending={key,id:newId()};
  btn.disabled=true;hideFb();say('שולחים…','info');
  try{
   const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),30000);
   const r=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,request_id:pending.id}),signal:ctl.signal});
   clearTimeout(t);
   if(r.ok){form.reset();pending=null;showDone();return}
   if(r.status===503){say('לא הצלחנו לשלוח את הפנייה.','error');showFb()}
   else if(r.status===429){say('נשלחו יותר מדי פניות. נסו שוב בעוד דקה.','error');showFb()}
   else if(r.status===400)say('בדקו את הפרטים ונסו שוב.','error');
   else {say('לא הצלחנו לאשר שהפנייה נשלחה. כדי לא לשלוח פעמיים, אפשר לנסות שוב או ליצור קשר ישירות.','error');showFb()}
  }catch(err){say('לא הצלחנו לאשר שהפנייה נשלחה.','error');showFb()}
  finally{btn.disabled=false;if(status.dataset.state==='error'&&!status.hidden&&!form.querySelector('[aria-invalid=true]')){status.tabIndex=-1;status.focus()}}
 });
})();

/* Match the accessible link text to the original Hebrew lettering in the lockup. */
document.querySelectorAll('.site-header > .brand > span > small, .site-footer > .brand > span > small').forEach(label=>{
 label.textContent='שירותי חשמל';
 label.removeAttribute('dir');
 label.removeAttribute('lang');
});
const footerDetails=document.querySelector('.site-footer > p');
if(footerDetails?.firstChild?.nodeType===Node.TEXT_NODE && footerDetails.firstChild.textContent.trim()==='טכניקס שירותי חשמל' && footerDetails.children[0]?.tagName==='BR'){
 footerDetails.firstChild.remove();
 footerDetails.children[0].remove();
}

// Homepage only. The original content remains visible with no JavaScript or motion.
(() => {
 const rail=document.querySelector('.tx-service-rail');
 if(!rail)return;
 const railItems=[...rail.querySelectorAll('[data-circuit-item]')];
 const nav=document.querySelector('.tx-service-nav');
 const back=nav?nav.querySelector('[data-service-back]'):null;
 const next=nav?nav.querySelector('[data-service-forward]'):null;
 const wide=matchMedia('(min-width:840px)');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const motion=()=>!reduced.matches&&!document.documentElement.classList.contains('technix-motion-off');
 const railEdge=()=>rail.getBoundingClientRect().right;
 const activeColumn=()=>railItems.reduce((best,item,i)=>Math.abs(item.getBoundingClientRect().right-railEdge())<Math.abs(railItems[best].getBoundingClientRect().right-railEdge())?i:best,0);
 const updateNav=()=>{
  if(!nav)return;
  nav.hidden=!wide.matches||rail.scrollWidth<=rail.clientWidth+2;
  back.setAttribute('aria-disabled',String(Math.abs(rail.scrollLeft)<2));
  next.setAttribute('aria-disabled',String(Math.abs(rail.scrollLeft)>=rail.scrollWidth-rail.clientWidth-2));
 };
 const move=(button,step)=>{
  if(button.getAttribute('aria-disabled')==='true')return;
  const target=railItems[Math.max(0,Math.min(railItems.length-1,activeColumn()+step))];
  rail.scrollBy({left:target.getBoundingClientRect().right-railEdge(),behavior:motion()?'smooth':'instant'});
 };
 if(nav){
  back.addEventListener('click',()=>move(back,-1));
  next.addEventListener('click',()=>move(next,1));
  rail.addEventListener('scroll',updateNav,{passive:true});
  new ResizeObserver(updateNav).observe(rail);
  updateNav();
 }

 const steps=[...document.querySelectorAll('.tx-circuit-process [data-circuit-item]')];
 const trace=item=>item.classList.add('is-tracing');
 // A lit front follows the scroll along the axis; each icon draws once when the front reaches its node.
 const axis=rail.querySelector('.tx-circuit-services');
 const lit=new Set();
 const nudged=new Set();
 let litRaf=0;
 function nodeReached(item,front,vertical,axisRect){
  const n=item.querySelector('.tx-node').getBoundingClientRect();
  if(vertical)return front>=n.top+n.height/2;
  const rtl=getComputedStyle(axis).direction==='rtl';
  return rtl?front<=n.left+n.width/2:front>=n.left+n.width/2;
 }
 function updateLit(){
  litRaf=0;
  if(!motion()){axis.style.setProperty('--tx-lit-frac','1');railItems.forEach(i=>{i.classList.add('is-lit');trace(i);});return;}
  if(wide.matches)return; // Desktop has no line; the icons replay on a timer instead.
  const r=axis.getBoundingClientRect();
  const front=innerHeight*.62;
  const start=r.top+14,len=Math.max(r.height-14,1);
  const frac=Math.max(0,Math.min(1,(front-start)/len));
  axis.style.setProperty('--tx-lit-frac',frac.toFixed(4));
  railItems.forEach(i=>{
   if(!lit.has(i)&&nodeReached(i,front,true,r)){lit.add(i);i.classList.add('is-lit');trace(i);}
   if(!nudged.has(i)){
    const link=i.querySelector('.service-article-link');
    if(link){const lr=link.getBoundingClientRect();
     if(front>=lr.top+lr.height/2){nudged.add(i);link.classList.remove('tx-arrow-nudge');void link.offsetWidth;link.classList.add('tx-arrow-nudge');}}
   }
  });
 }
 const queueLit=()=>{if(!litRaf)litRaf=requestAnimationFrame(updateLit);};
 window.addEventListener('scroll',queueLit,{passive:true});
 window.addEventListener('resize',queueLit,{passive:true});
 rail.addEventListener('scroll',queueLit,{passive:true});
 updateLit();
 // Desktop: the icon draw animations replay every few seconds while the section is visible.
 let replayTimer=0;
 function replayAll(){
  if(!wide.matches||!motion()||document.hidden)return;
  railItems.forEach((item,i)=>setTimeout(()=>{
   if(!wide.matches||!motion())return;
   item.classList.remove('is-tracing');
   void item.offsetWidth;
   item.classList.add('is-tracing');
  },i*160));
 }
 const servicesSec=document.getElementById('services');
 const replayObserver=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting){replayAll();if(!replayTimer)replayTimer=setInterval(replayAll,6000);}
  else if(replayTimer){clearInterval(replayTimer);replayTimer=0;}
 });
 if(servicesSec)replayObserver.observe(servicesSec);
 wide.addEventListener('change',()=>{if(!wide.matches&&replayTimer){clearInterval(replayTimer);replayTimer=0;}});
 // The active work card follows the viewport on mobile; desktop shows the full row.
 let raf=0,active=null;
 function updateSteps(){
  raf=0;
  const targetY=innerHeight*.44;
  let best=null,distance=Infinity;
  steps.forEach(step=>{
   const rect=step.getBoundingClientRect();
   if(rect.bottom<=0||rect.top>=innerHeight*.84)return;
   if(wide.matches){if(!motion())trace(step);return;}
   const delta=Math.abs(rect.top+Math.min(rect.height/2,70)-targetY);
   if(delta<distance){distance=delta;best=step;}
  });
  if(active===best)return;
  active?.classList.remove('is-current','is-tracing');
  active=best;
  if(active){active.classList.add('is-current');trace(active);}
 }
 const queue=()=>{if(!raf)raf=requestAnimationFrame(updateSteps);};
 // Desktop: when אופן העבודה reaches the top of the viewport, the line fills step by step.
 const procAxis=document.querySelector('.tx-circuit-process');
 let procPlayed=false,procRaf=0;
 function procFire(){
  procRaf=0;
  if(procPlayed||!wide.matches||!motion()||!procAxis||!steps.length)return;
  const sec=document.getElementById('process');
  if(!sec||sec.getBoundingClientRect().top>130)return;
  procPlayed=true;
  const marks=steps.map(s=>({s,rect:s.querySelector('.tx-process-mark').getBoundingClientRect()}));
  const rtl=getComputedStyle(procAxis).direction==='rtl';
  const first=rtl?marks[0]:marks[marks.length-1],last=rtl?marks[marks.length-1]:marks[0];
  const x1=first.rect.left+first.rect.width/2,x3=last.rect.left+last.rect.width/2;
  const t0=performance.now(),dur=2400;
  const tick=t=>{
   const p=Math.min(1,(t-t0)/dur);
   procAxis.style.setProperty('--tx-proc-frac',p.toFixed(4));
   const edge=x1+(x3-x1)*p;
   marks.forEach(({s,rect})=>{const cx=rect.left+rect.width/2;
    if((x3<=x1?edge<=cx:edge>=cx)&&!s.classList.contains('is-current')){s.classList.add('is-current');trace(s);}});
   if(p<1)requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
 }
 const queueProc=()=>{if(!procRaf)procRaf=requestAnimationFrame(procFire);};
 window.addEventListener('scroll',queueProc,{passive:true});
 window.addEventListener('resize',queueProc,{passive:true});
 queueProc();
 const processObserver=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting){window.addEventListener('scroll',queue,{passive:true});}
  else{window.removeEventListener('scroll',queue);}
  queue();
 });
 if(steps.length)processObserver.observe(steps[0].parentElement);
 window.addEventListener('resize',queue,{passive:true});
})();

// Compact header only; keep the existing desktop menu and no-JS fallback.
(() => {
 const header=document.querySelector('.site-header');
 const source=header?.querySelector('#navigation');
 const opener=header?.querySelector('.menu-button');
 if(!source||!opener||typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return;
 const compact=matchMedia('(max-width:1150px)');
 const root=document.documentElement;
 const dialog=document.createElement('dialog');
 dialog.id='tx-header-dialog';dialog.className='tx-header-dialog';dialog.setAttribute('aria-label','תפריט ראשי');
 dialog.innerHTML=`<div class="tx-drawer-shade" aria-hidden="true"></div><div class="tx-drawer-panel"><nav class="tx-drawer-links" aria-label="ניווט ראשי"></nav></div><button type="button" class="tx-drawer-close" aria-label="סגירת תפריט" autofocus><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m5 5 14 14M19 5 5 19"/></svg></button>`;
 const links=dialog.querySelector('.tx-drawer-links');
 const closer=dialog.querySelector('.tx-drawer-close');
 const panel=dialog.querySelector('.tx-drawer-panel');
 const shade=dialog.querySelector('.tx-drawer-shade');
 const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
 const motionOff=()=>reducedMotion.matches||root.classList.contains('technix-motion-off')||root.classList.contains('asw-no-animations')||typeof panel.animate!=='function';
 // The modal dialog makes the header inert, so the theme toggle moves inside while the menu is open.
 const themeToggle=header.querySelector('.tx-theme-toggle');
 // Keep close first in Tab order while leaving it visually over the opener.
 dialog.prepend(closer);
 header.prepend(opener);
 document.body.append(dialog);
 const syncMode=()=>{
  if(!compact.matches&&dialog.open){opener.setAttribute('aria-expanded','false');finish();}
  opener.setAttribute('aria-controls',compact.matches?dialog.id:source.id);
  if(compact.matches)opener.setAttribute('aria-haspopup','dialog');
  else opener.removeAttribute('aria-haspopup');
 };
 function position(){
  const r=opener.getBoundingClientRect();
  const hr=header.getBoundingClientRect();
  dialog.style.setProperty('--tx-menu-top',`${Math.max(hr.bottom,0)}px`);
  dialog.style.setProperty('--tx-theme-top',`${Math.max(hr.top+(hr.height-44)/2,0)}px`);
  dialog.style.setProperty('--tx-close-top',`${Math.max(r.top+(r.height-48)/2,0)}px`);
  dialog.style.setProperty('--tx-close-right',`${Math.max(innerWidth-r.right+(r.width-48)/2,0)}px`);
 }
 function open(){
  if(dialog.open)return;
  source.classList.remove('is-open');
  const copies=[...source.querySelectorAll('a[href]')].map(link=>link.cloneNode(true));
  links.replaceChildren(...copies);
  position();
  if(themeToggle)dialog.append(themeToggle);
  opener.setAttribute('aria-expanded','true');
  dialog.showModal();
  if(motionOff())return;
  const glide='cubic-bezier(.22,1,.36,1)';
  const total=Math.max(320,410+(copies.length-1)*50);
  const play=(node,frames,{duration,easing,delay=0})=>node.animate(frames,{
   duration,easing,delay,endDelay:total-duration-delay,fill:'both'
  });
  motion=[
   play(panel,[{transform:'translateX(100%)'},{transform:'none'}],{duration:320,easing:glide}),
   play(shade,[{opacity:0},{opacity:1}],{duration:240,easing:'ease-out'}),
   ...copies.map((link,i)=>play(link,[{opacity:0,transform:'translateX(12px)'},{opacity:1,transform:'none'}],{delay:70+i*50,duration:340,easing:glide}))
  ];
 }
 let closing=false,focusTarget=null,motion=[];
 function clearMotion(){motion.forEach(animation=>animation.cancel());motion=[];}
 function finish(){
  closing=false;dialog.classList.remove('tx-closing');
  if(dialog.open)dialog.close();
  clearMotion();
  if(themeToggle&&themeToggle.parentNode===dialog)header.append(themeToggle);
  if(focusTarget){
   if(!focusTarget.hasAttribute('tabindex'))focusTarget.tabIndex=-1;
   focusTarget.focus({preventScroll:true});
   focusTarget=null;
  }else if(compact.matches)opener.focus({preventScroll:true});
 }
 function close(target=null){
  if(!dialog.open||closing)return;
  focusTarget=target;
  opener.setAttribute('aria-expanded','false');
  const elapsed=Math.max(0,...motion.map(animation=>Number(animation.currentTime)||0));
  if(motionOff()||!elapsed){finish();return;}
  closing=true;
  dialog.classList.add('tx-closing');
  // Put the original keyframes on the same clock and run that clock backwards.
  // Starting at the current frame also lets a quick tap reverse mid-opening.
  const reversed=motion.map(animation=>{
   animation.playbackRate=-1;
   animation.currentTime=elapsed;
   animation.play();
   return animation.finished;
  });
  Promise.all(reversed).then(()=>{if(closing)finish();},()=>{});
 }
 opener.addEventListener('click',event=>{
  if(!compact.matches)return;
  event.preventDefault();event.stopImmediatePropagation();
  open();
 },true);
 closer.addEventListener('click',()=>close());
 shade.addEventListener('click',()=>close());
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();return;}
  if(closing){if(['Tab','Enter',' '].includes(event.key))event.preventDefault();return;}
  if(event.key!=='Tab')return;
  const items=[closer,...links.querySelectorAll('a')];
  if(themeToggle&&themeToggle.parentNode===dialog)items.push(themeToggle);
  const at=items.indexOf(document.activeElement);
  if(at<0)return;
  event.preventDefault();
  items[(at+(event.shiftKey?-1:1)+items.length)%items.length].focus();
 });
 links.addEventListener('focusin',event=>{
  if(!closing&&event.target.matches('a:focus-visible'))motion.forEach(animation=>animation.finish());
 });
 links.addEventListener('click',event=>{
  if(closing){event.preventDefault();return;}
  const link=event.target.closest('a');if(!link)return;
  const href=link.getAttribute('href');
  const inPage=href.startsWith('#')&&href.length>1&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey;
  // The rest of the page remains inert until the modal finishes closing.
  close(inPage?document.getElementById(href.slice(1)):null);
 });
 const syncMotion=()=>{if(motion.length&&motionOff()){if(closing)finish();else clearMotion();}};
 reducedMotion.addEventListener('change',syncMotion);
 new MutationObserver(syncMotion).observe(root,{attributes:true,attributeFilter:['class']});
 compact.addEventListener('change',syncMode);
 window.addEventListener('resize',()=>{if(dialog.open)position();},{passive:true});
 syncMode();
 root.classList.add('tx-drawer-ready');
})();
