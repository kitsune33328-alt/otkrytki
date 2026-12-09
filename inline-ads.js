/* Non-sticky, in-flow RTB placements. Each slot is requested once. */
(()=> {
 const slots=[...document.querySelectorAll('[data-inline-rtb]')];
 if(!slots.length)return;
 window.yaContextCb=window.yaContextCb||[];
 if(!document.querySelector('script[src="https://yandex.ru/ads/system/context.js"]')){
  const script=document.createElement('script');script.async=true;script.src='https://yandex.ru/ads/system/context.js';document.head.append(script);
 }
 const render=slot=>{
  if(slot.dataset.requested)return;
  slot.dataset.requested='1';
  const target=slot.firstElementChild;
  window.yaContextCb.push(()=>{if(!target.isConnected)return;
   Ya.Context.AdvManager.render({blockId:'R-A-20617299-1',renderTo:target.id,statId:Number(slot.dataset.inlineRtb),onError:()=>{slot.hidden=true;}});
  });
 };
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);render(entry.target);}},{rootMargin:'100px'});
  slots.forEach(slot=>observer.observe(slot));
 }else slots.forEach(render);
})();
