/* A single non-modal constructor invitation in a gallery or a static detail page.
   No telemetry, no new event interceptors, no changes to postcard articles or download URLs. */
(()=>{try{
 if(document.getElementById('o365-constructor-promo'))return;
 const main=document.querySelector('main');if(!main)return;
 const detail=main.querySelector('.detail'),actions=detail?.querySelector('.actions');
 const isStaticDetail=location.pathname.startsWith('/otkrytka/')&&actions&&detail.querySelector('img.visual')&&!detail.querySelector('video');
 const galleries=[...main.querySelectorAll('#imagePanel > .grid, .grid, .ny-grid')].filter(g=>!g.closest('#textPanel,#liveShade')&&[...g.children].filter(n=>n.matches('article')&&n.querySelector('a[download]')).length>=4);
 const grid=galleries[0];
 if(!isStaticDetail&&!grid)return;
 if(grid&&location.pathname==='/den-rozhdeniya.html'&&!main.querySelector('.o365-birthday-filters')){
   const nav=document.createElement('nav');nav.className='o365-birthday-filters';nav.setAttribute('aria-label','Кому открытка');
   const entries=[['Все','/den-rozhdeniya.html'],['Маме','/otkrytki-mame.html'],['Подруге','/otkrytki-podruge.html'],['Коллеге','/otkrytki-kollege.html'],['Мужчине','/otkrytki-muzhchine.html'],['Женщине','/otkrytki-dlya-zhenshchiny.html'],['Сыну','/otkrytki-synu.html'],['Дочке','/otkrytki-dochke.html'],['С юбилеем','/otkrytki-s-yubileem.html']];
   entries.forEach(([label,href],i)=>{const a=document.createElement('a');a.textContent=label;a.href=href;if(!i)a.setAttribute('aria-current','page');nav.append(a)});
   grid.before(nav);
 }
 const style=document.createElement('style');style.textContent=`
 .o365-constructor-promo{grid-column:1/-1!important;column-span:all;display:flex!important;gap:12px;align-items:center;width:100%;min-width:0;max-width:100%;box-sizing:border-box;margin:12px 0;padding:12px;border:1px solid #e6d6dd;border-radius:14px;background:#f4e9ed;color:#49353d;break-inside:avoid;font:400 14px/1.4 system-ui,sans-serif;box-shadow:none}
 .o365-birthday-filters{display:flex!important;flex-wrap:nowrap!important;gap:7px!important;overflow-x:auto;scrollbar-width:none;margin:6px 0 12px!important;padding:0 0 4px!important}
 .o365-birthday-filters a{flex:none;display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:7px 13px;border:1px solid #e7dde0;border-radius:22px;background:#fff;color:#784e62;font:500 14px/1.2 system-ui;text-decoration:none;white-space:nowrap}
 .o365-birthday-filters a[aria-current]{background:#784e62;color:white;border-color:#784e62}
 .detail>div:nth-child(2)>.o365-constructor-promo{order:-1;margin:0 0 12px}
 .o365-constructor-promo[hidden]{display:none!important}
 .o365-constructor-promo .o365-promo-example{position:relative;flex:0 0 86px;width:86px;aspect-ratio:3/4;overflow:hidden;border-radius:9px;background:#f0e2d9}
 .o365-constructor-promo .o365-promo-example>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
 .o365-constructor-promo .o365-promo-letter{position:absolute;left:8%;right:8%;top:35%;text-align:center;font:italic 10px/1.1 Georgia,serif;color:#5a3d3b;text-shadow:0 1px 2px #fff6}
 .o365-constructor-promo .o365-promo-letter b{display:block;font:bold 14px/1.2 Georgia,serif;margin:3px 0}
 .o365-constructor-promo .o365-promo-letter small{display:block;font:italic 9px/1.05 Georgia,serif}
 .o365-constructor-promo .o365-promo-content{flex:1;min-width:0}
 .o365-constructor-promo strong{display:block;font:700 16px/1.2 system-ui,sans-serif;color:#784e62;margin:0 0 6px}
 .o365-constructor-promo p{font:400 13px/1.35 system-ui,sans-serif;margin:0 0 3px}
 .o365-constructor-promo .o365-promo-note{font-size:12px;color:#74666b;margin-bottom:8px}
 .o365-constructor-promo a.o365-promo-action{display:flex;align-items:center;justify-content:center;min-height:40px;max-width:100%;box-sizing:border-box;background:#784e62;color:#fff;text-decoration:none;border:0;border-radius:9px;padding:8px;font:600 14px/1.2 system-ui;text-align:center;white-space:normal}
 .o365-constructor-promo a.o365-promo-action:focus-visible{outline:3px solid #b95b80;outline-offset:3px}
 @media(min-width:761px){.o365-constructor-promo .o365-promo-example{flex-basis:100px;width:100px}.o365-constructor-promo a.o365-promo-action{width:fit-content;padding-inline:24px}.o365-constructor-promo strong{font-size:18px}}
 @media(max-width:350px){.o365-constructor-promo{gap:8px;padding:9px}.o365-constructor-promo .o365-promo-example{flex-basis:69px;width:69px}.o365-constructor-promo strong{font-size:14px}.o365-constructor-promo a.o365-promo-action{font-size:12px}}
 `;document.head.append(style);
 const promo=document.createElement('aside');promo.id='o365-constructor-promo';promo.className='o365-constructor-promo';promo.setAttribute('aria-label','Создать персональную открытку');promo.innerHTML='<span class="o365-promo-example" aria-hidden="true"><img src="/constructor-backgrounds/8.webp" width="896" height="1200" loading="lazy" decoding="async" alt=""><span class="o365-promo-letter">С днём рождения,<b>Анна!</b><small>С любовью, Ольга</small></span></span><div class="o365-promo-content"><strong>Открытка с вашим текстом</strong><p>Добавьте имя, пожелание и подпись.</p><p class="o365-promo-note">Бесплатно, без регистрации.</p><a class="o365-promo-action" href="/constructor.html">Создать свою открытку ›</a></div>';
 if(isStaticDetail){const status=actions.nextElementSibling;const target=status?.matches('.status')?status:actions;target.after(promo);return}
 const getCards=()=>[...grid.children].filter(n=>n.matches('article')&&n.querySelector('a[download]')&&!n.hidden&&n.style.display!=='none'&&!n.querySelector('img[data-broken]'));
 let pending=false;
 function position(){pending=false;const cards=getCards();if(cards.length<4){promo.hidden=true;return}const after=cards[Math.min(8,cards.length)-1];if(promo.previousElementSibling!==after)after.after(promo);promo.hidden=false}
 function schedule(){if(!pending){pending=true;requestAnimationFrame(position)}}
 position();
 // Only existing search/filter flags trigger repositioning; no changes to their code.
 const search=document.querySelector('#q');if(search)search.addEventListener('input',schedule);
 document.querySelectorAll('[data-filter]').forEach(a=>a.addEventListener('click',schedule));
 }catch(e){/* A failure in this optional suggestion cannot interfere with site actions. */}})();
