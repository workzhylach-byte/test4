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

  const dialog = document.querySelector('#post');
  document.querySelector('#leave').onclick = () => dialog.showModal();
  dialog.querySelector('.dismiss').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if(event.target === dialog && (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });

  const grid = document.querySelector('.stories-grid');
  const cards = [...grid.querySelectorAll('.story')];
  const toolbar = document.querySelector('.filters');
  const areas = [...toolbar.querySelectorAll('[data-area]')];
  const topic = toolbar.querySelector('#topic');
  const country = toolbar.querySelector('#country');
  const empty = grid.querySelector('.no-results');
  const pager = document.querySelector('.pager');
  const [prev, next] = pager.querySelectorAll('button');
  const small = matchMedia('(max-width: 660px)');
  const medium = matchMedia('(max-width: 980px)');
  const pageSize = () => small.matches ? 1 : medium.matches ? 2 : 3;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const region = place => !place ? '' : ['Япония','Китай'].includes(place) ? 'Азия' : 'Европа';
  let area = '', offset = 0, shown = cards;
  grid.classList.add('ready');
  toolbar.hidden = false;
  pager.hidden = false;
  function render(direction = 0) {
    const size = pageSize();
    const current = shown.slice(offset,offset+size);
    cards.forEach(card => {
      const i = current.indexOf(card);
      card.inert = i < 0;
      // Two tracks per card let short result sets sit in the center.
      const col = i < 0 ? 1 : size - current.length + 1 + i * 2;
      card.style.gridColumn = col + ' / span 2';
      card.getAnimations().forEach(a => a.cancel());
      if(i < 0 || !direction || motion.matches) return;
      card.animate([
        {opacity:0,transform:'translateX('+(direction*12)+'%) scale(.975)'},
        {opacity:1,transform:'none'}
      ],{duration:355,delay:i*46,fill:'backwards',easing:'cubic-bezier(.2,.8,.25,1)'});
    });
    empty.hidden = shown.length !== 0;
    prev.disabled = next.disabled = shown.length <= size;
    const start = offset + 1, last = offset + current.length;
    pager.querySelector('span').textContent = !shown.length ? 'Нет отзывов' :
      (last > start ? start+'–'+last : start)+' из '+shown.length;
  }
  function filter() {
    areas.forEach(button=>button.setAttribute('aria-pressed',button.dataset.area===area));
    offset = 0;
    shown = cards.filter(({dataset:d}) =>
      (!country.value || d.country === country.value) &&
      (!area || region(d.country) === area) &&
      (!topic.value || d.topics.split(' ').includes(topic.value)));
    render(1);
  }
  function move(dir) {
    const size = pageSize();
    if (shown.length <= size) return;
    const pages = Math.ceil(shown.length / size);
    offset = ((offset/size + dir + pages) % pages) * size;
    render(dir);
  }
  for(const button of areas) button.onclick = () => {
    area = button.dataset.area;
    country.value = '';
    if(!area) topic.value = '';
    filter();
  };
  country.onchange = () => {area=region(country.value);filter();};
  topic.onchange = filter;
  empty.querySelector('button').onclick = () => {
    areas[0].click();
    areas[0].focus({preventScroll:true});
  };
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  pager.onkeydown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      move(e.key === 'ArrowLeft' ? -1 : 1);
    }
  };
  let start;
  grid.onpointerdown = e => {
    if (!e.isPrimary || e.pointerType === 'mouse' || !empty.hidden) return;
    grid.setPointerCapture(e.pointerId);
    start = e;
  };
  grid.onpointercancel = () => { start = null; };
  grid.onpointerup = e => {
    if (!start || start.pointerId !== e.pointerId) return;
    const dx = e.clientX - start.clientX, dy = e.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(38,Math.abs(dy)*1.5)) move(dx<0 ? 1 : -1);
  };
  for (const query of [small,medium]) query.onchange = () => {
    offset -= offset % pageSize();
    render();
  };
  render();
})();
