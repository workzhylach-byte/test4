(() => {
  const page = document.querySelector('.banking');
  const dialog = page.querySelector('dialog');
  const contact = page.querySelector('#consult');
  const descriptions = {
    kg: ['Кыргызстан', 'Расскажите, в каких странах вы будете пользоваться картой и в какой валюте планируете покупки. Сравним варианты банков Кыргызстана, уточним комиссии и выясним, нужен ли личный визит.'],
    tj: ['Таджикистан', 'Уточним, для чего вам нужна карта, как вы планируете пополнять счёт и где хотите получить карту. Проверим условия банков Таджикистана и подготовим список документов для выбранного банка.']
  };
  let country;
  for (const button of page.querySelectorAll('[data-country]')) {
    button.addEventListener('click', () => {
      const [name, text] = descriptions[button.dataset.country];
      country = name;
      dialog.querySelector('h2').textContent = 'Карта — ' + name;
      dialog.querySelector('p').textContent = text;
      dialog.showModal();
    });
  }
  function select(name) {
    contact.querySelector('h2').textContent = name ? 'Заявка на карту — ' + name : 'Оставьте заявку';
    contact.querySelector('[name="purpose"]').value = name || 'Иностранные банковские карты';
  }
  dialog.querySelector('.bc-close').onclick = () => dialog.close();
  dialog.querySelector('.bc-button').onclick = () => {
    dialog.close();
    select(country);
    contact.scrollIntoView({block:'center'});
    contact.querySelector('[name="name"]').focus({preventScroll:true});
  };
  page.querySelector('.bc-hero a').onclick = () => select('');
})();
