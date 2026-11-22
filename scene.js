(() => {
 'use strict';
 const NS='http://www.w3.org/2000/svg';
 // Trace the source silhouette instead of a regular polygon.
 const outline=[[674,70],[700,180],[776,96],[749,207],[856,164],[779,248],[899,258],[784,298],[880,359],[765,351],[821,442],[726,380],[726,470],[675,397],[621,470],[623,379],[526,444],[578,352],[465,357],[565,299],[449,259],[570,248],[491,164],[600,205],[572,96],[650,179]];
 const path=points=>points.map(([x,y],i)=>`${i?'L':'M'}${x} ${y}`).join(' ')+'Z';
 document.getElementById('darkStarShape').setAttribute('d',path(outline));
 // Unequal split glass shards with ivory highlights, cyan refraction and mauve shadows.
 const tips=[[640,167],[703,198],[770,215],[773,282],[769,350],[707,368],[638,394],[603,334],[560,282],[608,231]];
 const silhouette=[];
 tips.forEach(([x,y],i)=>{
  const angle=Math.atan2(y-282,x-674),nx=-Math.sin(angle),ny=Math.cos(angle);
  const a=[674+nx*4,282+ny*4],b=[674-nx*4,282-ny*4];
  silhouette.push(path([a,[x,y],b]));
  for(const [side,color] of [[a,i%2?'#c4cbd1':'#efe3ce'],[b,i%3?'#b8aebc':'#92b9c4']]){
   const facet=document.createElementNS(NS,'path');facet.setAttribute('d',path([[674,282],[x,y],side]));facet.setAttribute('fill',color);facet.setAttribute('opacity','.62');document.getElementById('glassFacets').append(facet);
  }
 });
 document.getElementById('glassSilhouette').setAttribute('d',silhouette.join(' '));
 document.addEventListener('visibilitychange',()=>{
  document.querySelectorAll('#cosmos g,#cosmos circle,.entry').forEach(el=>{el.style.animationPlayState=document.hidden?'paused':'running';});
 });
})();
