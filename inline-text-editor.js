/* Local on-image editing. The form fields remain the single source of truth. */
(() => {
 'use strict';
 let active=null;
 function close(){if(!active)return;const {surface,observer}=active;active=null;observer?.disconnect();surface.remove()}
 function position(){
  if(!active)return;
  const {canvas,host,box,input,surface}=active,c=canvas.getBoundingClientRect(),h=host.getBoundingClientRect();
  if(!c.width||!c.height)return;
  const sx=c.width/canvas.width,sy=c.height/canvas.height;
  const size=(box.size||48)*sx,step=(box.step||60)*sy;
  // Keep the CSS font at least 16px to avoid Safari's automatic focus zoom.
  const scale=Math.min(1,size/16),factor=1/scale;
  const width=Math.min(c.width,(box.width||box.w)*sx),height=Math.max(step,(box.lines||1)*step);
  const centerX=c.left-h.left+box.x*sx,centerY=c.top-h.top+box.y*sy;
  const font=(box.font||'48px Georgia').replace(/([\d.]+)px/,Math.max(16,size)+'px');
  Object.assign(surface.style,{left:(centerX-width/2)+'px',top:(centerY-height/2)+'px',width:width+'px',height:height+'px',outlineColor:box.color||'#674e3c',transform:box.angle?'rotate('+box.angle+'rad)':'none'});
  Object.assign(input.style,{left:'0px',top:'0px',width:(width*factor)+'px',height:(height*factor)+'px',font,lineHeight:(step*factor)+'px',transform:'scale('+scale+')',caretColor:box.color||'#674e3c',outlineColor:box.color||'#674e3c'});
  if(input.tagName==='TEXTAREA')input.scrollTop=0;
 }
 function refresh(canvas,boxes){
  if(active?.canvas!==canvas)return;
  const match=boxes.find(b=>b.id===active.source.id||Array.isArray(b.id)&&b.id.includes(active.source.id));
  if(match)active.box=match;
  position();
 }
 function open(canvas,host,box,id){
  close();
  const source=document.getElementById(Array.isArray(id)?id[0]:id);if(!source)return;
  const picker=['date','time'].includes(source.type);
  const input=document.createElement(picker?'input':'textarea');
  if(picker)input.type=source.type;
  else {input.rows=1;input.wrap='soft';input.enterKeyHint=source.tagName==='TEXTAREA'?'enter':'done'}
  input.className='image-text-direct';input.value=source.value;
  if(source.maxLength>=0)input.maxLength=source.maxLength;
  input.setAttribute('aria-label',document.querySelector('label[for="'+source.id+'"]')?.textContent||'Текст открытки');
  input.addEventListener('input',()=>{if(!picker&&source.tagName!=='TEXTAREA'&&/[\r\n]/.test(input.value))input.value=input.value.replace(/[\r\n]+/g,' ');source.value=input.value;source.dispatchEvent(new Event('input',{bubbles:true}))});
  input.addEventListener('change',()=>{if(picker){source.value=input.value;source.dispatchEvent(new Event('input',{bubbles:true}));close()}});
  input.addEventListener('keydown',e=>{if(e.key==='Escape'||(e.key==='Enter'&&!e.isComposing&&source.tagName!=='TEXTAREA'&&!picker)){e.preventDefault();close()}});
  input.addEventListener('blur',()=>{if(active?.input===input)close()});
  // The native caret sits directly on the canvas lettering. Only the canvas
  // paints the text, including while typing, so the export never differs.
  const surface=document.createElement('div');surface.className='image-text-surface';surface.append(input);host.append(surface);active={canvas,host,box,source,input,surface};
  if(typeof ResizeObserver==='function'){active.observer=new ResizeObserver(position);active.observer.observe(canvas)}
  position();input.focus({preventScroll:true});
  if(!picker){try{input.setSelectionRange(input.value.length,input.value.length)}catch(_){}}
  else{try{input.showPicker?.()}catch(_){}}
 }
 document.addEventListener('pointerdown',e=>{if(active&&e.target!==active.input)close()},true);
 window.addEventListener('resize',position);
 window.visualViewport?.addEventListener('resize',position);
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
 window.ImageTextEditor={open,close,refresh,zoomButton,zoom};
})();
