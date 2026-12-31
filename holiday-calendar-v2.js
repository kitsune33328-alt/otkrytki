/* Monthly greeting calendar. Existing article elements are reused, never regenerated.
   This is a curated calendar of celebrations, not a production/working-day calendar.
   Fixed state holidays: Article 112 Labour Code; fixed Orthodox feasts: Patriarchate calendar.
   No external requests, storage or analytics. */
(()=>{try{
const root=document.getElementById('holiday-calendar'),originals=document.getElementById('holiday-originals'),source=originals?.querySelector('.grid'),listing=document.getElementById('holiday-month-list'),monthSelect=document.getElementById('holiday-month'),onlyReady=document.getElementById('holiday-only-ready');
if(!root||!source||!listing||!monthSelect||!onlyReady)return;
const months=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],short=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'],gen=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const parts=Object.fromEntries(new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));
const today={y:parts.year,m:parts.month,d:parts.day};let month=today.m,year=today.y,selected=null;
const fixed=[
 [1,1,'Новый год','/novogodnie-otkrytki.html#new-year'],[1,6,'Рождественский сочельник'],[1,7,'Рождество Христово'],[1,13,'День российской печати'],[1,14,'Старый Новый год'],[1,18,'Крещенский сочельник'],[1,19,'Крещение Господне'],[1,25,'Татьянин день · День студента'],
 [2,14,'День святого Валентина'],[2,15,'Сретение Господне'],[2,23,'День защитника Отечества'],
 [3,8,'Международный женский день'],[3,27,'Всемирный день театра'],
 [4,1,'День смеха'],[4,7,'Благовещение Пресвятой Богородицы'],[4,12,'День космонавтики'],
 [5,1,'Праздник Весны и Труда'],[5,9,'День Победы'],[5,24,'День славянской письменности и культуры'],
 [6,1,'Международный день защиты детей'],[6,6,'День русского языка'],[6,12,'День России'],
 [7,8,'День семьи, любви и верности'],
 [8,2,'День Воздушно-десантных войск'],[8,19,'Преображение Господне · Яблочный Спас'],[8,22,'День Государственного флага России'],
 [9,1,'День знаний'],[9,21,'Рождество Пресвятой Богородицы'],[9,27,'Воздвижение Креста Господня'],
 [10,1,'Международный день пожилых людей'],[10,5,'День учителя'],[10,14,'Покров Пресвятой Богородицы'],
 [11,4,'День народного единства'],
 [12,4,'Введение во храм Пресвятой Богородицы'],[12,9,'День Героев Отечества'],[12,12,'День Конституции России'],[12,18,'День работников ЗАГС'],[12,19,'День святителя Николая'],[12,20,'День работника органов безопасности'],[12,22,'День энергетика'],[12,24,'День воинской славы России'],[12,25,'Рождество по григорианскому календарю'],[12,27,'День спасателя'],[12,31,'С наступающим Новым годом','/s-nastupayushchim-novym-godom.html']
];
const allCards=[...source.querySelectorAll(':scope > article')],byDate=new Map(),unknown=[];
function dateOf(card){
const title=card.querySelector('h3')?.textContent||'',alt=card.querySelector('img')?.alt||'',detail=card.dataset.detail||'',hay=title+' '+alt+' '+detail;
const m=hay.toLowerCase().match(new RegExp('(\\d{1,2})\\s+('+gen.join('|')+')'));
if(m){const n=gen.indexOf(m[2])+1,d=Number(m[1]);if(d>=1&&d<=31)return [n,d]}
const x=hay.toLowerCase();if(/энергетик|energetik/.test(x))return [12,22];if(/святителя николая|svyatitelya-nikolaya/.test(x))return [12,19];if(/конституци|konstituci/.test(x))return [12,12];if(/героев отечества|geroev-otechestva/.test(x))return [12,9];if(/крещени|kreshchen/.test(x))return [1,19];if(/рождеств|rozhdestv/.test(x))return [1,7];return null;
}
for(const card of allCards){const date=dateOf(card);if(date){const key=date.join('-');if(!byDate.has(key))byDate.set(key,[]);byDate.get(key).push(card)}else unknown.push(card)}
const el=(tag,cls,content)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(content!==undefined)x.textContent=content;return x};
function nthSunday(y,m,n){const start=new Date(Date.UTC(y,m-1,1)).getUTCDay();return 1+((7-start)%7)+(n-1)*7}
function lastSunday(y,m){const last=new Date(Date.UTC(y,m,0));return last.getUTCDate()-last.getUTCDay()}
function orthodoxEaster(y){ // Julian computus, converted to Gregorian for the 1900–2099 UI range.
 const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,n=d+e+114;
 return new Date(Date.UTC(y,Math.floor(n/31)-1,n%31+1+13));
}
function events(y,m){
 const result=fixed.filter(q=>q[0]===m).map(q=>({m:q[0],d:q[1],name:q[2],link:q[3]}));
 const additional=[];if(m===10)additional.push([m,nthSunday(y,m,3),'День отца']);if(m===11)additional.push([m,lastSunday(y,m),'День матери']);
 if(y>=1900&&y<=2099){const easter=orthodoxEaster(y);for(const [delta,name] of [[-49,'Прощёное воскресенье'],[-7,'Вербное воскресенье'],[0,'Светлая Пасха'],[39,'Вознесение Господне'],[49,'День Святой Троицы']]){const t=new Date(easter.getTime()+delta*86400000);if(t.getUTCMonth()+1===m)additional.push([m,t.getUTCDate(),name])}}
 additional.forEach(q=>result.push({m:q[0],d:q[1],name:q[2]}));
 for(const [key,cards] of byDate){const [cm,cd]=key.split('-').map(Number);if(cm===m&&!result.some(x=>x.d===cd)){const name=(cards[0].querySelector('h3')?.textContent||'Праздничные открытки').replace(/^\s*\d{1,2}\s+\S+\s*[·—–:,-]?\s*/,'');result.push({m:cm,d:cd,name})}}
 result.sort((a,b)=>a.d-b.d||a.name.localeCompare(b.name,'ru'));
 const claimed=new Set();for(const event of result){const key=event.m+'-'+event.d;event.cards=claimed.has(key)?[]:(byDate.get(key)||[]);claimed.add(key)}
 return result;
}
const gallery=document.getElementById('holiday-card-grid'),status=document.getElementById('holiday-gallery-status'),galleryTitle=document.getElementById('holiday-gallery-title'),galleryCount=document.getElementById('holiday-gallery-count'),slider=document.getElementById('holiday-selected'),currentButton=document.getElementById('holiday-current-event'),nextButton=document.getElementById('holiday-next-event'),prevButton=document.getElementById('holiday-prev-event'),picker=document.getElementById('holiday-date-picker');
if(!gallery||!slider||!picker)return;
const dt=(y,m,d)=>Date.UTC(y,m-1,d),now=dt(today.y,today.m,today.d);
const allUpcoming=()=>Array.from({length:12},(_,i)=>{const t=new Date(Date.UTC(today.y,today.m-1+i,1));return events(t.getUTCFullYear(),t.getUTCMonth()+1).map(e=>({...e,y:t.getUTCFullYear()}))}).flat().filter(e=>dt(e.y,e.m,e.d)>=now);
const key=e=>e.y+'-'+e.m+'-'+e.d+'-'+e.name;
const verifiedReady=new Set();
const ready=e=>e.cards.length>0||!!e.link||verifiedReady.has(e.m+'-'+e.d);
const applicable=()=>allUpcoming().filter(e=>!onlyReady.checked||ready(e));
const currentMonth=()=>applicable().filter(e=>e.y===year&&e.m===month);
let datasetCache=new Map(),renderVersion=0;
async function getPage(url){
 const clean=url.split('#')[0];if(!datasetCache.has(clean))datasetCache.set(clean,fetch(clean,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.text()}).then(t=>new DOMParser().parseFromString(t,'text/html')).catch(e=>{datasetCache.delete(clean);throw e}));
 return datasetCache.get(clean);
}
function canonical(value){try{const u=new URL(value,location.origin);if(u.protocol!=='https:'&&u.protocol!=='http:')return '';return u.href}catch(e){return ''}}
function makeCard(card){
 const image=card.querySelector('img'),dl=card.querySelector('a[download]');if(!image||!dl)return null;
 const src=canonical(image.getAttribute('src')),download=canonical(dl.getAttribute('href'));if(!src||!download)return null;
 const article=el('article','card');const original=card.querySelector('a:has(>img)');const detail=canonical(card.dataset.detail||original?.getAttribute('href')||src);
 if(detail&&new URL(detail).origin===location.origin&&new URL(detail).pathname.includes('/otkrytka/'))article.dataset.detail=new URL(detail).pathname;
 const open=el('a','media-open');open.href=detail||src;const im=el('img');im.src=src;im.alt=image.getAttribute('alt')||card.querySelector('h3')?.textContent||'Открытка';im.loading='lazy';im.decoding='async';
 for(const attr of ['width','height','srcset','sizes'])if(image.hasAttribute(attr))im.setAttribute(attr,image.getAttribute(attr));
 open.append(im);const content=el('div');content.append(el('h3',null,card.querySelector('h3')?.textContent||im.alt));const a=el('a','download','↓ Скачать открытку');a.href=download;a.download=dl.getAttribute('download')||'otkrytka';a.setAttribute('aria-label','Скачать открытку');content.append(a);article.append(open,content);return {article,id:article.dataset.detail||src,src};
}
async function cardsFor(e){
 let cards=[...e.cards];
 if(e.m===12&&e.d===31){const doc=await getPage('/s-nastupayushchim-novym-godom.html');cards=cards.concat([...doc.querySelectorAll('main .grid>article')])}
 else if(e.m===1&&e.d===1){const doc=await getPage('/novogodnie-otkrytki.html');const first=[...doc.querySelectorAll('#jan1 article')],rest=[...doc.querySelectorAll('#new-year article,#goat article,#holiday-humor article')];cards=first.concat(cards,rest).filter(card=>! /наступающ/i.test([card.querySelector('h3')?.textContent,card.querySelector('img')?.alt,card.dataset.search,card.dataset.detail].filter(Boolean).join(' ')))}
 else if((e.m===1&&[6,7,18,19].includes(e.d))||/Рождество|Крещение|Благовещение|Сретение|Преображение|Покров|Пасха|Троица|Вербное|Вознесение/.test(e.name)){
 // Cross-category content is included only if its date/title matches, never unrelated religious cards.
 try{const doc=await getPage('/pravoslavnye-otkrytki.html');for(const card of doc.querySelectorAll('main .grid>article')){const exact=dateOf(card);if(exact&&exact[0]===e.m&&exact[1]===e.d)cards.push(card)}}catch(err){}
 }
 const seen=new Set(),seenSrc=new Set(),out=[];for(const old of cards){const c=makeCard(old);if(!c||seen.has(c.id)||seenSrc.has(c.src))continue;seen.add(c.id);seenSrc.add(c.src);out.push(c.article)}
 return out;
}
function setMonthOptions(){monthSelect.replaceChildren(...Array.from({length:12},(_,i)=>{const d=new Date(Date.UTC(today.y,today.m-1+i,1)),o=el('option',null,months[d.getUTCMonth()]);o.value=d.getUTCFullYear()+'-'+(d.getUTCMonth()+1);return o}));monthSelect.value=year+'-'+month}
function setMonth(y,m){year=y;month=m;const list=currentMonth();selected=list[0]||null;render()}
function choice(e){const b=el('button','holiday-date-choice');b.type='button';b.dataset.day=e.d;b.setAttribute('aria-current',String(selected&&key(e)===key(selected)));b.append(el('span','holiday-date-small',e.d+' '+short[e.m-1]),el('span','holiday-choice-name',e.name));if(ready(e))b.append(el('span','holiday-arrow','›'));b.addEventListener('click',()=>{selected=e;picker.open=false;render()});return b}
function updateGallery(){
 const token=++renderVersion;gallery.replaceChildren();galleryCount.textContent='';status.replaceChildren();
 if(!selected){galleryTitle.textContent='Нет подходящих дат';status.textContent=onlyReady.checked?'В этом месяце пока нет готовых подборок. Выберите другой месяц или снимите фильтр.':'Выберите другой месяц.';return}
 galleryTitle.textContent=selected.name;status.textContent='Загружаем открытки…';const e=selected;
 cardsFor(e).then(cards=>{if(token!==renderVersion)return;gallery.replaceChildren();status.replaceChildren();if(!cards.length){status.textContent='Готовых открыток к этой дате пока нет.';const link=el('a','holiday-empty-create','Создать свою открытку ›');link.href='/constructor.html';status.append(document.createElement('br'),link);return}
 verifiedReady.add(e.m+'-'+e.d);document.getElementById('holiday-selected-status').textContent=(dt(e.y,e.m,e.d)===now?'Сегодня · ':'')+'Смотреть открытки';galleryCount.textContent=String(cards.length)+' шт.';cards.slice(0,2).forEach(a=>a.querySelector('img').loading='eager');gallery.append(...cards)
 }).catch(err=>{if(token!==renderVersion)return;status.textContent='Не удалось загрузить подборку.';if(e.link){const a=el('a','holiday-empty-create',' Открыть открытки ›');a.href=e.link;status.append(a)}})
}
function render(){
 setMonthOptions();const list=currentMonth();if(selected&&!list.some(e=>key(e)===key(selected)))selected=list[0]||null;
 const seq=applicable(),index=selected?seq.findIndex(e=>key(e)===key(selected)):-1;
 document.getElementById('holiday-prev').disabled=year===today.y&&month===today.m;const last=new Date(Date.UTC(today.y,today.m+10,1));document.getElementById('holiday-next').disabled=year===last.getUTCFullYear()&&month===last.getUTCMonth()+1;
 slider.hidden=!selected;document.querySelector('.holiday-selected-label').hidden=!selected;document.getElementById('holiday-next-hint').hidden=!selected;
 if(selected){document.getElementById('holiday-selected-day').textContent=selected.d;document.getElementById('holiday-selected-month').textContent=short[selected.m-1];document.getElementById('holiday-selected-name').textContent=selected.name;
 document.getElementById('holiday-selected-status').textContent=(dt(selected.y,selected.m,selected.d)===now?'Сегодня · ':'')+(ready(selected)?'Смотреть открытки':'Создать открытку');
 prevButton.hidden=index<=0;prevButton.disabled=index<=0;nextButton.disabled=index<0||index>=seq.length-1;
 const following=seq[index+1];document.getElementById('holiday-next-hint').textContent=following?'Далее: '+following.d+' '+short[following.m-1]+' · '+following.name:'Последняя ближайшая дата';
 }
 listing.replaceChildren(...list.map(choice));document.getElementById('holiday-date-count').textContent=list.length?'· '+list.length:'';picker.hidden=list.length<=1;
 updateGallery()
}
function nextEvent(delta){const seq=applicable();const idx=selected?seq.findIndex(e=>key(e)===key(selected)):-1,e=seq[idx+delta];if(!e)return;selected=e;year=e.y;month=e.m;picker.open=false;render()}
function changeMonth(delta){const t=new Date(Date.UTC(year,month-1+delta,1)),first=Date.UTC(today.y,today.m-1,1),last=Date.UTC(today.y,today.m+10,1);if(t.getTime()<first||t.getTime()>last)return;setMonth(t.getUTCFullYear(),t.getUTCMonth()+1)}
document.getElementById('holiday-prev').addEventListener('click',()=>changeMonth(-1));document.getElementById('holiday-next').addEventListener('click',()=>changeMonth(1));
monthSelect.addEventListener('change',()=>{const [y,m]=monthSelect.value.split('-').map(Number);setMonth(y,m)});
document.getElementById('holiday-today').addEventListener('click',()=>setMonth(today.y,today.m));
onlyReady.addEventListener('change',()=>{const cur=currentMonth();selected=cur.find(e=>selected&&key(e)===key(selected))||cur[0]||null;render()});
prevButton.addEventListener('click',()=>nextEvent(-1));nextButton.addEventListener('click',()=>nextEvent(1));
let pointer=null,swipedUntil=0;
slider.addEventListener('touchstart',e=>{if(e.touches.length===1&&!(e.target.closest('#holiday-prev-event,#holiday-next-event')))pointer={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});
slider.addEventListener('touchend',e=>{if(!pointer)return;const t=e.changedTouches[0],dx=t.clientX-pointer.x,dy=t.clientY-pointer.y;pointer=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){swipedUntil=Date.now()+500;nextEvent(dx<0?1:-1)}},{passive:true});
slider.addEventListener('touchcancel',()=>pointer=null,{passive:true});
currentButton.addEventListener('click',()=>{if(Date.now()<swipedUntil)return;document.getElementById('holiday-current-gallery').scrollIntoView({behavior:'smooth',block:'start'})});
const deepLink=location.hash.match(/^#date-(\d{2})-(\d{2})$/);
if(deepLink){const wanted=allUpcoming().find(e=>e.m===Number(deepLink[1])&&e.d===Number(deepLink[2]));if(wanted){year=wanted.y;month=wanted.m;selected=wanted}}
selected=selected||currentMonth()[0]||null;root.hidden=false;originals.hidden=true;render();
}catch(e){console.warn('Holiday calendar fallback',e);const old=document.getElementById('holiday-originals'),cal=document.getElementById('holiday-calendar');if(old&&cal){old.hidden=false;cal.hidden=true}}})();
