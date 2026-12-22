(() => {
  const picker = document.querySelector('.team-picker');
  const managers = [...document.querySelectorAll('.managers article')];
  if (!picker || managers.length < 3) return;
  const mobile = matchMedia('(max-width:740px)');
  const faces = picker.querySelector('.team-faces');
  const dots = picker.querySelector('.team-dots');
  const ask = picker.querySelector('.team-ask');
  const hero = picker.closest('.v-hero');
  let current = 0;
  let profiles;

  // Имена, направления и обработчики вопросов берём из карточек ниже.
  function setup() {
    profiles = managers.map(card => {
      const name = card.querySelector('h3').textContent;
      const photo = document.createElement('button');
      photo.type = 'button';
      photo.setAttribute('aria-label', 'Выбрать менеджера — ' + name);
      const img = card.querySelector('img').cloneNode();
      img.loading = 'eager';
      img.alt = '';
      photo.append(img);
      faces.append(photo);
      const dot = document.createElement('span');
      dots.append(dot);
      return { name, photo, dot, region: card.querySelector('p').textContent, action: card.querySelector('[data-topic]') };
    });
    select(0);
  }

  function select(index) {
    const count = profiles.length;
    current = (index + count) % count;
    profiles.forEach(({photo,dot}, i) => {
      const distance = (i - current + count) % count;
      photo.className = ['current','next'][distance] || (distance === count - 1 ? 'previous' : 'away');
      photo.tabIndex = -1;
      photo.setAttribute('aria-hidden', distance === 1 || distance === count - 1 ? 'false' : 'true');
      dot.classList.toggle('selected', i === current);
    });
    const person = profiles[current];
    picker.querySelector('strong').textContent = person.name;
    picker.querySelector('.team-caption span').textContent = person.region;
    ask.setAttribute('aria-label', person.action.getAttribute('aria-label'));
  }
  function update() {
    if (mobile.matches && !profiles) setup();
    picker.hidden = !mobile.matches;
    hero.classList.toggle('with-portraits', mobile.matches);
  }

  picker.querySelector('.team-prev').onclick = () => select(current - 1);
  picker.querySelector('.team-next').onclick = () => select(current + 1);
  ask.onclick = () => profiles[current].action.click();
  picker.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    select(current + (e.key === 'ArrowRight' ? 1 : -1));
  });
  let start, swiped = false;
  faces.addEventListener('pointerdown', e => {
    if (!e.isPrimary) return;
    swiped = false;
    start = { x: e.clientX, y: e.clientY };
    faces.setPointerCapture(e.pointerId);
  });
  faces.addEventListener('pointercancel', () => { start = null; });
  faces.addEventListener('pointerup', e => {
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    start = null;
    swiped = Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy);
    if (swiped) select(current + (dx < 0 ? 1 : -1));
  });
  faces.addEventListener('click', e => {
    if (swiped && e.detail) return;
    const target = e.detail ? document.elementFromPoint(e.clientX, e.clientY) : e.target;
    const index = profiles.findIndex(p => p.photo.contains(target));
    if (index >= 0) select(index);
  });
  mobile.addEventListener('change', update);
  update();
})();
