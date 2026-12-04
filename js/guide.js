// Section guide on the right: lights the dot of the section in view and fills the line up to it.
(function () {
  'use strict';

  const links = Array.from(document.querySelectorAll('.guide-link'));
  const items = links.map((a) => a.closest('.guide-item'));
  const targets = links.map((a) => document.querySelector(a.dataset.guide));
  if (!links.length || targets.some((t) => !t)) return;

  let current = -1;

  const pick = () => {
    // The last section whose top has passed 40% of the window; the last one once the page is scrolled to the end.
    const line = window.innerHeight * 0.4;
    let i = 0;
    targets.forEach((t, k) => {
      if (t.getBoundingClientRect().top <= line) i = k;
    });
    const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    return end ? targets.length - 1 : i;
  };

  const update = () => {
    const i = pick();
    if (i === current) return;
    current = i;
    links.forEach((a, k) => {
      if (k === i) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
      items[k].classList.toggle('is-passed', k <= i);
    });
  };

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
