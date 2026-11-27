(() => {
 'use strict';
 const scene=document.querySelector('.scene');
 const cosmos=document.getElementById('cosmos');
 const nav=document.querySelector('.nav-motion');
 const entries=[...document.querySelectorAll('.entry')];
 const toggle=document.querySelector('.motion-toggle');
 const status=document.querySelector('.motion-status');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const sensorSupported='DeviceOrientationEvent' in window && window.isSecureContext;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 // Wrap animated elements: intro transforms stay on their original nodes.
 // Deliberately exclude the moon and base rectangle, which stay stationary.
 const layers=[['.planes',.3],['.side-rings',.18],['.structure-left',.4],['.structure-right',.4],['.fan',.32],['.dark-star',.85],['.fragments',.65],['.orbits',.55],['.ground',.1],['.light',.85],['#lettering',.65]].map(([selector,depth])=>{
  const element=cosmos.querySelector(selector);
  const wrapper=document.createElementNS('http://www.w3.org/2000/svg','g');
  wrapper.classList.add('motion-layer');
  wrapper.dataset.depth=depth;
  element.before(wrapper);wrapper.append(element);
  return {wrapper,depth};
 });
 let ready=false,enabled=fine.matches&&!reduced.matches,sensorActive=false;
 let tx=0,ty=0,x=0,y=0,frame=0,last=0,baseline=null,sensorTimer=0,statusTimer=0;
 let sensorReceived=false,permissionPending=false;
 function announce(message){
  clearTimeout(statusTimer);status.textContent=message;
  statusTimer=setTimeout(()=>{status.textContent='';},4500);
 }
 function updateControl(){
  toggle.hidden=!ready||reduced.matches||(!fine.matches&&!sensorSupported);
  const active=enabled&&(fine.matches||sensorActive);
  toggle.setAttribute('aria-pressed',String(active));
  const label=active?'暂停倾斜效果':fine.matches?'开启鼠标视差':'开启手机倾斜';
  toggle.setAttribute('aria-label',label);toggle.title=label;
 }
 function paint(){
  for(const {wrapper,depth} of layers) wrapper.setAttribute('transform',`translate(${(x*8*depth).toFixed(3)} ${(y*5*depth).toFixed(3)})`);
  nav.style.setProperty('--nav-x',`${(x*4).toFixed(3)}px`);
  nav.style.setProperty('--nav-y',`${(y*2.5).toFixed(3)}px`);
  nav.style.setProperty('--nav-rx',`${(-y*1.4).toFixed(3)}deg`);
  nav.style.setProperty('--nav-ry',`${(x*1.8).toFixed(3)}deg`);
 }
 function tick(time){
  frame=0;
  if(document.hidden)return;
  const ease=1-Math.exp(-Math.min(time-(last||time-16),48)/105);last=time;
  x+=(tx-x)*ease;y+=(ty-y)*ease;
  if(Math.abs(tx-x)+Math.abs(ty-y)<.001){x=tx;y=ty;paint();last=0;return;}
  paint();frame=requestAnimationFrame(tick);
 }
 function target(nx,ny){
  tx=nx;ty=ny;
  if(reduced.matches){x=0;y=0;tx=0;ty=0;paint();return;}
  if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);
 }
 function reset(){baseline=null;target(0,0);}
 function activate(){if(ready)return;ready=true;scene.classList.add('is-ready');updateControl();}
 entries.at(-1).addEventListener('animationend',event=>{if(event.animationName==='entry-arrive')activate();});
 if(reduced.matches)activate();
 window.addEventListener('pageshow',event=>{
  if(!event.persisted||reduced.matches)return;
  ready=false;scene.classList.remove('is-ready');updateControl();
  for(const animation of scene.getAnimations({subtree:true})){
   if(!(animation instanceof CSSAnimation))continue;
   animation.cancel();animation.play();
  }
 });
 scene.addEventListener('pointermove',event=>{
  if(!ready||!enabled||sensorActive||reduced.matches||!fine.matches||event.pointerType==='touch')return;
  const box=scene.getBoundingClientRect();
  target(clamp((event.clientX-box.left)/box.width*2-1,-1,1),clamp((event.clientY-box.top)/box.height*2-1,-1,1));
 },{passive:true});
 scene.addEventListener('pointerleave',()=>{if(!sensorActive)reset();});
 window.addEventListener('blur',reset);
 function onOrientation(event){
  if(!ready||!enabled||!sensorActive||reduced.matches||document.hidden)return;
  if(!Number.isFinite(event.beta)||!Number.isFinite(event.gamma))return;
  sensorReceived=true;clearTimeout(sensorTimer);
  if(!baseline){baseline={beta:event.beta,gamma:event.gamma};return;}
  const delta=(value,origin)=>((value-origin+540)%360)-180;
  const dx=delta(event.gamma,baseline.gamma),dy=delta(event.beta,baseline.beta);
  const angle=(screen.orientation?.angle||0)*Math.PI/180;
  target(clamp((dx*Math.cos(angle)+dy*Math.sin(angle))/20,-1,1),clamp((dy*Math.cos(angle)-dx*Math.sin(angle))/20,-1,1));
 }
 function stopSensor(){
  sensorActive=false;clearTimeout(sensorTimer);baseline=null;
  window.removeEventListener('deviceorientation',onOrientation);
 }
 toggle.addEventListener('click',async()=>{
  if(reduced.matches||permissionPending)return;
  if(enabled&&(fine.matches||sensorActive)){enabled=false;stopSensor();reset();updateControl();return;}
  if(fine.matches){enabled=true;reset();updateControl();return;}
  if(!sensorSupported)return;
  permissionPending=true;toggle.disabled=true;
  try{
   // iOS requires this call directly inside a user gesture, over HTTPS.
   const request=window.DeviceOrientationEvent.requestPermission;
   const result=typeof request==='function'?await request.call(window.DeviceOrientationEvent):'granted';
   if(result!=='granted'){announce('未开启倾斜权限，画面保持静止');return;}
   if(reduced.matches)return;
   enabled=true;sensorActive=true;sensorReceived=false;reset();
   window.addEventListener('deviceorientation',onOrientation,{passive:true});
   sensorTimer=setTimeout(()=>{
    if(!sensorReceived){stopSensor();enabled=false;reset();updateControl();announce('未检测到方向感应，画面保持静止');}
   },4000);
  }catch{enabled=false;announce('无法开启倾斜，画面保持静止');}
  finally{permissionPending=false;toggle.disabled=false;updateControl();}
 });
 reduced.addEventListener('change',()=>{
  stopSensor();enabled=fine.matches&&!reduced.matches;
  if(frame)cancelAnimationFrame(frame);frame=0;last=0;x=y=0;reset();paint();
  if(reduced.matches)activate();updateControl();
 });
 fine.addEventListener('change',()=>{stopSensor();enabled=fine.matches&&!reduced.matches;reset();updateControl();});
 window.addEventListener('resize',reset,{passive:true});
 screen.orientation?.addEventListener('change',reset);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;last=0;x=y=tx=ty=0;baseline=null;paint();}
 });
 updateControl();
})();
