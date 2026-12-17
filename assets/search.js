(() => {
  const root = new URL('../',document.currentScript.src);
  const reviews = new URL('otzyvy/',root);
  for (const link of document.querySelectorAll('.header a[href$="#reviews"],.mm a[href$="#reviews"],.rt-btn[href="/otzyvy/"]')) {
    link.href = reviews.href;
  }
  const residence = new URL('vnzh-i-grazhdanstvo/',root);
  for (const link of document.querySelectorAll('.header a[href$="#migration"],.mm a[href$="#migration"]')) {
    link.href = residence.href + (link.closest('.mm-sub') ? '#programs' : '');
  }
  const triggers = document.querySelectorAll('.site-search');
  const dialog = document.createElement('dialog');
  dialog.className = 'search-box';
  dialog.setAttribute('aria-labelledby','search-title');
  dialog.innerHTML = '<button type="button" class="dismiss" aria-label="Закрыть">×</button><h2 id="search-title">Поиск по сайту</h2><input type="search" aria-label="Поиск" placeholder="Страна или услуга"><nav aria-label="Результаты поиска"></nav>';
  document.body.append(dialog);
  const input=dialog.querySelector('input'), nav=dialog.querySelector('nav');
  const links = [['Популярные визовые направления','#popular-destinations'],['Испания — визы','#spain'],['Германия — визы','?service=de#callback'],['ВНЖ Франции','#migration'],['Наши услуги и иммиграция в США','#services'],['Заказать звонок','#callback']];
  for(const [title,id] of [['ВНЖ Испании','spain'],['ВНЖ Кипра','cyprus'],['ВНЖ Греции','greece'],['ВНЖ Италии','italy'],['Гражданство Греции','citizenship'],['Репатриация в Израиль','israel']]){
    links.push([title,residence.href+'#'+id]);
  }
  for (const a of document.querySelectorAll('.header .nav a,.mm-sub a')) {
    const name = a.textContent.trim();
    links.push([name,new URL(a.href).href]);
  }
  function results(){
    const words=input.value.toLowerCase().trim().split(/\s+/);
    nav.replaceChildren();
    for (const [name,path] of links){
      if(!words.every(word=>name.toLowerCase().includes(word)))continue;
      const a=document.createElement('a');
      a.textContent=name;
      a.href=new URL(path,root);
      a.onclick=()=>dialog.close();
      nav.append(a);
    }
    if(!nav.children.length)nav.textContent='Ничего не найдено. Попробуйте другое название.';
  }
  input.oninput=results;
  input.onkeydown=e=>{if(e.key==='Enter')nav.firstElementChild?.click()};
  dialog.querySelector('button').onclick=()=>dialog.close();
  for (const trigger of triggers) trigger.addEventListener('click', () => {
    if (trigger.closest('.mm')) document.getElementById('mmClose').click();
    input.value = '';
    results();
    dialog.showModal();
    input.focus();
  });
})();
