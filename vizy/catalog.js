(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header=document.getElementById('header'),totop=document.getElementById('totop');
  function onScroll(){var y=window.scrollY;header.classList.toggle('scrolled',y>40);totop.classList.toggle('show',y>600);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  totop.addEventListener('click',function(){window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});});

  var mm=document.getElementById('mm'),burger=document.getElementById('burger');
  function openMM(o){mm.classList.toggle('open',o);mm.setAttribute('aria-hidden',!o);burger.setAttribute('aria-expanded',o);document.body.classList.toggle('mm-lock',o);if(o)document.getElementById('mmClose').focus();
    else if(mm.contains(document.activeElement))burger.focus();}
  burger.addEventListener('click',function(){openMM(true);});
  document.getElementById('mmClose').addEventListener('click',function(){openMM(false);});
  mm.querySelector('.mm-bg').addEventListener('click',function(){openMM(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')openMM(false);});
  mm.querySelectorAll('.mm-tog').forEach(function(b){b.addEventListener('click',function(){var li=b.closest('.mm-item'),o=!li.classList.contains('open');mm.querySelectorAll('.mm-item.open').forEach(function(x){x.classList.remove('open');x.querySelector('.mm-tog').setAttribute('aria-expanded','false');});li.classList.toggle('open',o);b.setAttribute('aria-expanded',o);});});
  mm.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){openMM(false);});});
  window.addEventListener('resize',function(){
    if(mm.classList.contains('open') && getComputedStyle(burger).display==='none')openMM(false);
  });

  const programs = {
  "au": [
    "Туристическая виза",
    "Рабочая виза (Skilled)",
    "Учебная виза (Student)",
    "Визы для бизнеса"
  ],
  "ca": [
    "Гостевая виза (Visitor)",
    "Рабочая виза",
    "Учебная виза (Study Permit)",
    "Иммиграционные программы"
  ],
  "us": [
    "Туристическая виза (B1/B2)",
    "Деловая виза (B1)",
    "Студенческая виза (F-1)",
    "Визы для талантов (O-1 и другие)"
  ],
  "gb": [
    "Гостевая виза",
    "Учебная виза (Student)",
    "Рабочая виза (Skilled Worker)",
    "Визы Innovator и Global Talent"
  ],
  "fr": [
    "Туристическая виза",
    "Деловая виза",
    "Виза таланта (Passeport Talent)",
    "Долгосрочная виза (VLS-TS)"
  ],
  "it": [
    "Туристическая виза",
    "Рабочая виза",
    "Учебная виза",
    "Виза для воссоединения семьи"
  ],
  "gr": [
    "Туристическая виза (шенген)",
    "Деловая виза",
    "Учебная виза",
    "Долгосрочная национальная виза"
  ],
  "jp": [
    "Туристическая виза",
    "Деловая виза",
    "Учебная виза",
    "Долгосрочная виза"
  ],
  "at": [
    "Туристическая виза (шенген)",
    "Деловая виза",
    "Учебная виза",
    "Рабочая виза (EU Blue Card)"
  ],
  "ch": [
    "Туристическая виза (шенген)",
    "Деловая виза",
    "Учебная виза",
    "Рабочая и долгосрочная виза"
  ]
};
  const page = document.querySelector('.visa-page');
  const regions = [...page.querySelectorAll('[data-region]')];
  const groups = [...page.querySelectorAll('.v-group')];
  const countries = [...page.querySelectorAll('[data-code]')];
  const types = [...page.querySelectorAll('.v-types button')];
  const mobile = matchMedia('(max-width: 740px)');
  const search = page.querySelector('#country-search');
  const clear = page.querySelector('.v-find button');
  const empty = page.querySelector('.v-empty');
  const result = page.querySelector('.v-selection');
  const names = {gb:'Англия Британия UK England',us:'Америка Соединенные Штаты USA',ae:'Эмираты Дубай Дубаи Абу-Даби',kr:'Корея Сеул',nl:'Голландия',za:'Южная Африка',th:'Тайланд',cn:'КНР',fr:'Париж',es:'Барселона Мадрид',it:'Рим Милан',jp:'Токио'};
  const normalize = s => s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]/g,'');
  const expanded = new Set();
  const initialRegion = new URLSearchParams(location.search).get("region");
  let region = Math.max(0, ["europe", "english", "asia"].indexOf(initialRegion));
  let country = null, type = types[0];
  const groupOf = button => Number(button.closest('.v-group').dataset.group);
  const label = button => button.querySelector('span').textContent;
  const titles = groups.map(g => g.querySelector('.v-more span').textContent);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const scroll = node => node.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
  const catalog = page.querySelector('#catalog');
  const typeBar = type.parentElement;
  const slider = document.createElement('i');
  slider.className = 'v-slider';
  slider.setAttribute('aria-hidden','true');
  typeBar.append(slider);
  const ease = 'cubic-bezier(.22,.85,.26,1)';
  function reveal(node, delay = 0) {
    if (!motion.matches) {
      node.animate([{opacity:.56,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:290,delay,easing:ease,fill:'backwards'});
    }
  }
  function placeSlider(move = false) {
    const x = type.offsetLeft, y = type.offsetTop;
    const old = slider.getBoundingClientRect();
    slider.getAnimations().forEach(a => a.cancel());
    Object.assign(slider.style, {left:x+'px',top:y+'px',width:type.offsetWidth+'px',height:type.offsetHeight+'px'});
    if (!move || motion.matches) return;
    const next = slider.getBoundingClientRect();
    const dx = old.left - next.left, dy = old.top - next.top;
    slider.animate(dy === 0
      ? [{transform:'translateX('+dx+'px)'},{transform:'translateX(0)'}]
      : [{opacity:.35,transform:'scale(.91)'},{opacity:1,transform:'scale(1)'}],
      {duration:300,easing:ease});
  }
  new ResizeObserver(() => placeSlider()).observe(typeBar);
  motion.addEventListener('change', () => placeSlider());

  const transitions = new Map();
  function render() {
    transitions.forEach(animation => animation.cancel());
    transitions.clear();
    const q = normalize(search.value);
    clear.hidden = !search.value;
    const matches = new Set(countries.filter(b => [label(b), b.dataset.code, names[b.dataset.code] || ''].some(x => normalize(x).includes(q))));
    if (q && matches.size && ![...matches].some(b => groupOf(b) === region)) region = groupOf([...matches][0]);
    empty.hidden = matches.size !== 0;
    groups.forEach((group, i) => {
      const active = i === region, open = expanded.has(i);
      const more = group.querySelector('.v-more');
      const buttons = [...group.querySelectorAll('[data-code]')];
      regions[i].setAttribute('aria-pressed',active);
      group.classList.toggle('is-active',active);
      group.hidden = q ? !buttons.some(b => matches.has(b)) : mobile.matches && !active;
      more.hidden = Boolean(q);
      more.setAttribute('aria-expanded',open);
      more.querySelector('span').textContent = open ? 'Свернуть список' : titles[i];
      buttons.forEach((b,j) => {
        b.inert = false;
        b.hidden = q ? !matches.has(b) : !open && j >= 8;
        b.setAttribute('aria-pressed',b === country);
      });
    });
    types.forEach(b => b.setAttribute('aria-pressed',b === type));
    catalog.classList.toggle('has-country',Boolean(country));
    result.hidden = !country;
    for (const link of result.querySelectorAll('a[data-guide]')) {
      link.hidden = country?.dataset.code !== link.dataset.guide;
    }
    if (country) {
      result.querySelector('strong').textContent = label(country);
      result.querySelector('span').textContent = label(type);
    }
  }

  regions.forEach((button,i) => button.onclick = () => {
    const changed = region !== i;
    if (changed) country = null;
    region = i;
    search.value = '';
    render();
    if (changed) reveal(groups[i]);
    if (mobile.matches && groups[i].getBoundingClientRect().bottom > innerHeight) scroll(page.querySelector('.v-tools'));
  });
  groups.forEach((group,i) => {
    group.querySelector('.v-more').onclick = () => {
      const grid = group.querySelector('.v-choices');
      const start = grid.getBoundingClientRect().height;
      if (expanded.has(i)) {
        expanded.delete(i);
      } else expanded.add(i);
      render();
      const end = grid.getBoundingClientRect().height;
      if (!motion.matches) {
        const extra = [...grid.children].slice(8);
        const opening = expanded.has(i);
        if (opening) extra.forEach((b,k) => reveal(b,30*Math.floor(k/4)));
        else extra.forEach(b => { b.hidden = false; b.inert = true; });
        const animation = grid.animate([{height:start+'px'},{height:end+'px'}],{duration:360,easing:ease});
        transitions.set(grid,animation);
        animation.onfinish = () => {
          if (transitions.get(grid) !== animation) return;
          transitions.delete(grid);
          if (!opening) extra.forEach(b => { b.hidden = true; b.inert = false; });
        };
      }
      if (!expanded.has(i) && group.getBoundingClientRect().top < header.offsetHeight) scroll(group);
    };
  });
  function selectCountry(button, navigate) {
    const first = !country;
    country = button;
    region = groupOf(button);
    search.value = '';
    if ([...groups[region].querySelectorAll('[data-code]')].indexOf(button) >= 8) expanded.add(region);
    render();
    if (navigate) {
      const box = result.getBoundingClientRect();
      if (box.bottom > innerHeight - 12) result.scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'});
      if (first) {
        reveal(page.querySelector('#types-title'));
        types.forEach((b,i) => reveal(b.querySelector('svg'),22*i));
      }
      reveal(result,first ? 135 : 0);
    }
  }
  countries.forEach(b => b.onclick = () => selectCountry(b,true));
  types.forEach(b => b.onclick = () => {
    const changed = type !== b;
    const opening = result.hidden;
    type = b;
    render();
    if (changed) placeSlider(true);
    if (!country) {
      result.hidden = false;
      result.querySelector('strong').textContent = label(type);
      result.querySelector('span').textContent = 'Выберите страну в шаге 1 или обратитесь за консультацией.';
    }
    if (opening || changed) reveal(opening ? result : result.firstElementChild);
    if (result.getBoundingClientRect().bottom > innerHeight) result.scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'});
  });
  search.oninput = () => { country = null; render(); };
  search.onkeydown = e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const first = countries.find(b => !b.hidden && !b.closest('.v-group').hidden);
    if (first) {
      search.blur();
      selectCountry(first,true);
      type.focus({preventScroll:true});
    }
  };
  clear.onclick = () => { search.value = ''; search.focus(); render(); };
  mobile.addEventListener('change',render);
  function followLink() {
    const destination = countries.find(b => b.id && '#'+b.id === location.hash);
    if (destination) {
      selectCountry(destination,false);
      scroll(page.querySelector('.v-tools'));
    }
  }
  render();
  followLink();
  window.addEventListener('hashchange',followLink);

  const dialog = page.querySelector('dialog');
  const form = dialog.querySelector('#request');
  const [client, phone] = form.querySelectorAll('input');
  const comment = form.querySelector('textarea');
  const select = dialog.querySelector('select');
  const hints = ['Укажите даты поездки, маршрут и количество путешественников.', 'Расскажите о цели встречи и приглашении от партнёров.', 'Укажите учебное заведение, дату начала и продолжительность курса.', 'Уточните специальность и наличие предложения от работодателя.', 'Укажите, к кому и на какой срок вы едете.', 'Укажите маршрут, аэропорты и длительность пересадки.', 'Уточните страну и предполагаемые даты поездки.', 'Опишите цель поездки и предполагаемые сроки.'];
  let subject;
  page.querySelectorAll('[data-ask]').forEach(button => button.onclick = () => {
    subject = country ? label(country) + ' — ' + label(type) :
      search.value.trim() || (result.hidden ? 'Подбор страны и типа визы' : label(type));
    dialog.querySelector('#v-caption').textContent = subject;
    const variants = country ? programs[country.dataset.code] || [] : [];
    select.replaceChildren(new Option('Уточню на консультации',''));
    for (const name of variants) select.add(new Option(name,name));
    select.parentElement.hidden = !variants.length;
    const tip = dialog.querySelector('#v-tip');
    const updateTip = () => {
      const index = select.value ? [/турист/i,/делов|бизнес/i,/учеб|студен/i,/рабоч/i,/гостев|семь/i].findIndex(re=>re.test(select.value)) : types.indexOf(type);
      tip.textContent = !country && result.hidden ? 'Расскажите, куда и когда вы планируете поехать.' : hints[index] || hints[7];
    };
    select.onchange = updateTip;
    updateTip();
    dialog.showModal();
    client.focus();
  });
  dialog.querySelector('.dismiss').onclick = () => dialog.close();
  dialog.onclick = e => {
    const r=dialog.getBoundingClientRect();
    if (e.target===dialog && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) dialog.close();
  };
  phone.oninput = () => phone.setCustomValidity('');
  client.oninput = () => client.setCustomValidity('');
  form.onsubmit = e => {
    e.preventDefault();
    client.setCustomValidity(client.value.trim() ? '' : 'Введите имя');
    const digits = phone.value.replace(/\D/g,'');
    phone.setCustomValidity(/^[+\d ().-]+$/.test(phone.value) && digits.length >= 7 && digits.length <= 15 ? '' : 'Проверьте номер телефона');
    if (!form.reportValidity()) return;
    const topic = select.value && country ? label(country) + ' — ' + select.value : subject;
    const message = ['Здравствуйте! Хочу получить консультацию по визе.',topic,comment.value.trim(),client.value.trim(),phone.value.trim()].filter(Boolean).join('\n');
    location.assign(form.action + '?text=' + encodeURIComponent(message));
  };

})();
