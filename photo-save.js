/* iPhone/iPad: save media via the native share sheet, not iCloud Downloads. */
(()=>{
  const appleMobile=/iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  if(!appleMobile)return;
  let dialog, image, video, save, status, fileLink, prepared, objectUrl, serial=0;
  const mimeByExt={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',mp4:'video/mp4'};
  const extByMime={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','video/mp4':'mp4'};
  function cleanup(){
    serial++;prepared=null;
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
    style.textContent='.photo-save-dialog{border:0;border-radius:20px;padding:16px;margin:auto;width:min(92vw,480px);max-height:90dvh;box-sizing:border-box;color:#49353d;background:#fffaf7;text-align:center;overflow:auto}.photo-save-dialog::backdrop{background:#20151bd9}.photo-save-dialog img,.photo-save-dialog video{display:block;max-width:100%;max-height:49dvh;width:auto;margin:8px auto 12px;object-fit:contain;border-radius:8px;-webkit-touch-callout:default;user-select:auto}.photo-save-dialog [hidden]{display:none!important}.photo-save-dialog button,.photo-save-dialog a{font:inherit;border:0;border-radius:12px;padding:12px 16px;background:#8d596b;color:#fff;cursor:pointer;text-decoration:none}.photo-save-dialog .ps-close{display:block;margin:0 0 4px auto;padding:4px 11px;font-size:22px}.photo-save-dialog .ps-save{width:100%;font-weight:600}.photo-save-dialog button:disabled{opacity:.55}.photo-save-dialog p{font:inherit;font-size:14px;line-height:1.45;margin:10px 0}.photo-save-dialog .ps-file{display:inline-block;background:transparent;color:#8d596b;text-decoration:underline;padding:5px}';
    document.head.append(style);
    dialog=document.createElement('dialog');
    dialog.className='photo-save-dialog';
    dialog.setAttribute('aria-label','Сохранить открытку в Фото');
    dialog.innerHTML='<button class="ps-close" type="button" aria-label="Закрыть">×</button><h2 style="font-size:20px;margin:0">Сохранить в Фото</h2><img alt="Открытка"><video controls playsinline hidden></video><button class="ps-save" type="button" disabled>Сохранить в Фото</button><p role="status" aria-live="polite"></p><a class="ps-file" download hidden>Скачать в Файлы</a>';
    document.body.append(dialog);
    image=dialog.querySelector('img');video=dialog.querySelector('video');save=dialog.querySelector('.ps-save');status=dialog.querySelector('[role=status]');fileLink=dialog.querySelector('.ps-file');
    dialog.querySelector('.ps-close').onclick=close;
    dialog.addEventListener('close',cleanup);
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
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
            const bitmap=await createImageBitmap(blob),can=document.createElement('canvas');
            can.width=bitmap.width;can.height=bitmap.height;
            const ctx=can.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,can.width,can.height);ctx.drawImage(bitmap,0,0);bitmap.close();
            const jpeg=await new Promise(resolve=>can.toBlob(resolve,'image/jpeg',.96));
            if(jpeg){blob=jpeg;type='image/jpeg';}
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
        save.disabled=false;save.hidden=!canShare;
        if(canShare)status.textContent='Нажмите кнопку, затем в меню iPhone выберите '+(expectVideo?'«Сохранить видео».':'«Сохранить изображение».');
        else status.textContent=expectVideo?'Скачайте видео в Файлы, затем откройте его и выберите «Сохранить видео».':'Нажмите и удерживайте открытку выше, затем выберите «Сохранить в Фото».';
        fileLink.hidden=!expectVideo||canShare;
        return;
      }catch(e){}
    }
    if(token!==serial)return;
    save.hidden=true;
    status.textContent=expectVideo?'Не удалось подготовить видео. Попробуйте скачать его в Файлы.':'Нажмите и удерживайте открытку выше, затем выберите «Сохранить в Фото».';
    if(expectVideo&&urls[0]){fileLink.href=urls[0];fileLink.download=filename||'otkrytka.mp4';fileLink.hidden=false;}
  }
  function open(url,preview,filename){
    create();cleanup();
    const token=serial;
    const isVideo=/\.mp4(?:[?#]|$)/i.test(url)||/\.mp4$/i.test(filename||'');
    image.hidden=isVideo;video.hidden=!isVideo;
    if(isVideo)video.src=url;else image.src=preview||url;
    save.disabled=true;save.hidden=false;fileLink.hidden=true;
    status.textContent='Подготавливаем открытку…';
    if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else{dialog.setAttribute('open','');dialog.style.display='block';dialog.style.position='fixed';dialog.style.inset='0';dialog.style.zIndex='2147483647';}}
    loadFile([...new Set([url,preview].filter(Boolean))],filename,token,isVideo);
  }
  window.postcardSaveToPhotos=(blob,filename)=>{
    const url=URL.createObjectURL(blob);
    open(url,url,filename);
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
  // Window capture runs before the existing gallery and New Year download handlers.
  window.addEventListener('click',e=>{
    const a=e.target.closest?.('a[download]');
    if(a&&!a.classList.contains('ps-file')&&a.href&&!/^(blob|data):/i.test(a.href)){
      const card=a.closest('article,.ny-card,.viewer,.postcard-preview');
      const media=card?.querySelector('img:not([hidden])');
      const preview=media?.currentSrc||media?.src||'';
      e.preventDefault();e.stopImmediatePropagation();
      open(a.href,preview,a.getAttribute('download')||'otkrytka');return;
    }
    const button=e.target.closest?.('#ny-save');
    if(button){
      const media=document.querySelector('#ny-preview img');
      if(media?.src){e.preventDefault();e.stopImmediatePropagation();open(media.src,media.src,'otkrytka.jpg');}
    }
  },true);
})();