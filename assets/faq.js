// Общая анимация раздела «Частые вопросы». Без неё работает обычный <details>.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const item of document.querySelectorAll('#faq details')) {
    const summary = item.querySelector('summary');
    let motion;
    function settle() {
      item.open = !item.classList.contains('closing');
      item.classList.remove('closing');
      motion.onfinish = null;
      motion.cancel();
      motion = null;
    }
    summary.addEventListener('click', event => {
      if (!item.animate || (reduced.matches && !motion)) return;
      event.preventDefault();
      if (motion) {
        item.classList.toggle('closing');
        // reverse() на нулевом кадре перематывает анимацию в конец.
        if (reduced.matches || (!motion.currentTime && motion.playbackRate > 0)) settle();
        else motion.reverse();
        return;
      }

      // Оставляем ответ в потоке до конца сворачивания.
      const closing = item.open;
      item.open = true;
      item.classList.toggle('closing', closing);
      const full = item.getBoundingClientRect().height;
      const folded = summary.getBoundingClientRect().bottom - item.getBoundingClientRect().top;
      motion = item.animate(
        [{height: folded + 'px'}, {height: full + 'px'}],
        {duration: 260, easing: 'ease-in-out', fill: 'both', direction: closing ? 'reverse' : 'normal'}
      );
      motion.onfinish = settle;
    });
  }
})();
