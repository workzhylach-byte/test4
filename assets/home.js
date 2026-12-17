// Ссылки для сравнения фонов. Обычная главная открывается без панели.
(() => {
  const designs = [
    ['atlas', 'Атлас', '#a8d7f8'],
    ['silk', 'Шёлк', '#ffdda3'],
    ['orbit', 'Орбита', '#0c3460'],
    ['watercolor', 'Акварель', 'linear-gradient(145deg,#8fc2f3,#fff2cb 70%)']
  ];
  const url = new URL(location.href);
  const initial = url.searchParams.get('design');
  if (!designs.some(([key]) => key === initial)) return;
  const picker = document.createElement('div');
  picker.className = 'design-picker';
  picker.setAttribute('role', 'group');
  picker.setAttribute('aria-label', 'Варианты фона');
  function choose(key) {
    document.body.dataset.design = key;
    for (const button of picker.querySelectorAll('[data-key]')) {
      button.setAttribute('aria-pressed', String(button.dataset.key === key));
    }
  }
  for (const [key, name, color] of designs) {
    const option = document.createElement('button');
    option.type = 'button';
    option.dataset.key = key;
    option.textContent = name;
    option.style.setProperty('--swatch', color);
    option.onclick = () => {
      choose(key);
      const current = new URL(location.href);
      current.searchParams.set('design', key);
      history.replaceState(history.state, '', current);
    };
    picker.append(option);
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Скрыть панель сравнения');
  close.onclick = () => picker.remove();
  picker.append(close);
  choose(initial);
  document.body.append(picker);
})();

(() => {
  const track = document.getElementById('track');
  const move = direction => {
    if (direction > 0) track.append(track.firstElementChild);
    else track.prepend(track.lastElementChild);
    describe();
  };
  function describe() {
    for (const card of track.children)
      card.setAttribute('aria-hidden', card.offsetLeft - track.firstElementChild.offsetLeft >= track.clientWidth);
  }
  document.getElementById('next').onclick = () => move(1);
  document.getElementById('prev').onclick = () => move(-1);
  let start;
  track.addEventListener('touchstart', e => { start = e.touches[0]; }, {passive:true});
  track.addEventListener('touchend', e => {
    const end = e.changedTouches[0], x = start.clientX - end.clientX;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(start.clientY - end.clientY)) move(Math.sign(x));
  });
  addEventListener('resize',describe);
  describe();

  const dialog = document.querySelector('.ask');
  const form = document.getElementById('enquiry');
  const cb = document.getElementById('cbForm');
  const title = document.getElementById('askHeading');
  const details = {
    'Консультация':'Расскажите, чем мы можем помочь, и укажите удобное время для звонка.',
    'Помощь в получении виз':'Напишите, куда и когда вы планируете поехать. Поможем с подбором визы и подготовкой заявления.',
    'Расчёт стоимости визы':'Укажите страну, цель поездки, даты и количество путешественников. Специалист уточнит стоимость оформления.',
    'Визы в Испанию':'Поможем подобрать тип визы для туризма, учёбы или работы и проверить документы перед подачей.',
    'ВНЖ Италии':'Обсудим переезд в Италию для учёбы, ведения бизнеса или воссоединения семьи. Расскажите, кто планирует переезд.',
    'ВНЖ Испании':'Опишите цель переезда и вашу занятость. На консультации обсудим выбор программы и подготовку документов для всей семьи.',
    'ВНЖ Франции «Паспорт таланта»':'Укажите вашу специальность, опыт и планы во Франции. Специалист поможет выбрать программу и составить список документов.',
    'Гражданство Греции':'На консультации обсудим основания для подачи, документы, переводы и сопровождение заявления.',
    'Репатриация в Израиль':'На консультации обсудим историю семьи и подготовку документов. Не прикладывайте к заявке сканы личных документов.',
    'ВНЖ и жизнь в Греции':'Расскажите о цели и планируемых сроках переезда. Подберём программу и обсудим этапы оформления.',
    'Иммиграция в США':'Расскажите о профессиональном опыте и планах в США. Обсудим программы O-1 и EB-1 и подготовку портфолио.'
  };
  function openRequest(topic,phone='') {
    title.textContent=topic;
    document.getElementById('explain').textContent=details[topic] || 'Укажите удобное время для звонка и тему консультации.';
    form.question.value=phone?'Прошу перезвонить мне.':'';
    form.phone.value=phone || cb?.phone.value || "";
    form.phone.setCustomValidity('');
    dialog.showModal();
    form.question.focus();
  }
  document.querySelectorAll('[data-topic]').forEach(b => b.onclick = event => { event.preventDefault(); openRequest(b.dataset.topic); });
  if(new URLSearchParams(location.search).get('service')==='consult'){
    openRequest('Консультация');
    history.replaceState(null,'',location.pathname + location.hash);
  }
  if(new URLSearchParams(location.search).get('service')==='de') {
    details['Визы в Германию']='Укажите цели и сроки поездки. Поможем выбрать тип визы и подготовить документы.';
    openRequest('Визы в Германию');
    history.replaceState(null,'',location.pathname + location.hash);
  }
  dialog.querySelector('.dismiss').onclick = () => dialog.close();
  for(const field of [form.phone,cb?.phone].filter(Boolean)){
    field.oninput=()=>field.setCustomValidity('');
    field.addEventListener('change',()=>field.value=field.value.trim());
  }
  function valid(field) {
    const digits = field.value.replace(/\D/g,'');
    field.setCustomValidity(/^\+?[\d() .-]+$/.test(field.value) && digits.length>=7 && digits.length<=15 ? '' : 'Проверьте номер телефона');
    return field.reportValidity();
  }
  if(cb) cb.onsubmit = event => {
    event.preventDefault();
    if(valid(cb.phone)) openRequest('Обратный звонок',cb.phone.value);
  };
  form.onsubmit = event => {
    event.preventDefault();
    if(!valid(form.phone))return;
    const body = [title.textContent,form.question.value.trim(),'Телефон для связи '+form.phone.value.trim()].join('\n');
    location.href = 'mailto:info@hotvisa.com?subject='+encodeURIComponent(title.textContent)+'&body='+encodeURIComponent(body);
  };
})();
