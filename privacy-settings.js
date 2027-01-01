/* Cookie-free aggregate statistics. No visitor IDs, raw URL, raw referrer, or personal data payload. */
(()=>{
 if(window.top!==window.self||location.origin!=='https://otkrytki-365.ru'||window.__otkrytkiAggregateStarted||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1')return;
 window.__otkrytkiAggregateStarted=true;
 let reported=false;
 function sourceCategory(){
  // Only fixed categories leave the browser; never transmit raw URL, query or referrer.
  const h=(domain,root)=>domain===root||domain.endsWith('.'+root);
  const tagged=(new URLSearchParams(location.search).get('utm_source')||'').trim().toLowerCase();
  const tags={yandex:'yandex',ya:'yandex',google:'google',pinterest:'pinterest',max:'max',vk:'vk',telegram:'telegram',tg:'telegram'};
  if(Object.prototype.hasOwnProperty.call(tags,tagged))return tags[tagged];
  if(!document.referrer)return 'direct_unknown';
  try{
   const domain=new URL(document.referrer).hostname.toLowerCase();
   if(h(domain,'yandex.ru')||h(domain,'ya.ru')||h(domain,'yandex.com')||h(domain,'yandex.kz')||h(domain,'yandex.by'))return 'yandex';
   if(/(^|\.)google\.(com|ru|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(domain))return 'google';
   if(h(domain,'pin.it')||/(^|\.)pinterest\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(domain))return 'pinterest';
   if(h(domain,'max.ru'))return 'max';
   if(h(domain,'vk.com')||h(domain,'vk.ru')||h(domain,'vkontakte.ru'))return 'vk';
   if(h(domain,'t.me')||h(domain,'telegram.org'))return 'telegram';
   return 'other';
  }catch(_){return 'direct_unknown'}
 }
 function send(){
  if(reported||document.visibilityState!=='visible'||document.prerendering)return;
  reported=true;
  document.removeEventListener('visibilitychange',send);
  document.removeEventListener('prerenderingchange',send);
  const type=performance.getEntriesByType?.('navigation')?.[0]?.type;
  let outside=!document.referrer;
  if(document.referrer){try{outside=new URL(document.referrer).origin!==location.origin}catch(_){outside=true}}
  const entry=outside&&type!=='reload'&&type!=='back_forward';
  fetch('https://functions.yandexcloud.net/d4eic6tqf4vg4n25i5qs',{
   method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',
   cache:'no-store',keepalive:true,headers:{'Content-Type':'text/plain;charset=UTF-8'},
   body:entry?'1:'+sourceCategory():'0'
  }).catch(()=>{});
 }
 document.addEventListener('visibilitychange',send);
 document.addEventListener('prerenderingchange',send);
 send();
})();


/* Aggregate engagement: one fixed event per page, no identifiers or editor contents.
   No event data is stored in the browser; no raw URLs, values, photos or text are sent. */
(()=>{
 if(window.top!==window.self||location.origin!=='https://otkrytki-365.ru'||window.__otkrytkiEngagementStarted||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1')return;
 window.__otkrytkiEngagementStarted=true;
 const allowed=new Set(['page_sample','view30','view60','editor_open','editor_edit','editor_export','invite_open','invite_edit','invite_export','download_click','share_click']);
 const sent=new Set();
 const path=location.pathname;
 const kind=path==='/constructor.html'?'editor':(/^\/priglasheniya(?:-[a-z0-9-]+)?\.html$/.test(path)&&document.getElementById('front')?'invite':'');
 function event(name){
  // An explicit refusal of analytics also suppresses new behavioral counts.
  try{if(localStorage.getItem('privacyChoiceV2')==='necessary')return;}catch(_){return;}
  if(!allowed.has(name)||sent.has(name)||document.visibilityState!=='visible'||document.prerendering)return;
  sent.add(name);
  fetch('https://functions.yandexcloud.net/d4eic6tqf4vg4n25i5qs',{
   method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',
   cache:'no-store',keepalive:true,headers:{'Content-Type':'text/plain;charset=UTF-8'},body:'e:'+name
  }).catch(()=>{});
 }
 let visibleStart=null,visibleMs=0,timer;
 function tick(){
  clearTimeout(timer);
  const now=performance.now();
  if(visibleStart!==null){visibleMs+=Math.max(0,now-visibleStart);visibleStart=null;}
  if(document.visibilityState!=='visible'||document.prerendering)return;
  event('page_sample');
  if(kind)event(kind+'_open');
  if(visibleMs>=30000)event('view30');
  if(visibleMs>=60000)event('view60');
  visibleStart=now;
  if(visibleMs<60000)timer=setTimeout(tick,Math.max(1,(visibleMs<30000?30000:60000)-visibleMs));
 }
 document.addEventListener('visibilitychange',tick);
 document.addEventListener('prerenderingchange',tick);
 window.addEventListener('pagehide',()=>{clearTimeout(timer);visibleStart=null;});
 window.addEventListener('pageshow',tick);
 tick();
 const editorControls='#to,#occasion,#preset,#wish,#from,#font,#color,#scale,#photo,.image-text-direct';
 const invitationControls='#title,#subtitle,#coverExtra,#greeting,#message,#date,#time,#place,#footer,#font,#frontColor,#backColor,#logo,.image-text-direct,.inv-element-panel input,.inv-element-panel textarea';
 function edit(e){
  if(kind&&e.isTrusted&&e.target?.closest?.(kind==='editor'?editorControls:invitationControls))event(kind+'_edit');
 }
 document.addEventListener('input',edit,true);
 document.addEventListener('change',edit,true);
 window.addEventListener('click',e=>{
  if(!e.isTrusted||!e.target?.closest)return;
  const action=e.target.closest('button,a');
  if(!action||action.disabled||action.getAttribute('aria-disabled')==='true')return;
  if(kind==='editor'){
   if(action.matches('#prevBg,#nextBg,#autoColor,#swatches button'))event('editor_edit');
   if(action.matches('#save,#share'))event('editor_export');
   return;
  }
  if(kind==='invite'){
   if(action.matches('[data-template],[data-mode],#removeLogo'))event('invite_edit');
   if(action.matches('[data-export]'))event('invite_export');
   return;
  }
  if(action.matches('a[download],.ps-save,.ps-file'))event('download_click');
  if(action.matches('.ps-share,[data-share-page],[data-share-image],[data-share-video],.postcard-preview-actions button')||
     (action.matches('button')&&/^(?:поделиться|скопировать ссылку)/i.test(action.textContent.trim())))event('share_click');
 },true);
})();

(()=>{if(window.top!==window.self||document.getElementById('privacyNotice'))return;const id=114958834,key='privacyChoiceV2';let choice=null;try{choice=localStorage.getItem(key)}catch(e){}let active=false;function start(){if(active||location.hostname!=='otkrytki-365.ru')return;active=true;window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};window.ym.l=Date.now();const s=document.createElement('script');s.async=true;s.src='https://mc.yandex.ru/metrika/tag.js';document.head.append(s);ym(id,'init',{clickmap:false,trackLinks:false,accurateTrackBounce:true,webvisor:false});}const p=document.createElement('aside');p.id='privacyNotice';p.setAttribute('aria-label','Настройки конфиденциальности');p.style.cssText='position:fixed;bottom:12px;left:12px;right:12px;max-width:420px;margin:auto;z-index:10000;background:linear-gradient(135deg,#fffaf5,#fcecf1);color:#49353d;border:1px solid #ecd4dc;border-radius:23px;padding:16px 18px;box-shadow:0 8px 32px #70445426';p.innerHTML='<div style="display:flex;gap:12px;align-items:center"><span aria-hidden="true" style="flex:0 0 58px;align-self:center;color:#98647b"><svg viewBox="0 0 64 76" width="58" height="69" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M40 14c-3-1-6-2-10-1C17 13 8 23 8 35s10 23 23 23 23-10 23-23c0-3-1-6-2-8-7 2-13-4-12-13Z"/><circle cx="21" cy="29" r="2.3"/><circle cx="35" cy="23" r="2"/><circle cx="40" cy="43" r="2.5"/><circle cx="24" cy="47" r="2"/><path d="M31 36l2 1M16 39l1 2M48 7c-5-7-13 0 0 10 13-10 5-17 0-10ZM19 65c-4-6-11 0 0 9 11-9 4-15 0-9Z"/></svg></span><div><p style="font:13px/1.45 system-ui;margin:5px 0 10px">Без cookies считаем открытия. Дополнительно считаем общие действия, популярность открыток и время видимой страницы без идентификаторов посетителей; «Только необходимые» отключает дополнительные показатели. С вашего разрешения подключаем Яндекс Метрику, чтобы улучшать сайт. <a href="/privacy.html">Подробнее</a>.</p></div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-choice="necessary" style="flex:1;padding:10px;border:1px solid #98647b;border-radius:14px;background:white;color:#854b63;cursor:pointer">Только необходимые</button><button type="button" data-choice="analytics" style="flex:1;padding:10px;border:1px solid #98647b;border-radius:14px;background:#98647b;color:white;cursor:pointer">Разрешить аналитику ♡</button></div>';p.hidden=!!choice;document.body.append(p);let footer=document.querySelector('footer');if(!footer){footer=document.createElement('footer');document.body.append(footer)}const links=document.createElement('p');links.innerHTML='<a href="/privacy.html">Конфиденциальность и правила сайта</a> · <button type="button" style="border:0;background:none;color:#854b63;text-decoration:underline;cursor:pointer;font:inherit">Настройки cookies</button>';if(footer.querySelector('a[href="/privacy.html"],a[href="privacy.html"]')){links.querySelector('a').remove();if(links.firstChild?.nodeType===3)links.firstChild.remove()}footer.append(links);links.querySelector('button').onclick=()=>p.hidden=false;p.addEventListener('click',e=>{const next=e.target.closest('[data-choice]')?.dataset.choice;if(!next)return;choice=next;try{localStorage.setItem(key,next)}catch(e){}p.hidden=true;if(next==='analytics')start();else if(active){active=false;try{ym(id,'destruct')}catch(e){}document.cookie.split(';').forEach(c=>{const n=c.split('=')[0].trim();if(n.startsWith('_ym')){for(const d of ['', '; domain='+location.hostname,'; domain=.'+location.hostname])document.cookie=n+'=; Max-Age=0; path=/'+d}});location.reload()}});if(choice==='analytics')start();document.addEventListener('click',e=>{const a=e.target.closest('a[download],a.download');if(a&&active&&choice==='analytics')ym(id,'reachGoal','card_download_click')},true)})();

/* Aggregate interest per public catalog postcard, without user IDs or raw URLs. */
(()=>{
 if(window.top!==window.self||location.origin!=='https://otkrytki-365.ru'||window.__otkrytkiCardRankStarted||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1')return;
 window.__otkrytkiCardRankStarted=true;
 const sent=new Set();
 function slug(link){
  try{
   const u=new URL(link,location.origin);
   if(u.origin!==location.origin)return null;
   const m=u.pathname.match(/^\/otkrytka\/([a-z0-9]+(?:-[a-z0-9]+)*)\.html$/);
   return m&&m[1].length<=120?m[1]:null;
  }catch(_){return null}
 }
 function publicCard(action){
  const card=action.closest('article,.ny-card,[data-detail]');
  let id=slug(card?.dataset.detail||card?.querySelector('a.media-open[href],a.live-tile-media[href]')?.href);
  if(id)return id;
  const preview=action.closest('.postcard-preview');
  if(preview){
   const link=[...preview.querySelectorAll('a[href]:not([download])')].find(a=>!a.hidden&&slug(a.href));
   id=slug(link?.href);if(id)return id;
  }
  if(action.closest('.detail'))return slug(location.pathname);
  if(action.matches('#ny-save')){
   const media=document.querySelector('#ny-preview img');
   if(media?.src){
    const match=[...document.querySelectorAll('article[data-detail]')].find(a=>a.querySelector('a[download]')?.href===media.src||a.querySelector('img')?.src===media.src);
    return slug(match?.dataset.detail);
   }
  }
  return null;
 }
 function count(action){
  try{if(localStorage.getItem('privacyChoiceV2')==='necessary')return;}catch(_){return;}
  if(!action||action.disabled||document.visibilityState!=='visible'||document.prerendering)return;
  const id=publicCard(action);
  if(!id||sent.has(id))return;
  sent.add(id);
  fetch('https://functions.yandexcloud.net/d4eic6tqf4vg4n25i5qs',{
   method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',
   cache:'no-store',keepalive:true,headers:{'Content-Type':'text/plain;charset=UTF-8'},
   body:'d:'+id
  }).catch(()=>{});
 }
 // Called by existing iOS save handler before it stops event propagation.
 window.otkrytkiRecordDownloadAction=count;
 window.addEventListener('click',e=>{
  if(!e.isTrusted)return;
  const action=e.target?.closest?.('a[download]:not(.ps-file),#ny-save');
  if(action)count(action);
 },true);
})();

/* Accessible internal back navigation. */
(()=>{if(document.currentScript?.dataset.noSiteBack==='true')return;const path=location.pathname;if(path==='/'||path==='/index.html'||document.querySelector('[data-site-back]'))return;
const b=document.createElement('button');b.type='button';b.dataset.siteBack='';b.setAttribute('aria-label','Назад');b.style.cssText='display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;flex:0 0 44px;padding:0;border:0;background:transparent;color:inherit;cursor:pointer;vertical-align:middle;';b.innerHTML='<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 4-8 8 8 8"/></svg>';
const header=document.querySelector('header');if(header)header.prepend(b);else document.body.prepend(b);
b.onclick=()=>{let ref;try{ref=new URL(document.referrer)}catch(e){}if(ref&&ref.origin===location.origin&&ref.pathname!==path&&history.length>1){history.back();return;}const crumb=[...document.querySelectorAll('nav.crumb a,nav.trail a,[aria-label="Хлебные крошки"] a')].reverse().find(a=>a.origin===location.origin&&a.pathname!==path&&a.pathname!=='/');location.assign(crumb?crumb.href:path.startsWith('/otkrytka/novyy-god-')?'/novogodnie-otkrytki.html':path.startsWith('/priglasheniya-')?'/priglasheniya.html':'/');};})();
