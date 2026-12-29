/* Общее меню. Все пути отсчитываются от каталога сайта, включая GitHub Pages. */
(() => {
  const root = new URL('../', document.currentScript.src);
  // В первом экране точка не нужна у заголовка и короткого подзаголовка.
  // Сохраняем вложенную разметку, сокращения и пунктуацию в обычном тексте.
  for (const title of document.querySelectorAll('main h1, main h1 .wide-title, main h1 + p')) {
    if (title.closest('.policy-intro') || /[.!?]\s+\S/.test(title.textContent.trim())) continue;
    let end = title;
    while (end.lastChild) end = end.lastChild;
    if (end.nodeType === Node.TEXT_NODE && /[а-яё]\.\s*$/u.test(end.data)) {
      end.data = end.data.trimEnd().slice(0,-1);
    }
  }
  const footer = document.querySelector('footer.footer');
  if (footer && !footer.querySelector('.foot-privacy')) {
    const policy = document.createElement('a');
    policy.href = new URL('privacy.html', root).href;
    policy.className = 'foot-privacy';
    policy.textContent = 'Политика конфиденциальности';
    footer.append(policy);
  }
  const nav = document.getElementById('nav');
  const drawer = document.getElementById('mm');
  const list = drawer.querySelector('.mm-nav > ul');
  const groups = [
    {
      path:'o-kompanii/',label:'О компании',all:'О компании',id:'company',
      items:[['Наша команда','komanda/']]
    },
    {
      path: 'vizy/', label: 'Визы', all: 'Все визы', id: 'visas',
      items: [
        ['Англия', 'angliya/', 'gb'], ['США', 'ssha/', 'us'],
        ['Франция', 'franciya-shengen/', 'fr'], ['Италия', 'italiya/', 'it'],
        ['Греция', 'greciya/', 'gr'], ['Австрия', 'avstriya/', 'at'],
        ['Канада', 'kanada/', 'ca'], ['Австралия', 'avstraliya/', 'au'],
        ['Япония', 'yaponiya/', 'jp'], ['Швейцария', 'shveytsariya/', 'ch'],
        ['Виза таланта во Францию', 'franciya/', 'fr'], ['Испания', 'ispaniya/', 'es']
      ]
    },
    {
      path: 'vnzh-i-grazhdanstvo/', label: 'ВНЖ и гражданство', all: 'Все программы', id: 'residence',
      items: [
        ['ВНЖ Испании', '../vizy/ispaniya/', 'es'], ['ВНЖ Кипра', '../vnzh/kipr/', 'cy'],
        ['ВНЖ Греции', '../vnzh/greciya/', 'gr'], ['ВНЖ Италии', '../vnzh/italiya/', 'it'],
        ['ВНЖ Франции · Talent', '../vizy/franciya/', 'fr'],
        ['Гражданство Греции', '../grazhdanstvo/greciya/', 'gr'], ['Репатриация в Израиль', '../repatriaciya/izrail/', 'il']
      ]
    }
  ];
  const url = path => new URL(path, root).href;
  const pagePath = path => path.replace(/\/index\.html$/, '/');
  const currentPath = pagePath(location.pathname);
  const link = (path, title) => {
    const a = document.createElement('a');
    a.href = url(path);
    a.textContent = title;
    a.className = 'site-link';
    if (currentPath === pagePath(a.pathname) && !a.hash) a.setAttribute('aria-current', 'page');
    return a;
  };
  const dropdowns = [];
  function groupMenu(group, mobile) {
    const section = document.createElement(mobile ? 'li' : 'div');
    section.className = mobile ? 'mm-item site-group' : 'site-group';
    const panel = document.createElement('div');
    panel.className = 'site-panel site-' + group.id;
    panel.id = (mobile ? 'mobile-' : 'desktop-') + group.id;
    panel.hidden = true;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'site-toggle';
    toggle.setAttribute('aria-controls', panel.id);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = group.label;
    toggle.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#i-chev"/></svg>');
    const all = link(group.path,group.all);
    if (all.hasAttribute('aria-current')) toggle.classList.add('active');
    all.classList.add('site-overview');
    const links = document.createElement('div');
    links.className = 'site-options';
    for (const [title, path, flag] of group.items) {
      const item = link(group.path + path,title);
      if (flag) {
        const badge = document.createElement('span');
        badge.setAttribute('aria-hidden','true');
        badge.className = 'site-flag';
        const sprite = flag === 'cy' ? 'assets/cyprus.svg' : 'vizy/flags.svg';
        badge.innerHTML = '<svg><use href="' + url(sprite + '#' + flag) + '"/></svg>';
        item.prepend(badge);
      }
      links.append(item);
    }
    panel.append(all,links);
    section.append(toggle,panel);
    dropdowns.push({section,toggle,panel,mobile});
    return section;
  }

  nav.setAttribute('aria-label','Главное меню');
  // На старых страницах меню встроено прямо в HTML.
  for (const item of [...nav.querySelectorAll('a'), ...list.querySelectorAll('a')]) {
    if (item.textContent.trim() === 'Отзывы') {
      (item.closest('.mm-item') || item).remove();
    } else if (item.textContent.trim() === 'Иностранные карты') {
      item.replaceWith(link('inostrannye-karty/', 'Иностранные карты'));
    }
  }
  for (const item of document.querySelectorAll('a[href$="otzyvy/"]')) {
    item.href = url('#reviews');
  }
  const home = link('', 'Главная');
  home.classList.add('site-home');
  const mobileHome = document.createElement('li');
  mobileHome.className = 'mm-item mm-row';
  mobileHome.append(home.cloneNode(true));
  for (const group of groups) {
    const top = [...nav.children].find(el => el.textContent.trim() === group.label);
    const row = [...list.querySelectorAll('.mm-row > a')].find(el => el.textContent.trim() === group.label);
    if (top) top.replaceWith(groupMenu(group,false));
    if (row) row.closest('li').replaceWith(groupMenu(group,true));
  }
  const services = {
    path: 'uslugi/', label: 'Услуги', all: 'Перечень наших услуг', id: 'services',
    items: [
      ['Визы', '../vizy/'],
      ['ВНЖ', '../vnzh-i-grazhdanstvo/#programs'],
      ['Гражданство Греции', '../grazhdanstvo/greciya/'],
      ['Иностранные карты', '../inostrannye-karty/']
    ]
  };
  nav.querySelector('#desktop-company')?.parentElement.before(groupMenu(services,false));
  list.querySelector('#mobile-company')?.parentElement.before(groupMenu(services,true));
  const consultation = document.querySelector('#services .cardlet[href="uslugi/"]');
  if (consultation) consultation.href = url('uslugi/konsultatsiya.html');
  const mobileEstimate = document.createElement('li');
  mobileEstimate.className = 'mm-item mm-row';
  mobileEstimate.append(link('raschet-stoimosti/', 'Расчёт стоимости'));
  list.querySelector('#mobile-company')?.parentElement.before(mobileEstimate);
  nav.prepend(home);
  list.prepend(mobileHome);

  // Почта и WhatsApp открывают черновик, но не подтверждают доставку.
  document.addEventListener('submit', event => {
    const form = event.target;
    if (!event.defaultPrevented || !form.matches('form.letter, #enquiry, #request, #m-request')) return;
    if (form.matches(':invalid') || form.querySelector('.request-next')) return;
    const next = link('spasibo.html', 'Уже отправили сообщение? Что дальше →');
    next.className = 'request-next';
    form.append(next);
    form.addEventListener('input', () => next.remove(), {once:true});
  });

  let opened = null;
  let hoverTimer;
  let pinned = false;
  function show(next = null, pin = false) {
    clearTimeout(hoverTimer);
    pinned = pin;
    if (opened === next) return;
    if (opened) {
      opened.toggle.setAttribute('aria-expanded','false');
      opened.panel.hidden = true;
    }
    opened = next;
    if (!next) return;
    next.toggle.setAttribute('aria-expanded','true');
    next.panel.hidden = false;
    if (next.mobile) next.toggle.scrollIntoView({block:'nearest'});
  }
  const mouse = matchMedia('(hover:hover) and (pointer:fine)');
  for (const group of dropdowns) {
    const {section,toggle,panel,mobile} = group;
    toggle.addEventListener('click', () => {
      if (opened === group && pinned) show();
      else show(group,true);
    });
    toggle.addEventListener('keydown', e => {
      if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      show(group,true);
      const items = panel.querySelectorAll('a');
      items[e.key === 'ArrowDown' ? 0 : items.length-1].focus();
    });
    panel.addEventListener('click', e => {
      if (!e.target.closest('a')) return;
      show();
    });
    if (mobile) continue;
    section.addEventListener('pointerenter', e => {
      if (!mouse.matches || e.pointerType !== 'mouse') return;
      clearTimeout(hoverTimer);
      if (opened !== group) hoverTimer = setTimeout(() => show(group),140);
    });
    section.addEventListener('pointerleave', () => {
      clearTimeout(hoverTimer);
      if (opened === group && !pinned && !panel.contains(document.activeElement))
        hoverTimer = setTimeout(() => show(),200);
    });
    section.addEventListener('focusout', e => {
      if (opened === group && e.relatedTarget && !section.contains(e.relatedTarget)) show();
    });
  }
  drawer.addEventListener('click', e => {
    if (e.target.closest('a.site-link')) document.getElementById('mmClose').click();
    if (!drawer.classList.contains('open')) show();
  });
  document.addEventListener('pointerdown', e => {
    if (opened?.mobile && drawer.contains(e.target)) return;
    if (!e.target.closest('.site-group')) show();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !opened) return;
    e.preventDefault();
    e.stopPropagation();
    const button = opened.toggle;
    show();
    button.focus({preventScroll:true});
  },true);
  matchMedia('(min-width:1200px)').addEventListener('change', () => show());
  window.addEventListener('pagehide', () => show());
})();
