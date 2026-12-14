'use strict';
(()=>{
const $=id=>document.getElementById(id), front=$('front'),back=$('back');
if(!front||!back)return;
const data=JSON.parse($('invitation-data').textContent), templates=data.templates;
const originals=templates.slice(),category=(location.pathname.split('/').pop()||'').replace(/^priglasheniya-?/,'').replace(/\.html$/,''),bases={"novyy-god":{"id":"novyy-god-1","name":"Жемчужное Рождество","bg":"constructor-backgrounds/new-year-pearl.webp","ink":"#5b463d","paper":"#f4eee3","accent":"#a3855d","body":"#5b463d","safe":[450,535,470],"frame":"arch","kicker":"НОВЫЙ ГОД","title":"Новогодний вечер","subtitle":"В кругу самых близких","coverExtra":"2027","greeting":"Дорогие друзья!","message":"Приглашаем вас встретить Новый год в атмосфере тепла, радости и праздничного волшебства.","date":"2026-12-31","time":"20:00","place":"У нас дома","footer":"Будем рады видеть вас!"},"korporativ":{"id":"korporativ-1","name":"Изумруд и золото","bg":"constructor-backgrounds/new-year-turquoise.webp","ink":"#203f35","paper":"#18372e","accent":"#cbb578","body":"#f6edd5","safe":[450,540,500],"frame":"classic","kicker":"КОРПОРАТИВ","title":"Новогодний корпоратив","subtitle":"Вечер в кругу коллег","coverExtra":"2027","greeting":"Дорогие коллеги!","message":"Приглашаем вас проводить уходящий год и вместе отпраздновать наши общие успехи.","date":"2026-12-25","time":"19:00","place":"Место проведения: ресторан …","footer":"Дресс-код: праздничный"},"den-rozhdeniya":{"id":"den-rozhdeniya-1","name":"Шары и подарки","bg":"constructor-backgrounds/8.webp","ink":"#644333","paper":"#f6eee7","accent":"#b59b80","body":"#654436","safe":[450,490,490],"frame":"arch","kicker":"ДЕНЬ РОЖДЕНИЯ","title":"День рождения","subtitle":"Приглашаю на праздник","coverExtra":"","greeting":"Дорогие друзья!","message":"Приглашаю вас разделить со мной радость этого особенного дня. Будет весело и душевно!","date":"","time":"17:00","place":"Место проведения: …","footer":"Буду ждать вас!"},"svadba":{"id":"svadba-1","name":"Шёлк и жемчуг","bg":"constructor-backgrounds/4.webp","ink":"#674e3c","paper":"#faf3e9","accent":"#b6a082","body":"#674e3c","safe":[450,625,640],"frame":"arch","kicker":"СВАДЬБА","title":"Наша свадьба","subtitle":"Имена жениха и невесты","coverExtra":"","greeting":"Дорогие наши!","message":"Приглашаем вас стать частью самого важного дня нашей жизни и разделить с нами наше счастье.","date":"","time":"15:00","place":"Место церемонии: …","footer":"С любовью, молодожёны"},"yubiley":{"id":"yubiley-1","name":"Бордовые розы","bg":"constructor-backgrounds/20.webp","ink":"#fbe0c8","paper":"#44232d","accent":"#dab59a","body":"#fce9dc","safe":[450,550,480],"frame":"arch","kicker":"ЮБИЛЕЙ","title":"Юбилей","subtitle":"Приглашение на торжество","coverExtra":"","greeting":"Дорогие друзья!","message":"Приглашаю вас на праздничный вечер в честь моего юбилея. Буду радостно ждать нашей встречи!","date":"","time":"18:00","place":"Место проведения: …","footer":"До встречи!"},"detskiy-prazdnik":{"id":"detskiy-prazdnik-1","name":"Мишки и воздушные шары","bg":"constructor-backgrounds/17.webp","ink":"#5e5048","paper":"#fdf5e8","accent":"#bea288","body":"#655344","safe":[450,535,640],"frame":"arch","kicker":"ДЕТСКИЙ ПРАЗДНИК","title":"Детский праздник","subtitle":"Приглашаем повеселиться!","coverExtra":"","greeting":"Дорогие ребята!","message":"Приглашаем вас на весёлый праздник с играми, сюрпризами и хорошим настроением!","date":"","time":"15:00","place":"Место проведения: …","footer":"До скорой встречи!"},"vypusknoy":{"id":"vypusknoy-1","name":"Ар-деко","bg":"constructor-backgrounds/7.webp","ink":"#f5dfaa","paper":"#242628","accent":"#cdb17b","body":"#f6e6ca","safe":[450,540,450],"frame":"corner","kicker":"ВЫПУСКНОЙ","title":"Выпускной","subtitle":"Время новых горизонтов","coverExtra":"","greeting":"Дорогие гости!","message":"Приглашаем вас на торжественный вечер, чтобы вместе отпраздновать завершение важного этапа.","date":"","time":"18:00","place":"Место проведения: …","footer":"Будем рады вам!"},"krestiny":{"id":"krestiny-1","name":"Мишки и воздушные шары","bg":"constructor-backgrounds/17.webp","ink":"#5e5048","paper":"#fdf5e8","accent":"#bea288","body":"#655344","safe":[450,535,640],"frame":"arch","kicker":"КРЕСТИНЫ","title":"Крестины","subtitle":"Приглашение для близких","coverExtra":"","greeting":"Дорогие родные!","message":"Приглашаем вас разделить с нашей семьёй радость особенного дня — крещения нашего малыша.","date":"","time":"11:00","place":"Храм: …","footer":"С любовью, наша семья"}},singleCatalog=[["marble","Мрамор и золото",[550,245,420,650],["svadba","yubiley","korporativ","vypusknoy"]],["flowers","Персиковые цветы",[450,325,350,510],["den-rozhdeniya","svadba","yubiley"]],["teddy","Плюшевый мишка",[465,555,490,340],["detskiy-prazdnik","den-rozhdeniya","krestiny"]],["nursery","Нежное детство",[450,240,410,710],["detskiy-prazdnik","krestiny"]],["wedding","Розы и шёлк",[405,300,420,510],["svadba","yubiley"]],["confetti","Золотой серпантин",[365,190,490,650],["novyy-god","korporativ","yubiley","den-rozhdeniya","vypusknoy"]],["fir-gold","Ель и золото",[450,225,460,740],["novyy-god","korporativ"]],["envelope","Бордовый конверт",[450,300,410,270],["svadba","yubiley","den-rozhdeniya"]],["velvet","Бархат и сургуч",[450,500,410,360],["korporativ","yubiley","vypusknoy"]],["snow-gold","Снежное золото",[460,305,445,565],["novyy-god","korporativ"]],["glitter","Золотое сияние",[450,350,405,430],["novyy-god","korporativ","svadba","yubiley","vypusknoy"]]];
const singleTemplates=singleCatalog.filter(t=>!category||t[3].includes(category)).map(([id,name,area,cats])=>({...bases[category||cats[0]],id:'single-'+id,name,bg:'constructor-backgrounds/invite-'+id+'.webp',single:true,area,ink:'#4e392c',body:'#4e392c',subtitle:'',coverExtra:'',message:area[3]<300?'Приглашаем на праздник!':bases[category||cats[0]].message,footer:area[3]<300?'До встречи!':'Будем рады видеть вас!'}));templates.push(...singleTemplates);
const dualIds=new Set(['marble','flowers','nursery','wedding','confetti','fir-gold','snow-gold','glitter']);
const pairVariants=singleTemplates.filter(t=>dualIds.has(t.id.slice(7))).map(t=>({...t,id:'pair-'+t.id.slice(7),single:false,paper:'#f8f1e6',body:'#4e392c',accent:'#b49a76',frame:'arch'}));
templates.push(...pairVariants);
let single=false,lastPair=originals[0].id,lastSingle=singleTemplates[0]?.id,edited=false,visibleCount=6;
const controls=['title','subtitle','coverExtra','greeting','message','date','time','place','footer','font','frontColor','backColor'];
const buttons=[...document.querySelectorAll('[data-export]')];let design,photo=null,logo=null,serial=0,ready=false,assetName='',shareFile=null,renderVersion=0;const shareButton=document.querySelector('[data-export="share"]');
const images=new Map();
const setStatus=s=>$('status').textContent=s;
const goal=name=>{if(typeof window.ym==='function')window.ym(114958834,'reachGoal',name)};
function setReady(v){ready=v;buttons.forEach(b=>b.disabled=!v||(b===shareButton&&!shareFile))}
function load(src){if(!images.has(src))images.set(src,new Promise((resolve,reject)=>{const im=new Image;im.onload=()=>resolve(im);im.onerror=()=>{images.delete(src);reject(new Error('Фон не загрузился'))};im.src=src}));return images.get(src)}
// Only wrap at spaces or explicit line breaks; never split a word into letters.
function wrap(g,text,width){
 const output=[];
 for(const paragraph of String(text).split('\n')){
  let line='';
  for(const word of paragraph.trim().split(/\s+/).filter(Boolean)){
   const next=line?line+' '+word:word;
   if(line&&g.measureText(next).width>width){output.push(line);line=word}
   else line=next;
  }
  output.push(line);
 }
 return output;
}
const editBoxes=new Map([[front,[]],[back,[]]]);
function editableText(g,id,text,x,y,width,height,size,style,color,minSize=15){
 const metrics=drawText(g,text,x,y,width,height,size,style,color,minSize);
 {const m=g.getTransform(),cx=m.a*x+m.c*y+m.e,cy=m.b*x+m.d*y+m.f;editBoxes.get(g.canvas).push({id,x:cx,y:cy,w:width,h:height,width,color,angle:Math.atan2(m.b,m.a),...(metrics||{size,step:size*1.15,lines:1,font:style.replace('SIZE',size)})})}
}
function drawText(g,text,x,y,width,height,size,style,color,minSize=15){
 if(!text.trim())return;
 let lines=[], fits=false;
 size=Math.max(1,Math.floor(size));
 // Shrink before wrapping a long word; preserve the complete word even at the minimum.
 const floor=Math.max(1,Math.min(size,minSize));
 for(;;){
  g.font=style.replace('SIZE',size);lines=wrap(g,text,width);
  fits=lines.length*size*1.15<=height&&lines.every(line=>g.measureText(line).width<=width);
  if(fits||size<=floor)break;
  size--;
 }
 // Exceptionally long user-supplied text may require a smaller font to fit its area.
 while(!fits&&size>1&&lines.length*size*1.15>height){
  size--;g.font=style.replace('SIZE',size);lines=wrap(g,text,width);
  fits=lines.length*size*1.15<=height&&lines.every(line=>g.measureText(line).width<=width);
 }
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
 const step=size*1.15;
 // maxWidth safely compresses any remaining very long unbroken token without cutting it.
 lines.forEach((s,i)=>g.fillText(s,x,y+(i-(lines.length-1)/2)*step,width));
 return {size,step,lines:lines.length,font:g.font};
}
function cap(g,s,x,y,col,size=24,width=760){drawText(g,s,x,y,width,52,size,'SIZEpx InviteSans, sans-serif',col)}
function rule(g,x,y,c,span=90){g.strokeStyle=c;g.fillStyle=c;g.lineWidth=1.5;g.beginPath();g.moveTo(x-span,y);g.lineTo(x-15,y);g.moveTo(x+15,y);g.lineTo(x+span,y);g.stroke();g.beginPath();g.moveTo(x,y-9);g.lineTo(x+6,y);g.lineTo(x,y+9);g.lineTo(x-6,y);g.closePath();g.fill()}
function strokeFrame(g,d){g.strokeStyle=d.accent;g.lineWidth=2;const m=52;if(d.frame==='corner'){for(const [x,y,sx,sy] of [[m,m,1,1],[900-m,m,-1,1],[m,1200-m,1,-1],[900-m,1200-m,-1,-1]]){g.beginPath();g.moveTo(x+sx*112,y);g.lineTo(x,y);g.lineTo(x,y+sy*112);g.stroke()}}else if(d.frame==='minimal'){for(let y of [m,1200-m]){g.beginPath();g.moveTo(m,y);g.lineTo(900-m,y);g.stroke()}}else if(d.frame==='arch'&&g.roundRect){for(const k of [0,10]){g.beginPath();g.roundRect(m+k,m+k,900-2*(m+k),1200-2*(m+k),145-k);g.stroke()}}else{g.strokeRect(m,m,900-2*m,1200-2*m);g.lineWidth=1;g.strokeRect(m+10,m+10,900-2*m-20,1200-2*m-20)}}
function cover(g,im){const scale=Math.max(900/im.naturalWidth,1200/im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;g.drawImage(im,(900-w)/2,(1200-h)/2,w,h)}
function formatDate(s){if(!s)return '';const date=new Date(s+'T12:00:00');return Number.isNaN(+date)?s:new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'}).format(date).replace(/\s*г\.$/,'')}
function watermark(g,ink){g.save();g.globalAlpha=.85;cap(g,'♡ otkrytki-365.ru ♡',450,1160,ink,17,400);g.restore()}
function drawSingle(g,d,ser,italic,sans,ink){
 const [x,top,w,height]=d.area, width=w*.97;g.save();if(d.id==="single-teddy"){g.translate(x,top+height/2);g.rotate(-3*Math.PI/180);g.translate(-x,-top-height/2);}g.beginPath();g.rect(x-w/2,top,w,height);g.clip();
 const items=[['title',$('title').value,2.0,68,ser],['subtitle',$('subtitle').value,1,31,italic],['coverExtra',$('coverExtra').value,1,39,ser],['greeting',$('greeting').value,1.15,42,italic],['message',$('message').value,2.6,32,sans],['date',formatDate($('date').value),.8,38,ser],['time',$('time').value,.55,32,ser],['place',$('place').value,1.6,31,sans],['footer',$('footer').value,1.15,28,italic]];
 const markHeight=Math.max(13,height*.045), logoHeight=logo?Math.min(55,height*.12):0, available=height-markHeight-logoHeight, unit=available/Math.max(1,items.reduce((n,t)=>n+t[2],0));let y=top;
 for(const [id,value,weight,size,style] of items){const row=unit*weight;editableText(g,id,value,x,y+row/2,width,row*.93,Math.min(size,Math.max(10,Math.floor(row*.69))),style,ink,6);y+=row;}
 if(logo){const r=Math.min(w*.3/logo.naturalWidth,logoHeight/logo.naturalHeight);g.drawImage(logo,x-logo.naturalWidth*r/2,y,logo.naturalWidth*r,logo.naturalHeight*r);y+=logoHeight;}
 drawText(g,'♡ otkrytki-365.ru ♡',x,top+height-markHeight*.48,width,markHeight,Math.min(15,markHeight*.7),sans,ink);g.restore();
}
function drawNewCover(g,d,ser,italic,ink){
 const [x,top,w,height]=d.area;g.save();g.beginPath();g.rect(x-w/2,top,w,height);g.clip();
 const mid=top+height*.50, scale=Math.min(1,height/580);
 cap(g,'ПРИГЛАШЕНИЕ',x,top+height*.20,ink,Math.max(15,22*scale),w*.90);rule(g,x,top+height*.27,ink,Math.min(52,w*.15));
 editableText(g,'title',$('title').value,x,mid,w*.92,height*.32,Math.min(78,w*.15),ser,ink,12);
 editableText(g,'subtitle',$('subtitle').value,x,top+height*.73,w*.92,height*.16,Math.min(35,w*.075),italic,ink,10);
 editableText(g,'coverExtra',$('coverExtra').value,x,top+height*.89,w*.92,height*.12,Math.min(46,w*.1),ser,ink,10);
 g.restore();
}
function draw(){
 if(!photo||!design)return;editBoxes.set(front,[]);editBoxes.set(back,[]);const d=design,g=front.getContext('2d'),h=back.getContext('2d'),f=$('font').value==='modern'?'InviteSans, sans-serif':$('font').value==='script'?'"Great Vibes", InviteSerif, Georgia':'InviteSerif, Georgia',ser='SIZEpx '+f,italic='italic SIZEpx InviteSerif, Georgia',sans='SIZEpx InviteSans, sans-serif',frontInk=$('frontColor').value,backInk=$('backColor').value;
 g.clearRect(0,0,900,1200);cover(g,photo);if(single){drawSingle(g,d,ser,italic,sans,frontInk);h.clearRect(0,0,900,1200);ImageTextEditor.refresh(front,editBoxes.get(front));prepareShare();return}if(d.area){drawNewCover(g,d,ser,italic,frontInk)}else{const [x,y,w]=d.safe;
 cap(g,'ПРИГЛАШЕНИЕ',x,y-155,frontInk,22,w);rule(g,x,y-115,frontInk,56);
 editableText(g,'title',$('title').value,x,y,w,180,81,ser,frontInk);
 editableText(g,'subtitle',$('subtitle').value,x,y+132,w,76,35,italic,frontInk);
 editableText(g,'coverExtra',$('coverExtra').value,x,y+205,w,65,53,ser,frontInk);}
 h.fillStyle=d.paper;h.fillRect(0,0,900,1200);strokeFrame(h,d);
 cap(h,d.kicker,450,151,d.accent,24,710);rule(h,450,205,d.accent);
 editableText(h,'greeting',$('greeting').value,450,301,700,125,58,italic,backInk);
 editableText(h,'message',$('message').value,450,454,700,180,35,sans,backInk);
 rule(h,450,584,d.accent,80);
 editableText(h,'date',formatDate($('date').value),450,665,700,90,66,ser,backInk);
 editableText(h,'time',$('time').value,450,744,760,52,33,'SIZEpx InviteSans, sans-serif',d.accent);
 h.strokeStyle=d.accent;h.lineWidth=1;h.beginPath();h.moveTo(210,805);h.lineTo(690,805);h.stroke();
 editableText(h,'place',$('place').value,450,874,700,100,31,sans,backInk);
 editableText(h,'footer',$('footer').value,450,994,700,92,36,italic,backInk);
 if(logo){const r=Math.min(150/logo.naturalWidth,65/logo.naturalHeight);h.drawImage(logo,450-logo.naturalWidth*r/2,1060,logo.naturalWidth*r,logo.naturalHeight*r)}
 watermark(h,backInk);
 ImageTextEditor.refresh(front,editBoxes.get(front));ImageTextEditor.refresh(back,editBoxes.get(back));
 prepareShare();
}
async function choose(id,reset=true,fromPreview=false){const d=templates.find(t=>t.id===id);if(!d)return;ImageTextEditor.close();const previous=design;design=d;single=!!d.single;if(single)lastSingle=id;else lastPair=id;if(!fromPreview){updateMode();renderGallery()}else{document.querySelectorAll('[data-template]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.template===id)))}updatePreviewNav();photo=null;shareFile=null;++renderVersion;const v=++serial;setReady(false);setStatus('Загрузка шаблона…');document.querySelectorAll('[data-template]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.template===id)));
 if(!reset&&previous?.bg!==d.bg){$('frontColor').value=d.ink;$('backColor').value=d.body}if(reset){for(const k of ['title','subtitle','coverExtra','greeting','message','date','time','place','footer'])$(k).value=d[k]||'';$('frontColor').value=d.ink;$('backColor').value=d.body;$('font').value='serif'}
 try{const [im]=await Promise.all([load(d.bg),document.fonts?Promise.all([document.fonts.load('80px InviteSerif'),document.fonts.load('italic 35px InviteSerif'),document.fonts.load('35px InviteSans')]).catch(()=>{}):null]);if(v!==serial)return;photo=im;assetName=id;draw();setReady(true);setStatus('');if(reset)goal('invitation_template_select')}
 catch(e){if(v===serial)setStatus('Не удалось загрузить фон. Выберите другой шаблон.')}
}
controls.forEach(id=>$(id).addEventListener('input',()=>{edited=true;if(id==='font'&&$('font').value==='script'&&document.fonts)document.fonts.load('70px "Great Vibes"').then(draw).catch(()=>{});draw()}));
const modeSwitch=$('format-switch'),grid=$('design-list'),more=$('more-designs');
// The gallery has a smaller safe text area than the editor. Adjust the font to
// the longest whole word at the actual card size, including after fonts load.
const miniMeasure=document.createElement('canvas').getContext('2d');
function fitMiniTitles(){
 for(const head of grid.querySelectorAll('.mini-front > span')){
  head.style.removeProperty('font-size');
  const width=head.clientWidth,css=getComputedStyle(head),size=parseFloat(css.fontSize);
  if(!width||!size||!miniMeasure)continue;
  miniMeasure.font=css.fontStyle+' '+css.fontWeight+' '+size+'px '+css.fontFamily;
  const words=head.textContent.trim().split(/\s+/);
  const longest=Math.max(0,...words.map(word=>miniMeasure.measureText(word).width));
  if(longest>width*.97)head.style.fontSize=(size*width*.97/longest)+'px';
 }
}
let miniFrame=0;
function scheduleMiniFit(){cancelAnimationFrame(miniFrame);miniFrame=requestAnimationFrame(fitMiniTitles)}
if(typeof ResizeObserver==='function')new ResizeObserver(scheduleMiniFit).observe(grid);
else window.addEventListener('resize',scheduleMiniFit);
if(document.fonts)document.fonts.ready.then(scheduleMiniFit).catch(()=>{});

function available(){return single?singleTemplates:[...originals,...pairVariants]}
function renderGallery(){
 const items=available(),idx=items.findIndex(t=>t.id===design?.id);if(idx>=visibleCount)visibleCount=Math.ceil((idx+1)/6)*6;
 grid.classList.toggle('design-single',single);grid.replaceChildren();
 for(const t of items.slice(0,visibleCount)){
  const b=document.createElement('button');b.type='button';b.className='template design-template';b.dataset.template=t.id;b.setAttribute('aria-pressed',String(t.id===design?.id));b.setAttribute('aria-label',t.name);
  const im=document.createElement('img');im.src=t.bg;im.alt=t.name;im.loading='lazy';im.width=225;im.height=300;
  if(single){b.classList.add('single-template');b.append(im)}else{
   const pair=document.createElement('span');pair.className='pair-mini';pair.setAttribute('aria-hidden','true');
   const f=document.createElement('span');f.className='mini-front';f.style.setProperty('--ink',t.ink);f.append(im);
   const head=document.createElement('span');head.textContent=t.title;const [x,y,w]=t.area?[t.area[0],t.area[1]+t.area[3]*.5,t.area[2]]:t.safe;head.style.left=((x-w/2)/900*100)+'%';head.style.right=((900-x-w/2)/900*100)+'%';head.style.top=(y/1200*100)+'%';f.append(head);
   const detail=document.createElement('span');detail.className='mini-back';detail.style.setProperty('--paper',t.paper);detail.style.setProperty('--ink',t.body);detail.style.setProperty('--accent',t.accent);
   const greeting=document.createElement('span');greeting.className='mini-greeting';greeting.textContent=t.greeting;
   const lines=document.createElement('span');lines.className='mini-lines';lines.setAttribute('aria-hidden','true');for(let k=0;k<3;k++)lines.append(document.createElement('i'));
   const date=document.createElement('span');date.className='mini-date';date.textContent=formatDate(t.date)||t.time||'';
   detail.append(greeting,lines,date);pair.append(f,detail);b.append(pair)
  }
  b.onclick=()=>{choose(t.id,!edited)};grid.append(b);
 }
 more.hidden=items.length<=visibleCount;scheduleMiniFit();
}
function updateMode(){document.querySelector('.workspace').classList.toggle('single-mode',single);modeSwitch.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='single')===single)));front.setAttribute('aria-label',single?'Приглашение':'Обложка приглашения');front.parentElement.querySelector('figcaption').textContent=single?'Приглашение':'Обложка';back.parentElement.hidden=single;document.querySelector('[data-export="front"]').hidden=single;document.querySelector('[data-export="back"]').hidden=single;$('backColor').parentElement.hidden=single;document.querySelector('label[for="frontColor"]').textContent=single?'Цвет текста':'Цвет обложки (текст)';document.querySelector('.fields h2').textContent=single?'Текст приглашения':'Обложка';document.querySelector('.preview .hint').textContent=single&&design.area[3]<350?'Для компактного шаблона выбирайте короткий текст. Нажмите на карточку, чтобы увеличить её и изменить текст.':'Нажмите на карточку, чтобы увеличить её и изменить текст.';document.querySelectorAll('.categories a').forEach(a=>{const u=new URL(a.href);if(single)u.searchParams.set('format','single');else u.searchParams.delete('format');a.href=u.pathname+u.search})}
more.onclick=()=>{visibleCount+=6;renderGallery()};
modeSwitch.querySelectorAll('button').forEach(b=>b.onclick=()=>{const next=b.dataset.mode==='single';if(next===single)return;const match=(next?singleTemplates:[...originals,...pairVariants]).find(t=>t.bg===design.bg);visibleCount=6;choose(match?.id||(next?lastSingle:lastPair),false)});
$('logo').addEventListener('change',()=>{const file=$('logo').files[0];if(!file)return;if(!/^image\//.test(file.type)||file.size>12*1024*1024){setStatus('Выберите изображение до 12 МБ.');$('logo').value='';return}const u=URL.createObjectURL(file),im=new Image;im.onload=()=>{URL.revokeObjectURL(u);logo=im;draw();setStatus('Логотип добавлен')};im.onerror=()=>{URL.revokeObjectURL(u);setStatus('Не удалось прочитать изображение')};im.src=u});
$('removeLogo').onclick=()=>{logo=null;$('logo').value='';draw();setStatus('Логотип удалён')};
function asBlob(c,type='image/png'){return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('Не удалось создать файл')),type,.95))}
function pairCanvas(){if(single)return front;const c=document.createElement('canvas');c.width=1800;c.height=1200;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(front,0,0);g.drawImage(back,900,0);return c}
// Prepare the complete side-by-side PNG before a tap. iOS requires native share to start within the tap.
function prepareShare(){const v=++renderVersion;shareFile=null;shareButton.disabled=true;const name='priglashenie-'+assetName+'.png';pairCanvas().toBlob(b=>{if(v!==renderVersion||!b)return;shareFile=new File([b],name,{type:'image/png'});shareButton.disabled=!ready},'image/png')}
function canNativeShare(file){try{return typeof navigator.share==='function'&&(!navigator.canShare||navigator.canShare({files:[file]}))}catch(e){return false}}
// Keep phone PNGs in an on-site photo preview; never auto-download them into Files/iCloud.
const phoneView=()=>/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent||'')||(navigator.maxTouchPoints>0&&(navigator.platform==='MacIntel'||(typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches)));
let imageDialog=null,previewURL=null,previewFile=null;
function clearPreview(){if(previewURL)URL.revokeObjectURL(previewURL);previewURL=null;previewFile=null;if(imageDialog)imageDialog.querySelector('img').removeAttribute('src')}
function closePreview(){if(!imageDialog)return;if(imageDialog.open&&typeof imageDialog.close==='function')imageDialog.close();else{imageDialog.removeAttribute('open');imageDialog.style.display='none';clearPreview()}}
function ensurePreview(){if(imageDialog)return;
 const style=document.createElement('style');style.textContent='.invitation-image-dialog{border:0;border-radius:18px;padding:14px;width:min(94vw,700px);max-height:92dvh;margin:auto;background:#fffaf7;color:#493841;text-align:center;overflow:auto;box-sizing:border-box}.invitation-image-dialog::backdrop{background:#1a111be0}.invitation-image-dialog img{display:block;width:auto;max-width:100%;max-height:65dvh;object-fit:contain;margin:10px auto;user-select:auto;-webkit-touch-callout:default}.invitation-image-dialog button{border:1px solid #8e596d;border-radius:10px;padding:10px 14px;background:#8e596d;color:white;font:inherit;cursor:pointer;min-height:44px}.invitation-image-dialog .inv-close{display:block;margin-left:auto;background:#fff;color:#8e596d;padding:4px 14px;font-size:22px}.invitation-image-dialog [hidden]{display:none!important}.invitation-image-dialog p{font-size:14px;margin:10px 0;line-height:1.4}';document.head.append(style);
 imageDialog=document.createElement('dialog');imageDialog.className='invitation-image-dialog';imageDialog.setAttribute('aria-label','Готовое приглашение');imageDialog.innerHTML='<button class="inv-close" type="button" aria-label="Закрыть">×</button><h2>Готовое приглашение</h2><img alt="Готовое приглашение"><button class="inv-share" type="button">Сохранить в Фото или поделиться</button><button class="inv-file" type="button">Скачать PNG</button><p role="status" aria-live="polite"></p>';document.body.append(imageDialog);
 imageDialog.querySelector('.inv-close').onclick=closePreview;imageDialog.addEventListener('close',clearPreview);
 imageDialog.querySelector('.inv-share').onclick=async()=>{if(!previewFile)return;try{await navigator.share({files:[previewFile]});goal('invitation_share');imageDialog.querySelector('[role=status]').textContent='Выберите «Сохранить изображение» или нужный мессенджер в системном меню.'}catch(e){if(e.name==='AbortError')return;imageDialog.querySelector('.inv-share').hidden=true;imageDialog.querySelector('[role=status]').textContent='Нажмите и удерживайте изображение выше, затем выберите «Сохранить в Фото».'}};
 imageDialog.querySelector('.inv-file').onclick=()=>{if(!previewFile)return;download(previewFile,previewFile.name);goal('invitation_download');imageDialog.querySelector('[role=status]').textContent='PNG скачан.'};
}
function openImagePreview(blob,name){ensurePreview();clearPreview();previewFile=blob instanceof File?blob:new File([blob],name,{type:'image/png'});previewURL=URL.createObjectURL(previewFile);imageDialog.querySelector('img').src=previewURL;const native=canNativeShare(previewFile),mobile=phoneView();imageDialog.querySelector('.inv-share').hidden=!native;imageDialog.querySelector('.inv-file').hidden=mobile;imageDialog.querySelector('[role=status]').textContent=mobile?(native?'В меню выберите «Сохранить изображение» или мессенджер.':'Нажмите и удерживайте изображение выше, затем выберите «Сохранить в Фото».'):'Сохраните готовую картинку и прикрепите её к сообщению.';if(!imageDialog.open){if(typeof imageDialog.showModal==='function')imageDialog.showModal();else{imageDialog.setAttribute('open','');imageDialog.style.cssText='display:block;position:fixed;inset:0;z-index:2147483647'}}}
function saveImage(b,n){if(phoneView()){openImagePreview(b,n);setStatus('Приглашение открыто на сайте. Сохраните его в Фото.');return false}download(b,n);setStatus('Приглашение скачано.');return true}
function shareFallback(file){openImagePreview(file,file.name);setStatus('Готовая картинка открыта на сайте. Сохраните её или отправьте через меню телефона.')}
function download(b,n){const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
// Standard two-page PDF with JPEG image XObjects, page size 3:4, no external library.
async function pdf(){
 const imgs=await Promise.all((single?[front]:[front,back]).map(c=>asBlob(c,'image/jpeg')));const enc=new TextEncoder,parts=[],offsets=[0];let size=0;const push=x=>{const a=typeof x==='string'?enc.encode(x):x;parts.push(a);size+=a.byteLength};const obj=(n,s)=>{offsets[n]=size;push(n+' 0 obj\n'+s+'\nendobj\n')};
 push('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids ['+(single?'3 0 R':'3 0 R 6 0 R')+'] /Count '+imgs.length+' >>');
 for(let i=0;i<imgs.length;i++){const n=3+i*3,bytes=new Uint8Array(await imgs[i].arrayBuffer());obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 297.64 419.53] /Resources << /XObject << /Im '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');offsets[n+1]=size;push((n+1)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 900 /Height 1200 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');push(bytes);push('\nendstream\nendobj\n');const commands='q\n297.64 0 0 396.85 0 11.34 cm\n/Im Do\nQ\n';obj(n+2,'<< /Length '+enc.encode(commands).length+' >>\nstream\n'+commands+'endstream')}
 const xref=size,count=3+imgs.length*3;push('xref\n0 '+count+'\n0000000000 65535 f \n');for(let j=1;j<count;j++)push(String(offsets[j]).padStart(10,'0')+' 00000 n \n');push('trailer\n<< /Size '+count+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(parts,{type:'application/pdf'})
}
buttons.forEach(button=>button.onclick=async()=>{if(!ready)return;const type=button.dataset.export;
 if(type==='share'){const file=shareFile;if(!file)return;try{if(canNativeShare(file)){await navigator.share({files:[file]});goal('invitation_share');setStatus(single?'Приглашение передано в меню отправки.':'Обе стороны переданы в меню отправки.')}else shareFallback(file)}catch(e){if(e.name!=='AbortError')shareFallback(file)}return}
 const v=serial;try{setReady(false);const name='priglashenie-'+assetName;let b,n;if(type==='pdf'){b=await pdf();n=name+'.pdf'}else{b=type==='pair'&&shareFile?shareFile:await asBlob(type==='front'?front:type==='back'?back:pairCanvas());n=name+(type==='front'?'-lico':type==='back'?'-oborot':'')+'.png'}
 if(type==='pdf'){download(b,n);setStatus('PDF скачан.');goal('invitation_download')}else if(saveImage(b,n))goal('invitation_download');
 }catch(e){if(e.name!=='AbortError')setStatus('Не удалось сохранить. Попробуйте ещё раз.')}finally{if(v===serial)setReady(true)}});
// Move the actual editable canvas into a large modal; exports still use the same canvas.
let editingDialog=null,selectEditField=null;
function enlargeEditor(c){
 if(!ready||editingDialog)return;
 ImageTextEditor.close();
 const marker=document.createComment('canvas position');c.before(marker);
 const dialog=document.createElement('dialog');dialog.className='inv-edit-dialog';
 const done=document.createElement('button');done.type='button';done.className='inv-edit-done';done.textContent='Готово';
 const hint=document.createElement('p');hint.textContent='Нажмите на надпись или выберите поле';
 const frame=document.createElement('div');frame.className='inv-edit-frame';
 const outline=document.createElement('div');outline.className='inv-active-outline';
 const controls=document.createElement('div');controls.className='inv-edit-controls';
 const chooser=document.createElement('select');chooser.setAttribute('aria-label','Редактируемая надпись');
 const entry=document.createElement('textarea');entry.rows=2;entry.placeholder='Введите текст';entry.setAttribute('aria-label','Текст надписи');
 const ids=()=>[...new Set((editBoxes.get(c)||[]).flatMap(b=>Array.isArray(b.id)?b.id:[b.id]))].filter(id=>document.getElementById(id));
 for(const id of ids()){const option=document.createElement('option');option.value=id;option.textContent=document.querySelector('label[for="'+id+'"]')?.textContent||id;chooser.append(option)}
 let field=null,input=entry;
 function highlight(){const box=(editBoxes.get(c)||[]).find(b=>b.id===field?.id||Array.isArray(b.id)&&b.id.includes(field?.id));outline.hidden=!box;if(!box)return;Object.assign(outline.style,{left:100*(box.x-box.w/2)/c.width+'%',top:100*(box.y-box.h/2)/c.height+'%',width:100*box.w/c.width+'%',height:100*box.h/c.height+'%'})}
 function bind(id,focus){field=document.getElementById(id);if(!field)return;chooser.value=id;const picker=['date','time'].includes(field.type);const newInput=document.createElement(picker?'input':'textarea');if(picker)newInput.type=field.type;else{newInput.rows=2;newInput.maxLength=field.maxLength>0?field.maxLength:240}newInput.setAttribute('aria-label',chooser.selectedOptions[0]?.textContent||'Текст');newInput.value=field.value;input.replaceWith(newInput);input=newInput;input.oninput=()=>{field.value=input.value;field.dispatchEvent(new Event('input',{bubbles:true}));requestAnimationFrame(highlight)};highlight();if(focus)input.focus({preventScroll:true})}
 selectEditField=box=>{const id=Array.isArray(box.id)?box.id[0]:box.id;bind(id,true)};
 chooser.onchange=()=>bind(chooser.value,true);
 controls.append(chooser,entry);dialog.append(done,hint,frame,controls);frame.append(c,outline);document.body.append(dialog);editingDialog=dialog;
 const vv=window.visualViewport;
 function fit(){const height=vv?.height||window.innerHeight;dialog.style.maxHeight=Math.max(150,height-12)+'px';dialog.style.top=(vv?.offsetTop||0)+'px';dialog.style.margin='0 auto';const reserved=done.offsetHeight+hint.offsetHeight+controls.offsetHeight+65;frame.style.width=Math.max(60,Math.min(dialog.clientWidth-20,(height-reserved)*c.width/c.height))+'px';highlight()}
 const restore=()=>{vv?.removeEventListener('resize',fit);vv?.removeEventListener('scroll',fit);window.removeEventListener('resize',fit);marker.replaceWith(c);dialog.remove();editingDialog=null;selectEditField=null};
 dialog.addEventListener('close',restore,{once:true});done.onclick=()=>dialog.close();dialog.showModal();bind(chooser.value,false);fit();vv?.addEventListener('resize',fit);vv?.addEventListener('scroll',fit);window.addEventListener('resize',fit);
}
const editStyle=document.createElement('style');editStyle.textContent='.inv-edit-dialog{border:0;border-radius:16px;padding:10px;width:min(96vw,540px);max-height:94dvh;overflow:auto;background:#fffaf7;color:#493841;position:fixed;bottom:auto;left:0;right:0;box-sizing:border-box}.inv-edit-dialog::backdrop{background:#21171bdb}.inv-edit-done{display:block;margin:0 0 6px auto;border:0;border-radius:9px;padding:8px 20px;background:#8e596d;color:white;font:inherit}.inv-edit-dialog p{text-align:center;font-size:12px;margin:4px 0}.inv-edit-frame{position:relative;width:100%;margin:auto}.inv-edit-frame canvas{display:block;width:100%;height:auto;aspect-ratio:3/4;touch-action:manipulation}.inv-active-outline{position:absolute;border:1px solid #a76d89;box-shadow:0 0 0 1px white;pointer-events:none;box-sizing:border-box}.inv-edit-controls{display:grid;gap:5px;margin-top:8px}.inv-edit-controls select,.inv-edit-controls textarea,.inv-edit-controls input{box-sizing:border-box;width:100%;font-size:16px;border:1px solid #dfcfd5;border-radius:8px;padding:7px;background:white;color:#493841;min-height:34px}.inv-edit-controls textarea{resize:none}';document.head.append(editStyle);
for(const c of [front,back]){
 c.tabIndex=0;c.style.cursor='pointer';
 ImageTextEditor.zoomButton(c.parentElement,c,()=>enlargeEditor(c),'Увеличить и редактировать');
 c.addEventListener('click',e=>{
  if(!editingDialog){enlargeEditor(c);return}
  const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height;
  const box=(editBoxes.get(c)||[]).filter(b=>Math.abs(x-b.x)<=b.w/2+22&&Math.abs(y-b.y)<=b.h/2+18).sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y))[0];if(box)selectEditField?.(box);
 });
 c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!editingDialog)enlargeEditor(c)}});
}
// Browse designs directly from the live preview, without resetting invitation details.
const form=document.querySelector('.fields');
const settings=document.createElement('div');settings.className='inv-settings';form.before(settings);settings.append(form);
const appearance=document.createElement('details');appearance.className='inv-appearance';const appearanceTitle=document.createElement('summary');appearanceTitle.textContent='Шрифт, цвет и логотип';appearance.append(appearanceTitle);
const heading=[...form.querySelectorAll('h2')].find(h=>h.textContent==='Оформление');if(heading){let node=heading.nextSibling;while(node){const next=node.nextSibling;appearance.append(node);node=next}heading.remove();form.append(appearance)}
const variants={
 'novyy-god':['Приглашаем встретить Новый год вместе! Пусть этот вечер будет наполнен теплом и чудесами.','Давайте проводим старый год и встретим новый в кругу близких.','Ждём вас на праздничном вечере с улыбками, подарками и хорошим настроением.'],
 'korporativ':['Приглашаем вас на праздничный корпоратив. Отметим наши достижения вместе!','Пора отложить рабочие дела и провести прекрасный вечер в кругу коллег.','Будем рады видеть вас на торжественном вечере нашей команды.'],
 'den-rozhdeniya':['Приглашаю вас разделить со мной радость этого особенного дня.','Буду счастлива видеть вас на своём празднике! Давайте проведём этот день вместе.','Приглашаю на день рождения! Обещаю тёплую атмосферу и хорошее настроение.'],
 'svadba':['Приглашаем вас разделить с нами радость рождения нашей семьи.','В этот особенный день мы хотим быть рядом с самыми дорогими людьми. Ждём вас!','Будем счастливы видеть вас на нашей свадьбе и разделить с вами наше счастье.'],
 'yubiley':['Приглашаю вас на праздничный вечер в честь моего юбилея.','Хочу отметить этот важный день в кругу дорогих людей. Буду рад нашей встрече!','Приглашаю разделить со мной радость юбилея и провести незабываемый вечер.'],
 'detskiy-prazdnik':['Приглашаем на весёлый праздник с играми и сюрпризами!','Ждём маленьких гостей на праздник, полный улыбок и приключений.','Приходите веселиться, играть и праздновать вместе с нами!'],
 'vypusknoy':['Приглашаем отметить завершение важного этапа и начало новых приключений.','Разделите с нами радость выпускного вечера!','Ждём вас на торжественном празднике в честь нашего выпуска.'],
 'krestiny':['Приглашаем разделить с нашей семьёй радость крещения малыша.','Будем рады видеть близких в этот светлый и особенный день.','Приглашаем вас на крестины нашего малыша и семейный праздник.']
};
const textButton=document.createElement('button');textButton.type='button';textButton.className='inv-text-button';textButton.textContent='✦ Готовые тексты';$('message').before(textButton);
let previousText=null;
const undo=document.createElement('button');undo.type='button';undo.textContent='Отменить замену текста';undo.hidden=true;$('message').after(undo);undo.onclick=()=>{$('message').value=previousText;$('message').dispatchEvent(new Event('input',{bubbles:true}));undo.hidden=true};
textButton.onclick=()=>{
 const key=category||Object.keys(bases).find(k=>bases[k].kicker===design.kicker)||'';
 const options=[...new Set([design.message,...(variants[key]||['Приглашаем вас на праздник! Будем рады встрече.','Разделите с нами радость этого особенного дня.','Ждём вас на торжественном вечере в кругу близких.'])])].filter(Boolean);
 const d=document.createElement('dialog');d.className='inv-text-sheet';let index=0;
 const close=document.createElement('button');close.type='button';close.textContent='Закрыть';close.onclick=()=>d.close();
 const title=document.createElement('h2');title.textContent='Готовые тексты';
 const body=document.createElement('div');body.className='inv-text-option';body.setAttribute('aria-live','polite');
 const nav=document.createElement('div');nav.className='inv-text-nav';
 const prev=document.createElement('button'),next=document.createElement('button'),count=document.createElement('span');prev.textContent='‹';next.textContent='›';prev.setAttribute('aria-label','Предыдущий текст');next.setAttribute('aria-label','Следующий текст');nav.append(prev,count,next);
 function show(){body.textContent=options[index];count.textContent=(index+1)+' / '+options.length}
 function step(n){index=(index+n+options.length)%options.length;show()}prev.onclick=()=>step(-1);next.onclick=()=>step(1);
 let start=null;body.addEventListener('touchstart',e=>{start=e.touches[0].clientX},{passive:true});body.addEventListener('touchend',e=>{if(start!==null){const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>40)step(dx<0?1:-1);start=null}},{passive:true});
 const apply=document.createElement('button');apply.type='button';apply.className='primary';apply.textContent='Использовать этот текст';apply.onclick=()=>{previousText=$('message').value;$('message').value=options[index];$('message').dispatchEvent(new Event('input',{bubbles:true}));undo.hidden=false;d.close()};
 d.append(close,title,body,nav,apply);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});show();d.showModal();
};
const seo=document.querySelector('article.seo');if(seo){const info=document.createElement('details');info.className='inv-help';const label=document.createElement('summary');label.textContent='Как создать приглашение';info.append(label);seo.before(info);info.append(seo)}
const style=document.createElement('style');style.textContent='.workspace{display:block;overflow-anchor:none}.preview{position:relative;top:auto;max-width:820px;margin:auto}.inv-settings{max-width:820px;margin:12px auto}.inv-settings summary{cursor:pointer;text-align:center;padding:12px;color:#814c61}.inv-settings .fields{margin-top:8px}.preview .pair{gap:0}.preview .pair figure{position:relative}.template-list{overflow-anchor:none}@media(max-width:650px){.template-list,.template-list.design-single{display:flex;overflow-x:auto;scroll-snap-type:x proximity;touch-action:pan-x pan-y;padding:4px;gap:8px}.template-list .template{flex:0 0 72%;scroll-snap-align:start}.template-list.design-single .template{flex-basis:42%}.preview{padding:8px}.inv-preview-nav{padding:0 4px}}@media print{.inv-settings{display:none!important}}';document.head.append(style);
const extraStyle=document.createElement('style');extraStyle.textContent='.inv-settings .fields{margin-top:0}.inv-appearance{margin-top:16px;border-top:1px solid #e7d9d8}.inv-help{max-width:820px;margin:20px auto;color:#725f65}.inv-help summary{cursor:pointer;font-size:14px}.inv-help .seo{margin:12px 0}.inv-text-button{display:block;margin:0 0 8px auto!important}.inv-text-sheet{border:0;border-radius:20px 20px 0 0;width:min(100%,540px);max-width:100%;margin:auto auto 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom));background:#fffaf7;color:#493841}.inv-text-sheet::backdrop{background:#21171b99}.inv-text-sheet h2{margin:12px 0}.inv-text-sheet button{min-height:44px;border:1px solid #dfcfd5;border-radius:10px;padding:8px 14px;background:white;color:#814c61}.inv-text-sheet .primary{width:100%;background:#8e596d;color:white}.inv-text-option{background:#f5eeea;border-radius:14px;min-height:130px;display:grid;place-items:center;text-align:center;padding:20px;touch-action:pan-y}.inv-text-nav{display:flex;align-items:center;justify-content:space-between;margin:12px 0}.inv-text-nav button{font-size:24px}.inv-settings [hidden]{display:none!important}';document.head.append(extraStyle);
const previewPair=document.querySelector('.preview .pair');
const previewNav=document.createElement('div');previewNav.className='inv-preview-nav';
previewPair.before(previewNav);previewNav.append(previewPair);
function makeNavButton(dir,label,symbol){
 const b=document.createElement('button');b.type='button';b.className='inv-design-arrow '+dir;b.setAttribute('aria-label',label);b.textContent=symbol;return b;
}
const prevDesign=makeNavButton('prev','Предыдущий дизайн','‹'),nextDesign=makeNavButton('next','Следующий дизайн','›');
previewNav.append(prevDesign,nextDesign);
const designCount=document.createElement('p');designCount.className='inv-design-count';designCount.setAttribute('aria-live','polite');previewNav.after(designCount);
function updatePreviewNav(){
 const items=available(),idx=items.findIndex(t=>t.id===design?.id);
 prevDesign.hidden=nextDesign.hidden=items.length<2;
 designCount.textContent=idx<0?'':'Дизайн '+(idx+1)+' из '+items.length;
}
function stepDesign(delta){
 const items=available(),idx=items.findIndex(t=>t.id===design?.id);if(items.length<2||idx<0)return;
 edited=true;choose(items[(idx+delta+items.length)%items.length].id,false,true);goal('invitation_template_select');
}
prevDesign.onclick=()=>stepDesign(-1);nextDesign.onclick=()=>stepDesign(1);
let swipe=null,suppressPreviewClick=0;
previewPair.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||!e.isPrimary||e.target.classList.contains('image-text-direct'))return;
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
});
previewPair.addEventListener('pointercancel',e=>{if(swipe?.id===e.pointerId){swipe=null;suppressPreviewClick=Date.now()+400}});
previewPair.addEventListener('pointerup',e=>{
 if(swipe?.id!==e.pointerId)return;
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;
 if(Math.hypot(dx,dy)>12)suppressPreviewClick=Date.now()+400;
 if(Math.abs(dx)>=42&&Math.abs(dx)>Math.abs(dy)*1.35){
  suppressPreviewClick=Date.now()+400;stepDesign(dx<0?1:-1);
 }
});
previewPair.addEventListener('click',e=>{if(Date.now()<suppressPreviewClick){e.preventDefault();e.stopImmediatePropagation()}},true);
const params=new URLSearchParams(location.search),requested=params.get('template');choose(templates.some(t=>t.id===requested)?requested:params.get('format')==='single'?lastSingle:templates[0].id);
})();
