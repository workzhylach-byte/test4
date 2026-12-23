// На широком экране берём оценки из того же блока, что и на телефоне.
(() => {
  const link = document.querySelector('.welcome .facts > a');
  const platforms = document.querySelectorAll('.welcome .hm-rates .hm-top');
  if (!link || !platforms.length) return;
  const ratings = document.createElement('span');
  ratings.className = 'platform-ratings';
  for (const platform of platforms) {
    const name = platform.querySelector('.hm-name').textContent;
    const score = platform.querySelector('b').textContent.replace('.', ',');
    const stars = document.createElement('span');
    stars.className = 'rating-stars';
    stars.setAttribute('aria-hidden', 'true');
    stars.textContent = '★★★★★';
    const label = document.createElement('span');
    label.textContent = name;
    const value = document.createElement('span');
    value.textContent = score;
    ratings.append(label, value, stars);
  }
  link.replaceChildren(ratings);
})();

// Видео не блокирует первый экран. Пока оно загружается, виден первый кадр.
(() => {
  const picture = document.querySelector('.welcome picture.office');
  if (!picture) return;
  const cover = picture.parentElement;
  const assets = new URL('./', document.currentScript.src);
  const phone = matchMedia('(max-width:740px)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  const film = document.createElement('video');
  if (!film.canPlayType('video/mp4')) return;
  film.muted = film.defaultMuted = film.playsInline = film.loop = true;
  film.preload = 'none';
  film.disablePictureInPicture = true;
  film.setAttribute('aria-hidden', 'true');
  const frame = document.createElement('div');
  frame.className = 'office office-film';
  frame.append(film);
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'tour-toggle';
  toggle.hidden = true;
  cover.append(toggle);
  let visible = false, userChoice = null, src = '', poster, retried = false;

  function showState(playing) {
    toggle.classList.toggle('playing', playing);
    toggle.setAttribute('aria-label', playing ? 'Приостановить видео офиса' : 'Воспроизвести видео офиса');
  }
  function sync(manual = false) {
    const automatic = !motion.matches && !connection?.saveData && !['slow-2g','2g'].includes(connection?.effectiveType);
    if (!src || (!manual && (!visible || document.hidden)) || !(userChoice ?? automatic)) {
      film.pause();
      return;
    }
    if (film.error || film.getAttribute('src') !== src) film.src = src;
    film.play().catch(error => {
      if (error.name !== 'AbortError' && film.paused) showState(false);
    });
  }
  function selectFormat() {
    const file = new URL(phone.matches ? 'office216-smooth-phone' : 'office216-smooth-wide', assets).href;
    if (src === file + '.mp4') return;
    film.pause();
    retried = false;
    src = '';
    toggle.hidden = true;
    if (film.hasAttribute('src')) {
      film.removeAttribute('src');
      film.load();
    }
    const preview = poster = new Image();
    preview.onload = () => {
      if (preview !== poster) return;
      film.poster = preview.src;
      if (!frame.isConnected) picture.replaceWith(frame);
      src = file + '.mp4';
      film.src = src;
      showState(false);
      toggle.hidden = false;
      sync();
    };
    preview.onerror = () => {
      if (preview === poster && frame.isConnected) frame.replaceWith(picture);
    };
    preview.src = file + '.jpg';
  }
  film.addEventListener('playing', () => showState(!film.paused));
  film.addEventListener('pause', () => showState(false));
  film.addEventListener('error', () => {
    if (!src || !film.error) return;
    showState(false);
    // Повторяем сетевую загрузку один раз. После этого остаётся ручной запуск.
    if (!retried && film.error.code === MediaError.MEDIA_ERR_NETWORK) {
      retried = true;
      sync();
    }
  });
  toggle.addEventListener('click', () => {
    userChoice = film.paused || !!film.error;
    sync(true);
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      sync();
    }).observe(cover);
  } else visible = true;
  document.addEventListener('visibilitychange', () => sync());
  window.addEventListener('pageshow', () => sync());
  motion.addEventListener('change', () => { userChoice = null; sync(); });
  phone.addEventListener('change', selectFormat);
  selectFormat();
})();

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
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let slide = null, pending = 0;
  function move(direction) {
    if (slide) {
      pending = (pending + direction) % (track.childElementCount - 1);
      return;
    }
    const cards = [...track.children];
    if (cards.length < 2) return;
    const forward = direction > 0;
    const rotate = () => {
      if (forward) track.append(cards[0]);
      else track.prepend(cards[cards.length - 1]);
      describe();
    };
    if (reducedMotion.matches || !track.animate) return rotate();

    // Временная карточка замыкает ленту, когда на экране видны все отзывы.
    const step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
    const visible = Math.round(track.clientWidth / step);
    const copy = (forward ? cards[0] : cards[cards.length - 1]).cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    if (forward) track.append(copy);
    else track.prepend(copy);
    const incoming = forward ? track.children[visible] : copy;
    const timing = {duration: 520, easing: 'cubic-bezier(.22,.75,.22,1)', fill: 'both'};
    const offset = 'translateX(' + -step + 'px)';
    slide = track.animate([
      {transform: forward ? 'none' : offset},
      {transform: forward ? offset : 'none'}
    ], timing);
    const reveal = incoming.animate([
      {opacity: .3, transform: 'perspective(800px) rotateY(' + direction * -13 + 'deg) scale(.93)'},
      {opacity: 1, transform: 'none'}
    ], timing);
    slide.onfinish = slide.oncancel = () => {
      slide.oncancel = null;
      slide.cancel();
      reveal.cancel();
      copy.remove();
      rotate();
      slide = null;
      if (pending) {
        const next = Math.sign(pending);
        pending -= next;
        move(next);
      }
    };
  }
  function describe() {
    for (const card of track.children)
      card.setAttribute('aria-hidden', card.offsetLeft - track.firstElementChild.offsetLeft >= track.clientWidth);
  }
  document.getElementById('next').onclick = () => move(1);
  document.getElementById('prev').onclick = () => move(-1);
  let start;
  track.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
  track.addEventListener('touchcancel', () => { start = null; });
  track.addEventListener('touchend', e => {
    if (!start) return;
    const end = e.changedTouches[0], x = start.clientX - end.clientX;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(start.clientY - end.clientY)) move(Math.sign(x));
    start = null;
  }, {passive:true});
  addEventListener('resize', () => slide ? slide.finish() : describe());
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

// При переносе текста в баннере Греции сохраняем одинаковую высоту двух баннеров.
(() => {
  const greece = document.getElementById('greece');
  const usa = document.getElementById('visa-usa');
  if (!greece || !usa || !window.ResizeObserver) return;
  new ResizeObserver(([entry]) => {
    const height = entry.borderBoxSize?.[0]?.blockSize ?? greece.offsetHeight;
    usa.style.setProperty('--ribbon-height', height + 'px');
  }).observe(greece, { box: 'border-box' });
})();
