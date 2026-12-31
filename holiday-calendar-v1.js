/* Monthly greeting calendar. Existing article elements are reused, never regenerated.
   This is a curated calendar of celebrations, not a production/working-day calendar.
   Fixed state holidays: Article 112 Labour Code; fixed Orthodox feasts: Patriarchate calendar.
   No external requests, storage or analytics. */
(()=>{try{
const root=document.getElementById('holiday-calendar'),originals=document.getElementById('holiday-originals'),source=originals?.querySelector('.grid'),listing=document.getElementById('holiday-month-list'),monthSelect=document.getElementById('holiday-month'),onlyReady=document.getElementById('holiday-only-ready');
if(!root||!source||!listing||!monthSelect||!onlyReady)return;
const months=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],short=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'],gen=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const parts=Object.fromEntries(new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));
const today={y:parts.year,m:parts.month,d:parts.day};let month=today.m,year=today.y;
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
function row(event){
 const count=event.cards.length,ready=count>0||!!event.link,active=year===today.y&&month===today.m&&event.d===today.d;
 const container=el(count?'details':'div','holiday-event');container.dataset.day=event.d;container.dataset.ready=String(ready);if(active)container.dataset.today='true';
 const line=count?el('summary','holiday-row'):event.link?el('a','holiday-row'):el('div','holiday-row');if(event.link&&!count)line.href=event.link;
 const date=el('span','holiday-date');date.append(el('b',null,event.d),el('small',null,short[month-1]));
 const name=el('span','holiday-name');name.append(el('strong',null,event.name));const status=count?count+' '+(count===1?'открытка':count<=4?'открытки':'открыток'):event.link?'Смотреть открытки':'Готовых открыток пока нет';
 name.append(el('small',active?'holiday-now':null,(active?'Сегодня · ':'')+status));line.append(date,name);
 if(count){const img=event.cards[0].querySelector('img');if(img){const thumb=el('img','holiday-thumb');thumb.src=img.currentSrc||img.src;thumb.alt='';thumb.loading='lazy';line.append(thumb)}line.append(el('span','holiday-arrow','›'));container.append(line);const grid=el('div','grid holiday-cards');grid.append(...event.cards);container.append(grid)}
 else if(event.link){line.append(el('span','holiday-arrow','›'));container.append(line)}
 else{const link=el('a','holiday-create','Создать');link.href='/constructor.html';link.setAttribute('aria-label','Создать открытку: '+event.name);line.append(link);container.append(line)}
 return container;
}
function fillSelect(){const dates=Array.from({length:15},(_,i)=>new Date(Date.UTC(today.y,today.m-1+i-2,1)));const chosen=Date.UTC(year,month-1,1);if(!dates.some(t=>t.getTime()===chosen))dates.push(new Date(chosen));dates.sort((a,b)=>a-b);monthSelect.replaceChildren(...dates.map(t=>{const y=t.getUTCFullYear(),m=t.getUTCMonth()+1,o=el('option',null,months[m-1]+' '+y);o.value=y+'-'+m;return o}));monthSelect.value=year+'-'+month}
function render(){
 // Return previously presented nodes to the intact archive before moving them into new groups.
 allCards.forEach(card=>source.append(card));listing.replaceChildren();fillSelect();
 const current=year===today.y&&month===today.m,items=events(year,month).filter(e=>!onlyReady.checked||e.cards.length||e.link),future=current?items.filter(e=>e.d>=today.d):items,past=current?items.filter(e=>e.d<today.d):[];
 if(current&&future.length)listing.append(el('h2','holiday-section-label','Сегодня и ближайшие'));
 if(future.length)future.forEach(e=>listing.append(row(e)));
 if(current&&past.length){const older=el('details','holiday-past');const summary=el('summary');summary.append(el('span',null,'Прошедшие даты · '+past.length),el('span','holiday-arrow','›'));older.append(summary);past.forEach(e=>older.append(row(e)));listing.append(older)}
 if(!future.length&&!past.length){const empty=el('div','holiday-empty',onlyReady.checked?'В этом месяце пока нет готовых подборок. Снимите фильтр, чтобы посмотреть даты.':'В этом месяце пока нет дат в календаре.');listing.append(empty)}
 if(unknown.length){const extra=el('details','holiday-past');const summary=el('summary');summary.append(el('span',null,'Другие праздничные открытки'),el('span','holiday-arrow','›'));extra.append(summary);const grid=el('div','grid holiday-cards');grid.append(...unknown);extra.append(grid);listing.append(extra)}
}
function change(delta){const t=new Date(Date.UTC(year,month-1+delta,1));month=t.getUTCMonth()+1;year=t.getUTCFullYear();render()}
document.getElementById('holiday-prev').addEventListener('click',()=>change(-1));document.getElementById('holiday-next').addEventListener('click',()=>change(1));monthSelect.addEventListener('change',()=>{[year,month]=monthSelect.value.split('-').map(Number);render()});document.getElementById('holiday-today').addEventListener('click',()=>{month=today.m;year=today.y;render()});onlyReady.addEventListener('change',render);
render();root.hidden=false;originals.hidden=true;
}catch(e){console.warn('Holiday calendar fallback',e);const old=document.getElementById('holiday-originals'),cal=document.getElementById('holiday-calendar');const grid=old?.querySelector('.grid');if(grid&&cal){cal.querySelectorAll('article').forEach(card=>grid.append(card));old.hidden=false;cal.hidden=true}}})();
