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
  const dialog = document.querySelector('dialog');
  const options = document.getElementById('options');
  const tip = document.getElementById('tip');
  const form = document.getElementById('request');
  const [client, phone] = form.querySelectorAll('input');
  const comment = form.querySelector('textarea');
  const hints = [
    [/учеб|студенч/i, 'Укажите учебное заведение, дату начала занятий и продолжительность курса.'],
    [/рабоч/i, 'Расскажите о вашей специальности и о том, есть ли предложение от работодателя.'],
    [/талант/i, 'Опишите сферу вашей деятельности и профессиональные достижения.'],
    [/семьи/i, 'Уточните, к кому из родственников вы планируете переехать.'],
    [/делов|бизнес/i, 'Сообщите даты деловой поездки и есть ли приглашение от принимающей стороны.'],
    [/турист|гостев/i, 'Укажите примерные даты поездки, маршрут и количество путешественников.']
  ];
  let country, visa, previousPrefix = '';
  document.querySelectorAll('.destination').forEach(card => {
    card.querySelector('.details').onclick = () => {
      country = card.querySelector('h3').textContent;
      document.getElementById('country-title').textContent = country;
      options.replaceChildren();
      for (const item of card.querySelectorAll('li')) {
        const button = document.createElement('button');
        button.textContent = item.textContent.trim();
        button.onclick = () => {
          for (const option of options.children) option.setAttribute('aria-pressed', option === button);
          visa = button.textContent;
          tip.textContent = hints.find(([pattern]) => pattern.test(visa))?.[1]
            || 'Опишите цель поездки и сколько времени хотите провести в стране.';
        };
        options.append(button);
      }
      options.firstChild.click();
      dialog.showModal();
    };
  });
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.querySelector('a').onclick = () => {
    dialog.close();
    const note = comment.value.startsWith(previousPrefix)
      ? comment.value.slice(previousPrefix.length) : comment.value;
    previousPrefix = country + ' — ' + visa + '. ';
    comment.value = previousPrefix + note;
    client.focus({preventScroll:true});
  };

  phone.oninput = () => phone.setCustomValidity('');
  client.oninput = () => client.setCustomValidity('');
  form.onsubmit = event => {
    event.preventDefault();
    client.setCustomValidity(client.value.trim() ? '' : 'Введите имя');
    const digits = phone.value.replace(/\D/g,'');
    phone.setCustomValidity(/^[+\d ().-]+$/.test(phone.value) && digits.length >= 7 && digits.length <= 15
      ? '' : 'Проверьте номер телефона');
    if (!form.reportValidity()) return;
    const message = ['Здравствуйте! Хочу получить консультацию по визе.',
      comment.value.trim(), client.value.trim(), phone.value.trim()].filter(Boolean).join('\n');
    window.location.assign(form.action + '?text=' + encodeURIComponent(message));
  };
})();
