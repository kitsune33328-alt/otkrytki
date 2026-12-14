/* Local on-image editing. The form fields remain the single source of truth. */
(() => {
 'use strict';
 let active=null;
 function close(){if(!active)return;const {panel,highlight}=active;active=null;panel.remove();highlight.remove()}
 function open(canvas,host,box,ids){
  close();ids=Array.isArray(ids)?ids:[ids];
  const sources=ids.map(id=>document.getElementById(id)).filter(Boolean);if(!sources.length)return;
  const panel=document.createElement('div');panel.className='image-text-panel';panel.setAttribute('role','group');panel.setAttribute('aria-label','Редактировать текст на изображении');
  const head=document.createElement('div');head.className='image-text-head';
  const label=document.createElement('strong');label.textContent=sources.length>1?'Дата и время':document.querySelector('label[for="'+sources[0].id+'"]')?.textContent||'Текст';
  const done=document.createElement('button');done.type='button';done.className='image-text-done';done.textContent='Готово';done.onclick=close;head.append(label,done);panel.append(head);
  let first;
  for(const source of sources){
   const input=document.createElement(source.tagName==='TEXTAREA'?'textarea':'input');
   if(input.tagName==='INPUT')input.type=source.type||'text';else input.rows=3;
   if(source.maxLength>=0)input.maxLength=source.maxLength;
   input.value=source.value;input.setAttribute('aria-label',document.querySelector('label[for="'+source.id+'"]')?.textContent||'Текст');
   input.addEventListener('input',()=>{source.value=input.value;source.dispatchEvent(new Event('input',{bubbles:true}));highlight.hidden=true});
   input.addEventListener('keydown',e=>{if(e.key==='Escape'||(e.key==='Enter'&&input.tagName==='INPUT'&&!['date','time'].includes(input.type))){e.preventDefault();close()}});
   first??=input;panel.append(input)
  }
  const highlight=document.createElement('span');highlight.className='image-text-highlight';highlight.setAttribute('aria-hidden','true');
  const c=canvas.getBoundingClientRect(),h=host.getBoundingClientRect();
  const sx=c.width/canvas.width,sy=c.height/canvas.height;
  const x=c.left-h.left+(box.x-box.w/2)*sx,y=c.top-h.top+(box.y-box.h/2)*sy;
  Object.assign(highlight.style,{left:Math.max(0,x)+'px',top:Math.max(0,y)+'px',width:Math.min(c.width,box.w*sx)+'px',height:Math.max(14,box.h*sy)+'px'});
  // Put the native text input opposite the selected line so its live preview remains visible.
  panel.classList.add(box.y<canvas.height*.48?'image-text-bottom':'image-text-top');
  host.append(highlight,panel);active={panel,highlight,host};
  first.focus({preventScroll:true});
  if(typeof first.setSelectionRange==='function'&&['text','textarea'].includes(first.type)){try{first.setSelectionRange(first.value.length,first.value.length)}catch(_){}}
 }
 document.addEventListener('pointerdown',e=>{if(active&&!active.panel.contains(e.target))close()},true);
 document.addEventListener('focusin',e=>{if(active&&!active.panel.contains(e.target))close()});
 window.addEventListener('resize',()=>{if(active&&document.activeElement===document.body)close()});
 function zoomButton(host,canvas,action,description='Увеличить изображение'){
  const button=document.createElement('button');button.type='button';button.className='image-zoom-button';button.setAttribute('aria-label',description);button.title=description;
  button.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M8 10.5h5M10.5 8v5"/></svg>';
  button.onclick=()=>{close();action(canvas)};host.append(button);return button;
 }
 function zoom(canvas){
  const dialog=document.createElement('dialog');dialog.className='image-zoom-dialog';
  const btn=document.createElement('button');btn.type='button';btn.textContent='Закрыть';btn.onclick=()=>dialog.close();
  const img=document.createElement('img');img.alt='Готовая открытка';
  canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob);img.src=url;dialog.append(btn,img);document.body.append(dialog);dialog.addEventListener('close',()=>{URL.revokeObjectURL(url);dialog.remove()},{once:true});dialog.showModal()},'image/png');
 }
 window.ImageTextEditor={open,close,zoomButton,zoom};
})();
