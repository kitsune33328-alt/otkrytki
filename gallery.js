document.querySelectorAll('.grid article img').forEach(i=>{if(!i.hasAttribute('loading'))i.loading='lazy';i.decoding='async';const bad=()=>i.setAttribute('data-broken','');i.addEventListener('error',bad);if(i.complete&&!i.naturalWidth)bad();});
(()=>{const s=document.createElement('script');s.src='/privacy-settings.js?v=5';document.body.append(s)})();

/* Save actual media bytes rather than navigating to external preview URLs. */
document.addEventListener('click', async function(e) {
  const a=e.target.closest('a[download]');
  if(!a || e.defaultPrevented) return;
  if(a.dataset.downloading){e.preventDefault();return;}
  const url=new URL(a.href,location.href);
  if(!/^https?:$/.test(url.protocol)||url.origin===location.origin)return;
  e.preventDefault();
  a.dataset.downloading='1';
  a.setAttribute('aria-busy','true');
  try {
    const response=await fetch(url.href,{mode:'cors',credentials:'omit'});
    if(!response.ok)throw new Error('HTTP '+response.status);
    const blob=await response.blob();
    if(!blob.size||! /^(image\/|video\/|application\/octet-stream)/i.test(blob.type))throw new Error('Media unavailable');
    const ext=({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','video/mp4':'mp4' })[blob.type.split(';')[0]]||url.pathname.split('.').pop();
    const name=(a.getAttribute('download')||'otkrytka').replace(/\.[a-z0-9]+$/i,'')+'.'+ext;
    const object=URL.createObjectURL(blob);
    const link=document.createElement('a');link.href=object;link.download=name;
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(object),60000);
  } catch(err) {
    alert('Не удалось скачать файл. Повторите скачивание чуть позже.');
  } finally {delete a.dataset.downloading;a.removeAttribute('aria-busy');}
},true);

/* In-page postcard preview; retain existing download destinations. */
(()=>{
 const style=document.createElement('style');
 style.textContent='.postcard-preview{border:0;border-radius:18px;background:#fffaf7;color:#49353d;padding:14px;width:min(94vw,720px);max-height:94vh;box-sizing:border-box;overflow:auto}.postcard-preview::backdrop{background:#20151bd9}.postcard-preview img{display:block;width:auto;max-width:100%;max-height:72vh;object-fit:contain;margin:auto}.postcard-preview-actions{display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:12px}.postcard-preview button,.postcard-preview a{font:inherit;border:0;border-radius:12px;padding:10px 15px;background:#8d596b;color:white;cursor:pointer;text-decoration:none}.postcard-preview-close{display:block;margin:0 0 8px auto}';
 document.head.append(style);
 const dialog=document.createElement('dialog');
 dialog.className='postcard-preview';dialog.setAttribute('aria-label','Просмотр открытки');
 dialog.innerHTML='<button type="button" class="postcard-preview-close" aria-label="Закрыть">×</button><img alt=""><video controls loop playsinline hidden style="width:100%;max-height:56dvh;object-fit:contain"></video><div class="postcard-preview-actions"><a download>Скачать</a><button type="button">Поделиться</button></div><p role="status" style="text-align:center;font-size:13px"></p>';
 const detailLink=document.createElement('a');detailLink.textContent='Страница открытки';detailLink.hidden=true;detailLink.style.cssText='display:block;text-align:center;margin-top:10px;background:transparent;color:#8d596b';dialog.append(detailLink);
 const img=dialog.querySelector('img'),dl=dialog.querySelector('a'),share=dialog.querySelector('.postcard-preview-actions button'),status=dialog.querySelector('p');
 const video=dialog.querySelector('video');let isVideo=false;
 let previewUrl='', previewFallback='', prepareController=null;
 const metric=(goal,details={})=>{try{if(location.hostname==='otkrytki-365.ru'&&localStorage.getItem('privacyChoiceV2')==='analytics'&&typeof window.ym==='function')window.ym(114958834,'reachGoal',goal,details);}catch(e){}};
 let cardDetails={};

 dialog.querySelector('.postcard-preview-close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>{if(prepareController)prepareController.abort();prepareController=null;img.removeAttribute('src');img.style.removeProperty('width');img.style.removeProperty('aspect-ratio');video.pause();video.removeAttribute('src');video.load();generation++;prepared=null;status.textContent=''});
 img.addEventListener('error',()=>{if(dialog.open&&previewFallback&&img.src!==previewFallback){const fallback=previewFallback;previewFallback='';img.src=fallback;}else if(dialog.open&&!isVideo){status.textContent='Не удалось открыть превью. Попробуйте скачать открытку.';}});
 document.addEventListener('click',e=>{
  const a=e.target.closest('a.media-open');const source=a?.querySelector('img,video');
  if(!source||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||typeof dialog.showModal!=='function')return;
  e.preventDefault();const article=a.closest('article');const download=article?.querySelector('a[download]');const detail=article?.dataset.detail;detailLink.hidden=!detail;detailLink.style.display=detail?'block':'none';if(detail)detailLink.href=detail;else detailLink.removeAttribute('href');
  isVideo=source.tagName==='VIDEO';previewUrl=isVideo?(source.currentSrc||source.querySelector('source')?.dataset.src||source.querySelector('source')?.src||a.href):(source.currentSrc||source.src);previewFallback=isVideo?'':source.src;
  img.hidden=isVideo;img.style.display=isVideo?'none':'block';video.hidden=!isVideo;img.alt=source.alt||source.getAttribute('aria-label')||'';
  if(isVideo){video.src=previewUrl;video.play().catch(()=>{});}
  else{
   // Reuse the decoded responsive thumbnail already visible in the catalog.
   // Known dimensions reserve space even before the image is decoded.
   const w=source.naturalWidth||Number(source.getAttribute('width'));
   const h=source.naturalHeight||Number(source.getAttribute('height'));
   if(w>0&&h>0){img.style.width='min(100%, '+(56*w/h)+'dvh)';img.style.aspectRatio=w+' / '+h;}
   else{img.style.removeProperty('width');img.style.removeProperty('aspect-ratio');}
   img.decoding='async';img.src=previewUrl;
  }
  dl.href=download?.href||previewUrl;dl.download=download?.getAttribute('download')||'otkrytka.webp';
  cardDetails={card:source.alt||source.getAttribute('aria-label')||'',image:new URL(isVideo?previewUrl:(source.src||previewUrl),location.href).pathname};status.textContent='';if(!dialog.isConnected)document.body.append(dialog);dialog.showModal();metric('card_open',cardDetails);
 });
 let prepared=null, generation=0;
 const prepare=async()=>{
  if(prepareController)prepareController.abort();
  const controller=new AbortController();prepareController=controller;
  const token=++generation;prepared=null;share.disabled=true;share.textContent='Подготовка…';
  // Let the already-cached image paint before requesting full-resolution sharing bytes.
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  if(token!==generation||controller.signal.aborted)return;
  for(const url of new Set([dl.href,previewFallback||previewUrl,previewUrl])){
   if(token!==generation||controller.signal.aborted)return;
   try{const res=await fetch(url,{mode:'cors',credentials:new URL(url,location.href).origin===location.origin?'same-origin':'omit',signal:controller.signal});if(!res.ok)continue;
    const blob=await res.blob();if(token!==generation||controller.signal.aborted)return;if(!blob.size)continue;if(isVideo){if(!/^(video\/mp4|application\/octet-stream)/i.test(blob.type))continue;if(token!==generation)return;prepared=new File([blob],'otkrytka.mp4',{type:'video/mp4'});break;}if(!blob.type.startsWith('image/'))continue;
    const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'})[blob.type]||'jpg';
    let file=new File([blob],'otkrytka.'+ext,{type:blob.type});
    if(blob.type!=='image/jpeg'){
     let bitmap,decodeUrl;
     try{
      if(typeof createImageBitmap==='function'){try{bitmap=await createImageBitmap(blob)}catch(e){}}
      if(!bitmap){decodeUrl=URL.createObjectURL(blob);bitmap=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=decodeUrl;});}
      const canvas=document.createElement('canvas');canvas.width=bitmap.naturalWidth||bitmap.width;canvas.height=bitmap.naturalHeight||bitmap.height;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0);
      const jpeg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95));if(jpeg)file=new File([jpeg],'otkrytka.jpg',{type:'image/jpeg'});
     }catch(e){}finally{bitmap?.close?.();if(decodeUrl)URL.revokeObjectURL(decodeUrl);}
    }
    if(token!==generation)return;prepared=file;break;
   }catch(e){}
  }
  if(token===generation){share.disabled=false;share.textContent='Поделиться';if(prepareController===controller)prepareController=null;}
 };
 document.addEventListener('click',e=>{if(e.target.closest('a.media-open')&&dialog.open&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)prepare()});
 dialog.addEventListener('close',()=>{generation++;prepared=null;});
 const linkButton=document.createElement('button');linkButton.type='button';linkButton.textContent='Поделиться ссылкой';linkButton.hidden=true;share.after(linkButton);
 const shareLink=()=>{
  const url=!detailLink.hidden&&detailLink.href?detailLink.href:(previewFallback||previewUrl);
  if(navigator.share){navigator.share({title:img.alt||'Открытка',url}).catch(e=>{if(e.name!=='AbortError')showLink(url)});}
  else showLink(url);
 };
 function showLink(url){
  if(navigator.clipboard?.writeText){navigator.clipboard.writeText(url).then(()=>{status.textContent='Ссылка на открытку скопирована.'}).catch(()=>manualLink(url));}
  else manualLink(url);
 }
 function manualLink(url){status.textContent='Скопируйте ссылку на открытку: ';const field=document.createElement('input');field.readOnly=true;field.value=url;field.style.width='100%';status.append(field);field.focus();field.select();}
 linkButton.onclick=()=>{metric('card_share_link_click',cardDetails);shareLink();};
 dialog.addEventListener('close',()=>{linkButton.hidden=true;});
 function fallback(){status.textContent='Отправка файла недоступна. Можно скачать открытку или поделиться ссылкой.';linkButton.hidden=false;}
 share.onclick=()=>{
  const details={...cardDetails};metric('card_share_click',details);
  try{
   if(prepared&&navigator.share&&(!navigator.canShare||navigator.canShare({files:[prepared]}))){
    navigator.share({files:[prepared]}).then(()=>metric('card_share_success',details)).catch(e=>{if(e.name!=='AbortError')fallback();});
   }else fallback();
  }catch(e){fallback();}
 };
 document.querySelectorAll('.live-card').forEach(card=>{
 const a=card.querySelector('a.media-open'),download=card.querySelector('a[download]');if(!a||!download)return;
 const b=document.createElement('button');b.type='button';b.textContent='Поделиться';b.style.cssText='display:block;width:100%;margin-top:8px;padding:10px;border:1px solid #8d596b;border-radius:12px;background:#fff;color:#8d596b;font:inherit;cursor:pointer';
 download.after(b);b.onclick=()=>{a.click();};
 });
 const polish=document.createElement('style');polish.textContent='.postcard-preview{max-height:calc(100dvh - 48px);border-radius:20px;overflow:auto}.postcard-preview img{max-height:56dvh}.postcard-preview .postcard-preview-close{width:36px;height:36px;padding:0;border-radius:50%;font-size:23px;line-height:1}.postcard-preview p:empty{display:none}.postcard-preview button:disabled{opacity:.6}';document.head.append(polish);
})();


/* Optional Otkrytki365 constructor suggestion. Existing interactions are untouched. */
(()=>{if(document.querySelector('script[src*="constructor-promo-v1.js"]'))return;const s=document.createElement("script");s.src="/constructor-promo-v1.js";s.defer=true;document.head.append(s)})();
