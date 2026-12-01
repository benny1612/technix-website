/* Temporary on-device diagnostic for the mobile menu + rotation failure. Remove after use. */
(function(){
'use strict';
var d=document.createElement('div');
d.id='tx-diag';
d.style.cssText='position:fixed;left:0;right:0;bottom:0;max-height:50%;overflow:auto;background:#101418;color:#7CFF9B;font:12px/1.5 monospace;z-index:2147483647;padding:8px 10px;direction:ltr;text-align:left;white-space:pre-wrap;border-top:2px solid #7CFF9B';
document.documentElement.appendChild(d);
function log(k,v){var p=document.createElement('div');p.textContent=k+': '+v;d.appendChild(p);}
window.addEventListener('error',function(e){log('JS-ERROR',e.message+' @'+(e.filename||'inline')+':'+e.lineno);});
document.addEventListener('click',function(e){
  var mb=e.target.closest?e.target.closest('.menu-button'):null;
  log('click(cap)',(mb?'TARGET=menu-button':'target='+e.target.tagName+'.'+String(e.target.className).slice(0,50)));
},true);
document.addEventListener('touchstart',function(e){
  var t=e.touches[0];
  log('touch(cap)',Math.round(t.clientX)+','+Math.round(t.clientY)+' on '+e.target.tagName+'.'+String(e.target.className).slice(0,40));
},true);
setTimeout(function(){
  var mb=document.querySelector('.menu-button');
  var nav=document.getElementById('navigation');
  var r=mb?mb.getBoundingClientRect():null;
  var stack=r?document.elementsFromPoint(r.left+r.width/2,r.top+r.height/2).map(function(e){return e.tagName+'.'+String(e.className).split(' ')[0];}).slice(0,5).join(' > '):'n/a';
  var asw=null;try{asw=localStorage.getItem('asw-user-settings');}catch(err){asw='THROWS: '+err.name;}
  log('UA',navigator.userAgent);
  log('viewport',innerWidth+'x'+innerHeight+' dpr='+devicePixelRatio);
  log('inlineRan',String(window.__inlineRan));
  log('menuAttached',String(window.__menuAttached));
  log('rotTick(should grow)',String(window.__rotTick));
  log('ready+reduce+motionStopped',(typeof ready!=='undefined'?'ready-var-visible':'n/a')+' reduce='+matchMedia('(prefers-reduced-motion:reduce)').matches+' motionStopped='+String(window.technixMotionStopped));
  log('menuButtons count',document.querySelectorAll('.menu-button').length+' navs count='+document.querySelectorAll('#navigation').length);
  log('stack@button',stack);
  log('nav display',nav?getComputedStyle(nav).display:'NO NAV');
  log('asw-settings',String(asw).slice(0,120));
  var a=document.querySelector('.brand-photo.is-active');
  log('activePhoto',a?a.getAttribute('src'):'none');
  setTimeout(function(){
    log('rotTick again',String(window.__rotTick)+' (grew='+(window.__rotTick>0)+')');
    var a2=document.querySelector('.brand-photo.is-active');
    log('activePhoto again',a2?a2.getAttribute('src'):'none');
  },4500);
},3000);
})();

/* no-op: retrigger preview build */
