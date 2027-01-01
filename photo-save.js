/* iPhone/iPad: save media via the native share sheet, not iCloud Downloads. */
(()=>{
  const appleMobile=/iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  if(!appleMobile)return;
  let dialog, image, video, save, share, status, fileLink, prepared, objectUrl, shareUrl='', canShareFile=false, serial=0;
  const mimeByExt={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',mp4:'video/mp4'};
  const extByMime={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','video/mp4':'mp4'};
  function cleanup(){
    serial++;prepared=null;canShareFile=false;shareUrl='';
    if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=null;}
    if(image)image.removeAttribute('src');
    if(video){video.pause();video.removeAttribute('src');video.load();}
    if(fileLink)fileLink.removeAttribute('href');
  }
  function close(){
    if(dialog.open&&typeof dialog.close==='function')dialog.close();
    else{dialog.removeAttribute('open');dialog.style.display='none';cleanup();}
  }
  function create(){
    if(dialog)return;
    const style=document.createElement('style');
    style.textContent='.photo-save-dialog{border:0;border-radius:20px;padding:16px;margin:auto;width:min(92vw,480px);max-height:90dvh;box-sizing:border-box;color:#49353d;background:#fffaf7;text-align:center;overflow:auto}.photo-save-dialog::backdrop{background:#20151bd9}.photo-save-dialog img,.photo-save-dialog video{display:block;max-width:100%;max-height:49dvh;width:auto;margin:8px auto 12px;object-fit:contain;border-radius:8px;-webkit-touch-callout:default;user-select:auto}.photo-save-dialog [hidden]{display:none!important}.photo-save-dialog button,.photo-save-dialog a{font:inherit;border:0;border-radius:12px;padding:12px 16px;background:#8d596b;color:#fff;cursor:pointer;text-decoration:none}.photo-save-dialog .ps-close{display:block;margin:0 0 4px auto;padding:4px 11px;font-size:22px}.photo-save-dialog .ps-actions{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:8px}.photo-save-dialog .ps-actions button{width:100%;min-width:0;min-height:44px;padding:9px 7px;font:600 14px/1.25 system-ui;white-space:normal}.photo-save-dialog .ps-share{border:1px solid #8d596b;background:#fff;color:#825366}.photo-save-dialog .ps-actions:has(.ps-save[hidden]){grid-template-columns:1fr}.photo-save-dialog button:disabled{opacity:.55}.photo-save-dialog p{font:inherit;font-size:14px;line-height:1.45;margin:10px 0}.photo-save-dialog .ps-file{display:inline-block;background:transparent;color:#8d596b;text-decoration:underline;padding:5px}';
    document.head.append(style);
    dialog=document.createElement('dialog');
    dialog.className='photo-save-dialog';
    dialog.setAttribute('aria-label','Сохранить или поделиться открыткой');
    dialog.innerHTML='<button class="ps-close" type="button" aria-label="Закрыть">×</button><h2 style="font-size:20px;margin:0">Открытка</h2><img alt="Открытка"><video controls playsinline hidden></video><div class="ps-actions"><button class="ps-save" type="button" disabled>Сохранить в Фото</button><button class="ps-share" type="button" disabled>Поделиться</button></div><p role="status" aria-live="polite"></p><a class="ps-file" download hidden>Скачать в Файлы</a>';
    document.body.append(dialog);
    image=dialog.querySelector('img');video=dialog.querySelector('video');save=dialog.querySelector('.ps-save');share=dialog.querySelector('.ps-share');status=dialog.querySelector('[role=status]');fileLink=dialog.querySelector('.ps-file');
    dialog.querySelector('.ps-close').onclick=close;
    dialog.addEventListener('close',cleanup);
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
    // Both buttons use the prepared file and call the native sheet directly
    // from the tap, preserving iOS user activation.
    share.onclick=async()=>{
      if(prepared&&canShareFile){
        try{await navigator.share({files:[prepared]});return;}
        catch(e){
          if(e.name==='AbortError')return;
          canShareFile=false;share.textContent='Поделиться ссылкой';
          status.textContent='Не удалось отправить файл через меню браузера. Можно сохранить открытку в Фото или нажать «Поделиться ссылкой».';
          share.disabled=!shareUrl;return;
        }
      }
      if(!shareUrl){status.textContent='Не удалось подготовить файл для отправки. Попробуйте сохранить открытку в Фото.';return;}
      try{
        if(navigator.share){await navigator.share({title:'Открытка',url:shareUrl});return;}
        if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(shareUrl);status.textContent='Ссылка на открытку скопирована.';return;}
      }catch(e){if(e.name==='AbortError')return;}
      status.textContent='Не удалось отправить файл. Скопируйте ссылку на открытку: ';
      const a=document.createElement('a');a.href=shareUrl;a.textContent=shareUrl;
      a.style.cssText='display:block;overflow-wrap:anywhere;background:transparent;color:#8d596b;text-decoration:underline;padding:3px';
      status.append(a);
    };
    save.onclick=async()=>{
      if(!prepared)return;
      try{
        await navigator.share({files:[prepared]});
        status.textContent='Если вы выбрали «Сохранить изображение» или «Сохранить видео», проверьте приложение «Фото».';
      }catch(e){
        if(e.name==='AbortError')return;
        save.hidden=true;
        status.textContent=video.hidden?'Нажмите и удерживайте открытку выше, затем выберите «Сохранить в Фото».':'Сохранение через меню недоступно. Скачайте видео в Файлы, затем откройте его и выберите «Сохранить видео».';
        fileLink.hidden=video.hidden;
      }
    };
  }
  async function loadFile(urls,filename,token,expectVideo){
    for(const url of urls){
      if(token!==serial)return;
      if(!url)continue;
      try{
        const res=await fetch(url,{mode:'cors',credentials:'omit'});
        if(!res.ok)continue;
        let blob=await res.blob();
        if(!blob.size)continue;
        let type=blob.type.split(';')[0];
        if(!type||type==='application/octet-stream')type=mimeByExt[new URL(url,location.href).pathname.split('.').pop().toLowerCase()]||'';
        if(expectVideo?!type.startsWith('video/'):!type.startsWith('image/'))continue;
        if(type==='image/webp'){
          try{
            let bitmap,decodeUrl;
            try{
              if(typeof createImageBitmap==='function'){try{bitmap=await createImageBitmap(blob);}catch(e){}}
              if(!bitmap){
                decodeUrl=URL.createObjectURL(blob);
                bitmap=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=decodeUrl;});
              }
              const can=document.createElement('canvas');
              can.width=bitmap.naturalWidth||bitmap.width;can.height=bitmap.naturalHeight||bitmap.height;
              const ctx=can.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,can.width,can.height);ctx.drawImage(bitmap,0,0);
              const jpeg=await new Promise(resolve=>can.toBlob(resolve,'image/jpeg',.96));
              if(jpeg){blob=jpeg;type='image/jpeg';}
            }finally{bitmap?.close?.();if(decodeUrl)URL.revokeObjectURL(decodeUrl);}
          }catch(e){}
        }
        if(token!==serial)return;
        const name=(filename||'otkrytka').replace(/\.[a-z0-9]+$/i,'')+'.'+(extByMime[type]||'jpg');
        prepared=new File([blob],name,{type});
        objectUrl=URL.createObjectURL(prepared);
        if(expectVideo)video.src=objectUrl;else image.src=objectUrl;
        fileLink.href=objectUrl;fileLink.download=name;
        let canShare=false;
        try{canShare=!!navigator.share&&(!navigator.canShare||navigator.canShare({files:[prepared]}));}catch(e){}
        canShareFile=canShare;
        save.disabled=false;save.hidden=!canShare;
        share.disabled=!canShare&&!shareUrl;
        share.textContent=canShare?'Поделиться':'Поделиться ссылкой';
        if(canShare)status.textContent='Для сохранения выберите в меню iPhone '+(expectVideo?'«Сохранить видео».':'«Сохранить изображение».')+' Для отправки близким нажмите «Поделиться».';
        else status.textContent=expectVideo?'Скачайте видео в Файлы, затем откройте его и выберите «Сохранить видео».':'Нажмите и удерживайте открытку выше, затем выберите «Сохранить в Фото».';
        fileLink.hidden=!expectVideo||canShare;
        return;
      }catch(e){}
    }
    if(token!==serial)return;
    save.hidden=true;share.disabled=!shareUrl;share.textContent='Поделиться ссылкой';
    status.textContent=expectVideo?'Не удалось подготовить видео. Попробуйте скачать его в Файлы.':'Нажмите и удерживайте открытку выше, затем выберите «Сохранить в Фото».';
    if(expectVideo&&urls[0]){fileLink.href=urls[0];fileLink.download=filename||'otkrytka.mp4';fileLink.hidden=false;}
  }
  function open(url,preview,filename,detailUrl){
    create();cleanup();
    // Prefer the postcard page when native file sharing is unavailable.
    try{const target=new URL(detailUrl||url,location.href);if(/^https?:$/.test(target.protocol)){target.hash='';shareUrl=target.href;}}catch(e){}
    const token=serial;
    const isVideo=/\.mp4(?:[?#]|$)/i.test(url)||/\.mp4$/i.test(filename||'');
    image.hidden=isVideo;video.hidden=!isVideo;
    if(isVideo)video.src=url;else image.src=preview||url;
    save.disabled=true;save.hidden=false;share.disabled=true;share.textContent='Поделиться';fileLink.hidden=true;
    status.textContent='Подготавливаем открытку…';
    if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else{dialog.setAttribute('open','');dialog.style.display='block';dialog.style.position='fixed';dialog.style.inset='0';dialog.style.zIndex='2147483647';}}
    loadFile([...new Set([url,preview].filter(Boolean))],filename,token,isVideo);
  }
  window.postcardOpenShare=(url,preview,filename,detailUrl)=>open(url,preview,filename,detailUrl);
  window.postcardSaveToPhotos=(blob,filename)=>{
    const url=URL.createObjectURL(blob);
    open(url,url,filename);
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
  // Window capture runs before the existing gallery and New Year download handlers.
  window.addEventListener('click',e=>{
    const a=e.target.closest?.('a[download]');
    if(a&&!a.classList.contains('ps-file')&&a.href&&!/^(blob|data):/i.test(a.href)){
      const card=a.closest('article,.ny-card,.viewer,.postcard-preview,.detail');
      const media=card?.querySelector('img:not([hidden])');
      const preview=media?.currentSrc||media?.src||'';
      e.preventDefault();e.stopImmediatePropagation();
      const candidate=card?.dataset.detail||card?.querySelector('a.media-open[href],a.live-tile-media[href]')?.href;
      let detail=candidate;
      if(!detail&&card?.matches('.postcard-preview'))detail=Array.from(card.querySelectorAll('a:not([download])')).find(link=>!link.hidden&&link.getAttribute('href'))?.href;
      if(!detail&&document.querySelector('.detail'))detail=location.origin+location.pathname;
      window.otkrytkiRecordDownloadAction?.(a);open(a.href,preview,a.getAttribute('download')||'otkrytka',detail);return;
    }
    const button=e.target.closest?.('#ny-save');
    if(button){
      const media=document.querySelector('#ny-preview img');
      if(media?.src){e.preventDefault();e.stopImmediatePropagation();window.otkrytkiRecordDownloadAction?.(button);open(media.src,media.src,'otkrytka.jpg');}
    }
  },true);
})();

/* Shared detail-page controls, including catalog pages without seo-detail.js. */
(()=>{
 const detail=document.querySelector('.detail'), actions=detail?.querySelector('.actions'), download=actions?.querySelector('a[download]');
 if(!actions||!download)return;
 const status=detail.querySelector('.status')||Object.assign(document.createElement('p'),{className:'status'});
 if(!status.isConnected){status.setAttribute('role','status');actions.after(status);}
 const apple=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if(apple)download.textContent='Сохранить в Фото';
 // Video detail pages have their own file-sharing control. Do not append URL or image-share buttons.
 if(actions.querySelector('[data-share-video]'))return;
 const add=(label,handler)=>{const b=document.createElement('button');b.type='button';b.className='btn secondary';b.textContent=label;b.addEventListener('click',handler);actions.append(b);return b;};
 if(!actions.querySelector('[data-share-page]'))add('Поделиться ссылкой',async()=>{try{if(navigator.share){await navigator.share({title:document.title,url:location.href});return;}await navigator.clipboard.writeText(location.href);status.textContent='Ссылка скопирована.';}catch(e){if(e.name!=='AbortError')status.textContent='Скопируйте адрес страницы из браузера.';}});
 if(!actions.querySelector('[data-share-image]')){
 let file;
 const b=add('Поделиться открыткой',async()=>{try{if(!navigator.share)throw Error('share');if(!file){b.disabled=true;const response=await fetch(download.href,{mode:'cors',credentials:'omit'});if(!response.ok)throw Error('download');const blob=await response.blob();if(!blob.type.startsWith('image/'))throw Error('format');file=new File([blob],'otkrytka.'+(blob.type.split('/')[1]==='jpeg'?'jpg':blob.type.split('/')[1]),{type:blob.type});if(navigator.userActivation&&!navigator.userActivation.isActive){status.textContent='Открытка готова. Нажмите кнопку ещё раз.';return;}}if(navigator.canShare&&!navigator.canShare({files:[file]}))throw Error('share');await navigator.share({files:[file]});}catch(e){if(e.name!=='AbortError')status.textContent='Отправка файла недоступна. Сохраните открытку или поделитесь ссылкой.';}finally{b.disabled=false;}});
 }
 if(!apple&&!document.querySelector('script[src*="seo-detail.js"]')&&download.origin!==location.origin)download.addEventListener('click',async e=>{e.preventDefault();if(download.dataset.busy)return;download.dataset.busy='1';try{const response=await fetch(download.href,{mode:'cors',credentials:'omit'});if(!response.ok)throw Error('download');const url=URL.createObjectURL(await response.blob());const a=document.createElement('a');a.href=url;a.download=download.getAttribute('download')||new URL(download.href).pathname.split('/').pop()||'otkrytka.jpg';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}catch(e){status.textContent='Не удалось скачать файл. Откройте изображение и сохраните его через меню браузера.';}finally{delete download.dataset.busy;}});
})();

