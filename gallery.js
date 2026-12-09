document.querySelectorAll('.grid article img').forEach(i=>{i.removeAttribute('width');i.removeAttribute('height');i.loading='lazy';i.decoding='async';const bad=()=>i.setAttribute('data-broken','');i.addEventListener('error',bad);if(i.complete&&!i.naturalWidth)bad();});
(()=>{const s=document.createElement('script');s.src='privacy-settings.js?v=2';document.body.append(s)})();

/* Save actual media bytes rather than navigating to external preview URLs. */
document.addEventListener('click', async function(e) {
  const a=e.target.closest('a[download]');
  if(!a || e.defaultPrevented) return;
  if(a.dataset.downloading){e.preventDefault();return;}
  const url=new URL(a.href,location.href);
  if(!/^https?:$/.test(url.protocol)||url.origin===location.origin|| (url.hostname==='storage.yandexcloud.net' && url.pathname.startsWith('/otkrytki-kazhdiy-den-media/downloads/')))return;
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
    alert('Не удалось скачать файл. Попробуйте открыть сайт в Safari или Chrome и повторить скачивание.');
  } finally {delete a.dataset.downloading;a.removeAttribute('aria-busy');}
},true);

/* In-page postcard preview; retain existing download destinations. */
(()=>{
 const style=document.createElement('style');
 style.textContent='.postcard-preview{border:0;border-radius:18px;background:#fffaf7;color:#49353d;padding:14px;width:min(94vw,720px);max-height:94vh;box-sizing:border-box;overflow:auto}.postcard-preview::backdrop{background:#20151bd9}.postcard-preview img{display:block;width:auto;max-width:100%;max-height:72vh;object-fit:contain;margin:auto}.postcard-preview-actions{display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:12px}.postcard-preview button,.postcard-preview a{font:inherit;border:0;border-radius:12px;padding:10px 15px;background:#8d596b;color:white;cursor:pointer;text-decoration:none}.postcard-preview-close{display:block;margin:0 0 8px auto}';
 document.head.append(style);
 const dialog=document.createElement('dialog');
 dialog.className='postcard-preview';dialog.setAttribute('aria-label','Просмотр открытки');
 dialog.innerHTML='<button type="button" class="postcard-preview-close" aria-label="Закрыть">×</button><img alt=""><div class="postcard-preview-actions"><a download>Скачать</a><button type="button">Поделиться</button></div><p role="status" style="text-align:center;font-size:13px"></p>';
 document.body.append(dialog);
 const img=dialog.querySelector('img'),dl=dialog.querySelector('a'),share=dialog.querySelector('.postcard-preview-actions button'),status=dialog.querySelector('p');
 let previewUrl='';
 dialog.querySelector('.postcard-preview-close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>{img.removeAttribute('src');status.textContent=''});
 document.addEventListener('click',e=>{
  const a=e.target.closest('a.media-open');const source=a?.querySelector('img');
  if(!source||e.defaultPrevented||typeof dialog.showModal!=='function')return;
  e.preventDefault();const download=a.closest('article')?.querySelector('a[download]');
  previewUrl=source.currentSrc||source.src;img.src=previewUrl;img.alt=source.alt;
  dl.href=download?.href||previewUrl;dl.download=download?.getAttribute('download')||'otkrytka.webp';
  status.textContent='';dialog.showModal();
 });
 let prepared=null, generation=0;
 const prepare=async()=>{
  const token=++generation;prepared=null;share.disabled=true;share.textContent='Подготовка…';
  for(const url of [dl.href,previewUrl]){
   try{const res=await fetch(url,{mode:'cors',credentials:'omit'});if(!res.ok)continue;
    const blob=await res.blob();if(!blob.size||!blob.type.startsWith('image/'))continue;
    const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'})[blob.type]||'jpg';
    let file=new File([blob],'otkrytka.'+ext,{type:blob.type});
    if(blob.type!=='image/jpeg'){
     try{const bitmap=await createImageBitmap(blob);const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0);bitmap.close();const jpeg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95));if(jpeg)file=new File([jpeg],'otkrytka.jpg',{type:'image/jpeg'});}catch(e){}
    }
    if(token!==generation)return;prepared=file;break;
   }catch(e){}
  }
  if(token===generation){share.disabled=false;share.textContent='Поделиться';}
 };
 document.addEventListener('click',e=>{if(e.target.closest('a.media-open img')&&dialog.open)prepare()});
 dialog.addEventListener('close',()=>{generation++;prepared=null;});
 share.onclick=()=>{
  if(prepared&&navigator.share&&(!navigator.canShare||navigator.canShare({files:[prepared]}))){
   navigator.share({files:[prepared]}).catch(e=>{if(e.name!=='AbortError')status.textContent='Откройте сайт в Safari или скачайте открытку для отправки.';});
  }else{status.textContent=!prepared?'Не удалось получить файл для отправки. Скачайте открытку.':'Этот браузер не поддерживает отправку файлов. Скачайте открытку.';}
 };
 const polish=document.createElement('style');polish.textContent='.postcard-preview{max-height:calc(100dvh - 32px);border-radius:20px}.postcard-preview img{max-height:65dvh}.postcard-preview .postcard-preview-close{width:36px;height:36px;padding:0;border-radius:50%;font-size:23px;line-height:1}.postcard-preview p:empty{display:none}.postcard-preview button:disabled{opacity:.6}';document.head.append(polish);
})();
