(() => {
  const panel = document.querySelector('.prep');
  const dialog = document.querySelector('#question');
  const output = panel.querySelector('output');
  const progress = panel.querySelector('progress');
  const boxes = Array.from(panel.querySelectorAll('input'));
  const summary = dialog.querySelector('.summary');
  const note = dialog.querySelector('textarea');
  const status = dialog.querySelector('.result');
  const [tg, wa, mail] = dialog.querySelectorAll('.channels a');
  const destinations = [tg.href, wa.href, mail.href];
  const service = document.querySelector('.v-hero [data-topic]').dataset.topic;
  const message = () => [summary.textContent, note.value.trim()].filter(Boolean).join('\n\n');
  function prepare() {
    const encoded = encodeURIComponent(message());
    tg.href = destinations[0] + '?text=' + encoded;
    wa.href = destinations[1] + '?text=' + encoded;
    mail.href = destinations[2] + '?subject=' + encodeURIComponent(service) + '&body=' + encoded;
    status.textContent = '';
  }
  function update() {
    const selected = boxes.filter(box => box.checked).map(box => box.parentElement.textContent.trim());
    progress.max = boxes.length;
    progress.value = selected.length;
    output.value = selected.length + ' / ' + boxes.length;
    summary.textContent = 'Здравствуйте! Меня интересует услуга «' + service + '».'
      + (selected.length ? '\n' + panel.dataset.summary + ':\n• ' + selected.join('\n• ') : '');
    prepare();
  }
  function open() {
    update();
    dialog.showModal();
  }
  document.querySelectorAll('main [data-topic], .prep .compose').forEach(button => button.addEventListener('click', open));
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
  dialog.querySelector('.copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message());
      status.textContent = 'Текст скопирован';
    } catch {
      const field = document.createElement('textarea');
      field.readOnly = true;
      field.setAttribute('aria-label', 'Текст для копирования');
      field.value = message();
      status.replaceChildren('Скопируйте текст вручную', field);
      field.select();
    }
  });
  note.addEventListener('input', prepare);
  panel.addEventListener('change', update);
  window.addEventListener('pageshow', update);
  update();
})();
