(() => {
  const byId = id => document.getElementById(id);
  const dialog = byId('question');
  function ask(title, detail, topic) {
    byId('caption').textContent = title;
    byId('detail').textContent = detail;
    dialog.querySelector('textarea').value = topic + '\n';
    dialog.showModal();
  }
  dialog.querySelector('.dismiss').onclick = () => dialog.close();
  document.querySelectorAll('main [data-topic]').forEach(button => {
    button.onclick = () => ask(button.dataset.topic, button.dataset.detail, button.dataset.topic);
  });
  const form = byId('parameters');
  if (!form) return;
  const root = new URL('../',document.currentScript.src);
  const locations = {
    'США':['в США','vizy/ssha/manhattan.jpg','12 500 ₽'],
    'Великобритания':['в Великобританию','vizy/angliya/westminster.jpg','от 25 000 ₽'],
    'Канада':['в Канаду','vizy/kanada/toronto.jpg','от 28 000 ₽'],
    'Австралия':['в Австралию','vizy/avstraliya/sydney.jpg','от 28 000 ₽'],
    'Франция':['во Францию','vizy/franciya-shengen/paris.jpg'],
    'Италия':['в Италию','vizy/italiya/venice.jpg'],
    'Греция':['в Грецию','vizy/greciya/santorini.jpg'],
    'Швейцария':['в Швейцарию','vizy/shveytsariya/lucerne.jpg'],
    'Япония':['в Японию','vizy/yaponiya/tokyo.jpg'],
    'Австрия':['в Австрию','vizy/avstriya/vienna.jpg'],
    'Испания':['в Испанию','vizy/ispaniya/guell.jpg'],
    'Кипр':['на Кипр','vnzh/kipr/hero.jpg'],
    'Израиль':['в Израиль','repatriaciya/izrail/hero.jpg']
  };
  const migration = {
    'ВНЖ':{'Италия':'от 60 000 ₽','Кипр':'от 60 000 ₽','Испания':'от 60 000 ₽'},
    'Гражданство':{'Греция':'от 270 000 ₽'},
    'Репатриация':{'Израиль':'от 240 000 ₽'}
  };
  const selected = () => [...byId('parts').querySelectorAll('input:checked')].map(cb => cb.value);
  const standard = ['Подбор типа визы','Список документов для подачи','Проверка анкеты и справок','Подготовка к собеседованию'];
  let request;
  function refresh() {
    const destination=byId('destination').value, purpose=byId('purpose').value;
    const full=form.elements.package.value==='full';
    const solo=byId('count').selectedIndex===0;
    const [where,image,visaRate]=locations[destination] || ['', 'vizy/panorama.jpg'];
    const isMove=!!migration[purpose];
    const packageRate=isMove ? migration[purpose][destination] : (purpose==='Туризм' ? visaRate : null);
    const rate=full && solo && packageRate;
    byId('parts').hidden=full;
    const parts=selected();
    byId('scene').src=new URL(image,root).href;
    byId('program').textContent = isMove || !where || purpose==='Другое' ? destination : 'Виза '+where;
    const brief=purpose+' · '+(solo?'1 заявитель':byId('count').value);
    byId('brief').textContent=brief;
    byId('amount').textContent=rate || 'По запросу';
    byId('note').textContent=rate ? 'Консульские и сервисные сборы оплачиваются отдельно.' :
      !full ? 'Специалист рассчитает стоимость выбранных услуг.' :
      !solo ? 'Уточним состав семьи и рассчитаем стоимость для всех заявителей.' :
      'Уточним доступные программы и стоимость после консультации.';
    const items=full ? (isMove ? ['Подбор программы','План подготовки документов','Проверка анкеты и справок','Сопровождение подачи'] : standard)
      : parts.length ? parts : ['Выберите одну или несколько услуг в параметрах поездки.'];
    byId('included').replaceChildren(...items.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
    byId('included').previousElementSibling.textContent=full?'Что входит в стоимость':'Выбранные услуги';
    request=[destination,brief,full?'Полное сопровождение':parts.join(', ') || 'Помогите подобрать отдельные услуги',rate || 'Стоимость по запросу'].join(' · ');
  }
  form.onchange=refresh;
  form.onreset=()=>requestAnimationFrame(refresh);
  byId('discuss').onclick=()=>ask('Обсудить с экспертом','Укажите удобное время для звонка.',request);
  refresh();
})();
