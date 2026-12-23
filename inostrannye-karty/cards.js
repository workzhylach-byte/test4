(() => {
  const form = document.getElementById('card-form');
  const title = document.getElementById('consult-title');
  const details = document.querySelector('.bc-details');
  const notes = {
    'Кыргызстан': 'Сравним комиссии банков Кыргызстана и уточним, понадобится ли личный визит для получения карты.',
    'Таджикистан': 'Уточним, как можно пополнять карту банка Таджикистана и какие документы понадобятся для оформления.'
  };
  for (const link of document.querySelectorAll('main a[href="#consult"]')) {
    link.addEventListener('click', () => {
      const country = link.dataset.country;
      title.textContent = country ? 'Карта — ' + country : 'Оставьте заявку';
      details.textContent = notes[country] || '';
      details.hidden = !country;
      form.elements.purpose.value = country || form.elements.purpose.defaultValue;
    });
  }
})();
