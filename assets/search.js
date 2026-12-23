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
  const links = [
    ['Запись на подачу','uslugi/zapis-na-podachu.html'],
    ['Полное сопровождение','uslugi/polnoe-soprovozhdenie.html'],
    ['Срочное оформление','uslugi/srochnoe-oformlenie.html'],
    ['Визовая консультация','uslugi/konsultatsiya.html'],
    ['Проверка документов','uslugi/proverka-dokumentov.html'],
    ['Заполнение анкеты','uslugi/zapolnenie-ankety.html'],
    ['Наши услуги — помощь в оформлении виз','uslugi/'],
    ['Расчёт стоимости — калькулятор цен','raschet-stoimosti/'],
    ['Наша команда — специалисты HOT VISA','o-kompanii/komanda/'],
    ['ВНЖ Кипра — проживание на Кипре','vnzh/kipr/'],
    ['Греция — ВНЖ в Греции','vnzh/greciya/'],
    ['Репатриация в Израиль','repatriaciya/izrail/'],
    ["США — виза в США","vizy/ssha/"],
    ["Франция — виза во Францию","vizy/franciya-shengen/"],
    ["Италия — виза в Италию","vizy/italiya/"],
    ["Греция — виза в Грецию","vizy/greciya/"],
    ["Австрия — виза в Австрию","vizy/avstriya/"],
    ["Япония — виза в Японию","vizy/yaponiya/"],
    ["Швейцария — виза в Швейцарию","vizy/shveytsariya/"],
    ['Популярные визовые направления','#popular-destinations'],['Канада — виза в Канаду','vizy/kanada/'],['Австралия — виза в Австралию','vizy/avstraliya/'],['Италия — ВНЖ в Италии','vnzh/italiya/'],['Греция — гражданство Греции','grazhdanstvo/greciya/'],['Испания — визы и ВНЖ Испании · Digital Nomad','vizy/ispaniya/'],['Германия — визы','?service=de#callback'],['ВНЖ Франции — виза таланта','vizy/franciya/'],['Иммиграция в США','#services'],['Заказать звонок','#callback']];
  for (const a of document.querySelectorAll('.header .nav a, .mm-sub a')) {
    const name = a.textContent.trim();
    const title = name === 'Все программы' ? 'ВНЖ и гражданство — все программы' : name;
    if (!links.some(([,path]) => new URL(path,root).href === a.href)) links.push([title,a.href]);
  }
  function results(){
    const words=input.value.toLowerCase().replaceAll('ё','е').trim().split(/\s+/);
    nav.replaceChildren();
    for (const [name,path] of links){
      if(!words.every(word=>name.toLowerCase().replaceAll('ё','е').includes(word)))continue;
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
