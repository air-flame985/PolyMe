(() => {
 const blogLink=document.querySelector('[data-blog-passage-link]');
 const icon=blogLink.querySelector('img');
 const passage=document.querySelector('.blog-passage');
 const emblem=passage.querySelector('.blog-passage-emblem');
 const wheel=passage.querySelector('.blog-passage-wheel');
 const scene=document.querySelector('.scene');
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const flight=550,close=450,hold=200,turn=1000;
 let departureTimer;

 blogLink.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||reducedMotion.matches||!emblem.animate)return;
  event.preventDefault();
  if(!passage.hidden)return;

  const source=icon.getBoundingClientRect();
  const viewport=document.documentElement;
  const size=Math.min(300,viewport.clientWidth*.73,viewport.clientHeight*.45);
  const x=viewport.clientWidth/2-size*231/512;
  const y=viewport.clientHeight*.46-size*252/512;
  passage.style.cssText=[
   ['x',x+'px'],['y',y+'px'],['size',size+'px'],['flight',flight+'ms'],
   ['split',(flight-170)+'ms'],['close',close+'ms'],['turn',turn+'ms'],
  ].map(([name,value])=>'--passage-'+name+':'+value).join(';');
  passage.hidden=false;
  scene.classList.add('is-entering-blog');
  emblem.animate([
   {transform:'translate('+ (source.left-x) +'px,'+ (source.top-y) +'px) scale('+source.width/size+','+source.height/size+')'},
   {transform:'none'},
  ],{duration:flight,easing:'cubic-bezier(.22,.78,.3,1)'});

  departureTimer=setTimeout(()=>{
   if(blogLink.origin===location.origin&&'onpageswap' in window&&'CSSViewTransitionRule' in window){
    location.assign(blogLink.href);
    return;
   }
   passage.classList.add('is-spinning');
   departureTimer=setTimeout(()=>location.assign(blogLink.href),turn);
  },flight+close+hold);
 });

 window.addEventListener('pageswap',event=>{
  if(!event.viewTransition)return;
  if(passage.hidden||event.activation?.entry?.url!==blogLink.href){
   event.viewTransition.skipTransition();
   return;
  }
  wheel.style.viewTransitionName='polyme-blog-wheel';
 });
 window.addEventListener('pagehide',()=>clearTimeout(departureTimer));
 window.addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  passage.hidden=true;
  passage.classList.remove('is-spinning');
  scene.classList.remove('is-entering-blog');
  wheel.style.viewTransitionName='';
 });
})();
