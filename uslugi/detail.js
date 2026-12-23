// Список для самопроверки. Ответы не входят в заявку и не сохраняются на сервере.
(() => {
  const panel = document.querySelector('.prep');
  const progress = panel.querySelector('progress');
  const output = panel.querySelector('output');
  const boxes = Array.from(panel.querySelectorAll('input[type="checkbox"]'));
  function update() {
    const checked = boxes.filter(box => box.checked).length;
    progress.max = boxes.length;
    progress.value = checked;
    output.value = checked + ' / ' + boxes.length;
  }
  panel.addEventListener('change', update);
  window.addEventListener('pageshow', update);
  update();
})();
