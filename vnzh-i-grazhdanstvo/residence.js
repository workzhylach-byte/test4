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

  const detail = document.querySelector('#m-detail');
  const form = document.querySelector('#m-request');
  const topic = form.querySelector('.topic');
  const client = form.elements.client, phone = form.elements.phone;
  function choose(value) {
    topic.querySelector('span').textContent = value;
    topic.hidden = !value;
  }
  document.querySelectorAll('[data-open]').forEach(button => {
    button.onclick = () => {
      const id = button.dataset.open;
      detail.querySelectorAll('[data-info]').forEach(box => box.hidden = box.dataset.info !== id);
      document.querySelector('#m-heading').textContent = document.getElementById(id).querySelector('h3').textContent;
      detail.showModal();
    };
  });
  detail.querySelector('.dismiss').onclick = () => detail.close();
  detail.onclick = e => {
    const r = detail.getBoundingClientRect();
    if (e.target === detail && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) detail.close();
  };
  document.querySelectorAll('[data-request]').forEach(link => {
    link.onclick = () => {
      if (detail.open) detail.close();
      choose(link.dataset.request);
      client.focus({preventScroll:true});
    };
  });
  topic.querySelector('button').onclick = () => choose('');
  client.oninput = () => client.setCustomValidity('');
  phone.oninput = () => phone.setCustomValidity('');
  form.onsubmit = e => {
    e.preventDefault();
    const number = phone.value.trim(), digits = number.replace(/\D/g,'');
    client.setCustomValidity(client.value.trim() ? '' : 'Введите имя');
    phone.setCustomValidity(/^\+?[\d ().-]+$/.test(number) && digits.length >= 7 && digits.length <= 15 ? '' : 'Проверьте номер телефона');
    if (!form.reportValidity()) return;
    const text = ['Здравствуйте! Нужна консультация по переезду.',topic.querySelector('span').textContent,form.elements.message.value.trim(),client.value.trim(),number].filter(Boolean).join('\n');
    location.assign(form.action + '?text=' + encodeURIComponent(text));
  };

})();
