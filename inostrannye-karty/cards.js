const goals = document.querySelectorAll('.purposes input');
const notes = document.querySelectorAll('.suggestion > div');
const promptField = document.querySelector('#card-form textarea');
const chosen = document.querySelector('#chosen');

function syncPurpose() {
  goals.forEach((radio, index) => {
    notes[index].hidden = !radio.checked;
    if (radio.checked) {
      promptField.placeholder = notes[index].querySelector('h3').textContent;
      chosen.textContent = 'Иностранная карта ' + radio.value.toLowerCase() + '.';
    }
  });
}
goals.forEach(radio => radio.addEventListener('change', syncPurpose));
window.addEventListener('pageshow', syncPurpose);
syncPurpose();
