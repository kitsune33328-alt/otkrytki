/* Рекламные блоки отключены до отдельной настройки согласия на рекламу и одобрения площадки. */
(()=>{document.querySelectorAll('.catalog-ad,[data-inline-rtb]').forEach(slot=>{slot.hidden=true;slot.style.setProperty('display','none','important');});})();
