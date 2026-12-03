'use strict';
(function(){
 const stage=document.querySelector('.nf-stage'),btn=document.querySelector('.nf-switch');
 if(!stage||!btn)return;
 const live=document.querySelector('.nf-live');
 btn.addEventListener('click',function(){
  stage.classList.add('is-on');
  if(live)live.textContent='האור נדלק. הדף שחיפשת לא נמצא.';
  const first=stage.querySelector('.nf-actions a');
  if(first)setTimeout(function(){first.focus({preventScroll:true})},50);
 });
})();
