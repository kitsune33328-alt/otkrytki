document.querySelectorAll('[data-share-page]').forEach(b=>b.addEventListener('click',async()=>{const status=document.querySelector('.status');try{if(navigator.share){await navigator.share({title:document.querySelector('h1').textContent,url:location.href});return}if(navigator.clipboard){await navigator.clipboard.writeText(location.href);status.textContent='Ссылка скопирована.';return}}catch(e){if(e.name==='AbortError')return}status.textContent='Скопируйте адрес этой страницы из браузера.'}));document.addEventListener('click',async e=>{const a=e.target.closest('a[download]');if(!a||e.defaultPrevented||a.origin===location.origin)return;e.preventDefault();if(a.dataset.busy)return;a.dataset.busy='1';const status=document.querySelector('.status');try{const r=await fetch(a.href,{mode:'cors',credentials:'omit'});if(!r.ok)throw Error('download');const b=await r.blob();const u=URL.createObjectURL(b);const x=document.createElement('a');x.href=u;x.download=a.download;document.body.append(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);}catch(e){status.textContent='Не удалось сохранить автоматически. Откройте оригинал и сохраните его через меню браузера.'}finally{delete a.dataset.busy}});
document.querySelectorAll('[data-share-image]').forEach(button=>{
 let file=null;const status=document.querySelector('.status'),download=document.querySelector('a[download]');
 const fallback=()=>{if(status)status.textContent='Отправка файла недоступна. Скачайте открытку или поделитесь ссылкой.'};
 button.addEventListener('click',async()=>{
  if(!navigator.share||!download){fallback();return}
  try{
   if(!file){button.disabled=true;button.textContent='Подготовка…';const r=await fetch(download.href,{mode:'cors',credentials:'omit'});if(!r.ok)throw Error('download');let b=await r.blob();if(!b.type.startsWith('image/'))throw Error('format');if(b.type==='image/webp'&&typeof createImageBitmap==='function'){try{const bitmap=await createImageBitmap(b),c=document.createElement('canvas');c.width=bitmap.width;c.height=bitmap.height;c.getContext('2d').drawImage(bitmap,0,0);bitmap.close();const jpg=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.95));if(jpg)b=jpg}catch(_){}}const ext=({'image/webp':'webp','image/png':'png','image/jpeg':'jpg','image/gif':'gif'})[b.type]||'jpg';file=new File([b],'otkrytka.'+ext,{type:b.type});if(navigator.userActivation&&!navigator.userActivation.isActive){if(status)status.textContent='Открытка готова. Нажмите «Поделиться открыткой» ещё раз.';return}}
   if(navigator.canShare&&!navigator.canShare({files:[file]})){fallback();return}
   await navigator.share({files:[file]});
  }catch(e){if(e.name!=='AbortError')fallback()}finally{button.disabled=false;button.textContent='Поделиться открыткой'}
 });
});

/* Optional Otkrytki365 constructor suggestion. Existing interactions are untouched. */
(()=>{if(document.querySelector('script[src*="constructor-promo-v1.js"]'))return;const s=document.createElement("script");s.src="/constructor-promo-v1.js";s.defer=true;document.head.append(s)})();
