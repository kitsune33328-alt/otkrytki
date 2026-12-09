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
