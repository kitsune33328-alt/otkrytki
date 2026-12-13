'use strict';
(()=>{
const $=id=>document.getElementById(id), front=$('front'),back=$('back');
if(!front||!back)return;
const data=JSON.parse($('invitation-data').textContent), templates=data.templates;
const controls=['title','subtitle','coverExtra','greeting','message','date','time','place','footer','font','frontColor','backColor'];
const buttons=[...document.querySelectorAll('[data-export]')];let design,photo=null,logo=null,serial=0,ready=false,assetName='',shareFile=null,renderVersion=0;const shareButton=document.querySelector('[data-export="share"]');
const images=new Map();
const setStatus=s=>$('status').textContent=s;
const goal=name=>{if(typeof window.ym==='function')window.ym(114958834,'reachGoal',name)};
function setReady(v){ready=v;buttons.forEach(b=>b.disabled=!v||(b===shareButton&&!shareFile))}
function load(src){if(!images.has(src))images.set(src,new Promise((resolve,reject)=>{const im=new Image;im.onload=()=>resolve(im);im.onerror=()=>{images.delete(src);reject(new Error('Фон не загрузился'))};im.src=src}));return images.get(src)}
function wrap(g,text,width){let output=[];for(const paragraph of String(text).split('\n')){let line='';for(let word of paragraph.trim().split(/\s+/)){while(g.measureText(word).width>width&&word.length>1){let end=word.length-1;while(end>1&&g.measureText(word.slice(0,end)).width>width)end--;if(line){output.push(line);line=''}output.push(word.slice(0,end));word=word.slice(end)}const next=line?line+' '+word:word;if(line&&g.measureText(next).width>width){output.push(line);line=word}else line=next}output.push(line)}return output}
function drawText(g,text,x,y,width,height,size,style,color){if(!text.trim())return;let lines=[];do{g.font=style.replace('SIZE',size);lines=wrap(g,text,width);if(lines.length*size*1.15<=height)break;size--}while(size>15);g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';const step=size*1.15;lines.forEach((s,i)=>g.fillText(s,x,y+(i-(lines.length-1)/2)*step,width))}
function cap(g,s,x,y,col,size=24,width=760){drawText(g,s,x,y,width,52,size,'SIZEpx InviteSans, sans-serif',col)}
function rule(g,x,y,c,span=90){g.strokeStyle=c;g.fillStyle=c;g.lineWidth=1.5;g.beginPath();g.moveTo(x-span,y);g.lineTo(x-15,y);g.moveTo(x+15,y);g.lineTo(x+span,y);g.stroke();g.beginPath();g.moveTo(x,y-9);g.lineTo(x+6,y);g.lineTo(x,y+9);g.lineTo(x-6,y);g.closePath();g.fill()}
function strokeFrame(g,d){g.strokeStyle=d.accent;g.lineWidth=2;const m=52;if(d.frame==='corner'){for(const [x,y,sx,sy] of [[m,m,1,1],[900-m,m,-1,1],[m,1200-m,1,-1],[900-m,1200-m,-1,-1]]){g.beginPath();g.moveTo(x+sx*112,y);g.lineTo(x,y);g.lineTo(x,y+sy*112);g.stroke()}}else if(d.frame==='minimal'){for(let y of [m,1200-m]){g.beginPath();g.moveTo(m,y);g.lineTo(900-m,y);g.stroke()}}else if(d.frame==='arch'&&g.roundRect){for(const k of [0,10]){g.beginPath();g.roundRect(m+k,m+k,900-2*(m+k),1200-2*(m+k),145-k);g.stroke()}}else{g.strokeRect(m,m,900-2*m,1200-2*m);g.lineWidth=1;g.strokeRect(m+10,m+10,900-2*m-20,1200-2*m-20)}}
function cover(g,im){const scale=Math.max(900/im.naturalWidth,1200/im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;g.drawImage(im,(900-w)/2,(1200-h)/2,w,h)}
function formatDate(s){if(!s)return '';const date=new Date(s+'T12:00:00');return Number.isNaN(+date)?s:new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'}).format(date).replace(/\s*г\.$/,'')}
function watermark(g,ink){g.save();g.globalAlpha=.85;cap(g,'♡ otkrytki-365.ru ♡',450,1160,ink,17,400);g.restore()}
function draw(){
 if(!photo||!design)return;const d=design,g=front.getContext('2d'),h=back.getContext('2d'),f=$('font').value==='modern'?'InviteSans, sans-serif':$('font').value==='script'?'"Great Vibes", InviteSerif, Georgia':'InviteSerif, Georgia',ser='SIZEpx '+f,italic='italic SIZEpx InviteSerif, Georgia',sans='SIZEpx InviteSans, sans-serif',frontInk=$('frontColor').value,backInk=$('backColor').value;
 g.clearRect(0,0,900,1200);cover(g,photo);const [x,y,w]=d.safe;
 cap(g,'ПРИГЛАШЕНИЕ',x,y-155,frontInk,22,w);rule(g,x,y-115,frontInk,56);
 drawText(g,$('title').value,x,y,w,180,81,ser,frontInk);
 drawText(g,$('subtitle').value,x,y+132,w,76,35,italic,frontInk);
 drawText(g,$('coverExtra').value,x,y+205,w,65,53,ser,frontInk);
 h.fillStyle=d.paper;h.fillRect(0,0,900,1200);strokeFrame(h,d);
 cap(h,d.kicker,450,151,d.accent,24,710);rule(h,450,205,d.accent);
 drawText(h,$('greeting').value,450,301,700,125,58,italic,backInk);
 drawText(h,$('message').value,450,454,700,180,35,sans,backInk);
 rule(h,450,584,d.accent,80);
 drawText(h,formatDate($('date').value),450,665,700,90,66,ser,backInk);
 cap(h,$('time').value,450,744,d.accent,33);
 h.strokeStyle=d.accent;h.lineWidth=1;h.beginPath();h.moveTo(210,805);h.lineTo(690,805);h.stroke();
 drawText(h,$('place').value,450,874,700,100,31,sans,backInk);
 drawText(h,$('footer').value,450,994,700,92,36,italic,backInk);
 if(logo){const r=Math.min(150/logo.naturalWidth,65/logo.naturalHeight);h.drawImage(logo,450-logo.naturalWidth*r/2,1060,logo.naturalWidth*r,logo.naturalHeight*r)}
 watermark(h,backInk);
 prepareShare();
}
async function choose(id,reset=true){const d=templates.find(t=>t.id===id);if(!d)return;design=d;photo=null;shareFile=null;++renderVersion;const v=++serial;setReady(false);setStatus('Загрузка шаблона…');document.querySelectorAll('[data-template]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.template===id)));
 if(reset){for(const k of ['title','subtitle','coverExtra','greeting','message','date','time','place','footer'])$(k).value=d[k]||'';$('frontColor').value=d.ink;$('backColor').value=d.body;$('font').value='serif'}
 try{const [im]=await Promise.all([load(d.bg),document.fonts?Promise.all([document.fonts.load('80px InviteSerif'),document.fonts.load('italic 35px InviteSerif'),document.fonts.load('35px InviteSans')]).catch(()=>{}):null]);if(v!==serial)return;photo=im;assetName=id;draw();setReady(true);setStatus('');if(reset)goal('invitation_template_select')}
 catch(e){if(v===serial)setStatus('Не удалось загрузить фон. Выберите другой шаблон.')}
}
controls.forEach(id=>$(id).addEventListener('input',()=>{if(id==='font'&&$('font').value==='script'&&document.fonts)document.fonts.load('70px "Great Vibes"').then(draw).catch(()=>{});draw()}));
document.querySelectorAll('[data-template]').forEach(b=>b.addEventListener('click',()=>{choose(b.dataset.template);$('editor').scrollIntoView({block:'start',behavior:'smooth'})}));
$('logo').addEventListener('change',()=>{const file=$('logo').files[0];if(!file)return;if(!/^image\//.test(file.type)||file.size>12*1024*1024){setStatus('Выберите изображение до 12 МБ.');$('logo').value='';return}const u=URL.createObjectURL(file),im=new Image;im.onload=()=>{URL.revokeObjectURL(u);logo=im;draw();setStatus('Логотип добавлен')};im.onerror=()=>{URL.revokeObjectURL(u);setStatus('Не удалось прочитать изображение')};im.src=u});
$('removeLogo').onclick=()=>{logo=null;$('logo').value='';draw();setStatus('Логотип удалён')};
function asBlob(c,type='image/png'){return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('Не удалось создать файл')),type,.95))}
function pairCanvas(){const c=document.createElement('canvas');c.width=1824;c.height=1200;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(front,0,0);g.drawImage(back,924,0);return c}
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
 const imgs=await Promise.all([asBlob(front,'image/jpeg'),asBlob(back,'image/jpeg')]);const enc=new TextEncoder,parts=[],offsets=[0];let size=0;const push=x=>{const a=typeof x==='string'?enc.encode(x):x;parts.push(a);size+=a.byteLength};const obj=(n,s)=>{offsets[n]=size;push(n+' 0 obj\n'+s+'\nendobj\n')};
 push('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R 6 0 R] /Count 2 >>');
 for(let i=0;i<2;i++){const n=3+i*3,bytes=new Uint8Array(await imgs[i].arrayBuffer());obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 297.64 419.53] /Resources << /XObject << /Im '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');offsets[n+1]=size;push((n+1)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 900 /Height 1200 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');push(bytes);push('\nendstream\nendobj\n');const commands='q\n297.64 0 0 396.85 0 11.34 cm\n/Im Do\nQ\n';obj(n+2,'<< /Length '+enc.encode(commands).length+' >>\nstream\n'+commands+'endstream')}
 const xref=size;push('xref\n0 9\n0000000000 65535 f \n');for(let j=1;j<=8;j++)push(String(offsets[j]).padStart(10,'0')+' 00000 n \n');push('trailer\n<< /Size 9 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(parts,{type:'application/pdf'})
}
buttons.forEach(button=>button.onclick=async()=>{if(!ready)return;const type=button.dataset.export;
 if(type==='share'){const file=shareFile;if(!file)return;try{if(canNativeShare(file)){await navigator.share({files:[file]});goal('invitation_share');setStatus('Обе стороны переданы в меню отправки.')}else shareFallback(file)}catch(e){if(e.name!=='AbortError')shareFallback(file)}return}
 const v=serial;try{setReady(false);const name='priglashenie-'+assetName;let b,n;if(type==='pdf'){b=await pdf();n=name+'.pdf'}else{b=type==='pair'&&shareFile?shareFile:await asBlob(type==='front'?front:type==='back'?back:pairCanvas());n=name+(type==='front'?'-lico':type==='back'?'-oborot':'')+'.png'}
 if(type==='pdf'){download(b,n);setStatus('PDF скачан.');goal('invitation_download')}else if(saveImage(b,n))goal('invitation_download');
 }catch(e){if(e.name!=='AbortError')setStatus('Не удалось сохранить. Попробуйте ещё раз.')}finally{if(v===serial)setReady(true)}});
// A tap on either preview side opens the image inside the site instead of the OS file viewer.
for(const [c,side] of [[front,'lico'],[back,'oborot']]){c.tabIndex=0;c.style.cursor='zoom-in';const open=async()=>{if(!ready)return;try{openImagePreview(await asBlob(c),'priglashenie-'+assetName+'-'+side+'.png')}catch(e){setStatus('Не удалось открыть изображение.')}};c.addEventListener('click',open);c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})}
const requested=new URLSearchParams(location.search).get('template');choose(templates.some(t=>t.id===requested)?requested:templates[0].id);
})();
