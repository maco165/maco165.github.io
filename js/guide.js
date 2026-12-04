// Section guide on the right: lights the dot of the section in view and fills the line up to it.
(function () {
  'use strict';

  const links = Array.from(document.querySelectorAll('.guide-link'));
  const items = links.map((a) => a.closest('.guide-item'));
  const targets = links.map((a) => document.querySelector(a.dataset.guide));
  if (!links.length || targets.some((t) => !t)) return;

  // On a narrow screen: one button with the current section's name that opens the list of sections.
  const box = document.querySelector('.guide-mobile');
  const toggle = box && box.querySelector('.guide-toggle');
  const menu = box && box.querySelector('.guide-menu');
  const now = box && box.querySelector('.guide-now');
  const menuLinks = box ? Array.from(box.querySelectorAll('.guide-menu-link')) : [];

  const setOpen = (open) => {
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  };

  if (toggle) {
    toggle.addEventListener('click', () => setOpen(menu.hidden));
    menuLinks.forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('click', (e) => {
      if (!box.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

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
    menuLinks.forEach((a, k) => {
      if (k === i) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    if (now) now.textContent = links[i].querySelector('.guide-label').textContent;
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
