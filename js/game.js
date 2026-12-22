// Mini game: click the hamster and the terminal in the hero turns into a pixel-art run.
// Jump over the candles, collect the sunflower seeds. Everything is drawn here; no image files.
(function () {
  'use strict';

  const row = document.querySelector('.hero-row');
  const terminal = document.querySelector('.terminal');
  const roam = document.querySelector('.hero-floor');
  const panel = document.querySelector('.game');
  const canvas = panel && panel.querySelector('.game-canvas');
  const ctx = canvas && canvas.getContext && canvas.getContext('2d');
  if (!ctx || !row || !terminal || !roam) return;

  const scoreEl = panel.querySelector('.game-score');
  const message = panel.querySelector('.game-message');
  const messageTitle = panel.querySelector('[data-game="title"]');
  const messageText = panel.querySelector('[data-game="text"]');
  const soundButton = panel.querySelector('.game-sound');

  // The game is drawn on a small canvas and shown at 3 times the size, so every dot is 3 px wide.
  const DOT = 3;
  const HEIGHT = 88;
  const GROUND = 74;
  const HAM_X = 14;
  const GRAVITY = 640;
  const JUMP = 212;
  const LOW_JUMP = 90;
  const SEED_POINTS = 10;
  const START_TEXT = 'スペースキーか、クリック・タップでスタート';
  const BEST_KEY = 'maco165.sfoi-run.best';

  const PALETTE = {
    W: '#F7F4EE', S: '#C9C4BE', D: '#D8D1C5', E: '#A89C95', e: '#D9BFB9',
    K: '#15171C', P: '#F6B3C0', F: '#EE95A6', G: '#F2C14E', g: '#A87A12',
    M: '#D9DEE8', m: '#AEB6C6',
  };
  const BODY = [
    '..............EEE.......',
    '.............EEeeE......',
    '.......SSSSSSWEeeEWW....',
    '.....SSSSSSSSSWEEWWWW...',
    '...SSSSSSSSSWWWWWWWWWW..',
    '..SSSSSSSSWWWWWWWWKKWWW.',
    '..SSSSSSWWWWWWWWWWKKWWW.',
    '.WWWWWWWWWWWWWWWWWWWWWPP',
    '.WWWWWWWWWWWWWWWWPPWWWWP',
    'WWWWWWWWWWWWWWWWWPPWWWW.',
    'WWWWWWWWWWWWWWWWWWWWWW..',
    '.DWWWWWWWWWWWWWWWWWWW...',
    '..DDDDDDDDDDDDDDDDDD....',
  ];
  const FEET = [
    ['....FFF........FFF......', '........................'],
    ['......FFF....FFF........', '........................'],
  ];
  const HAM_W = 24;
  const HAM_H = 14;
  const SEED = ['.GG.', 'GGgG', 'GgGG', 'GgGG', '.GG.'];
  const MOON = ['...MMMM.', '.MMMM...', '.MMM....', 'MMMM....', 'MMMM....', 'MMMMm...', '.MMMMm.M', '..MMMMM.'];

  function sprite(map, x, y) {
    for (let r = 0; r < map.length; r++) {
      for (let c = 0; c < map[r].length; c++) {
        const color = PALETTE[map[r][c]];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x + c, y + r, 1, 1);
      }
    }
  }

  let width = 180;
  let stars = [];
  let pebbles = [];
  let frame = 0;
  let last = 0;
  let clock = 0;
  let mode = 'ready'; // ready | play | over
  let overAt = 0;
  let inView = true;
  let g = null;
  let best = 0;
  try { best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch (e) { /* no storage: the best score lasts until the page is closed */ }
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  // --- Sound (off until the visitor turns it on) ---

  let sound = false;
  let audio = null;

  function beep(from, to, seconds) {
    if (!sound || !audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const t = audio.currentTime;
    osc.type = 'square';
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + seconds);
    gain.gain.setValueAtTime(0.04, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + seconds);
  }

  function toggleSound() {
    sound = !sound;
    if (sound) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!audio && Context) audio = new Context();
      if (audio) audio.resume();
    }
    soundButton.setAttribute('aria-pressed', String(sound));
    beep(520, 780, 0.09);
  }

  // --- Game ---

  const score = () => Math.floor(g.distance / 13) + g.seeds * SEED_POINTS;

  function reset() {
    g = { t: 0, y: 0, vy: 0, distance: 0, seeds: 0, candles: [], items: [], next: 1.3 };
  }

  function show(title, text) {
    messageTitle.textContent = title;
    messageTitle.hidden = !title;
    messageText.textContent = text;
    message.hidden = false;
  }

  function end() {
    mode = 'over';
    overAt = performance.now();
    g.items = g.items.filter((s) => s.y < 20);
    const s = score();
    const record = s > best;
    if (record) {
      best = s;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) { /* see above */ }
    }
    beep(300, 80, 0.3);
    show(record ? '新記録 ' + s + ' 点' : s + ' 点 (最高 ' + best + ' 点)', 'もう一度、同じ操作でスタート');
  }

  function press() {
    if (mode === 'play') {
      if (g.y > 0) return;
      g.vy = JUMP;
      beep(330, 620, 0.1);
    } else if (mode === 'ready' || performance.now() - overAt > 450) {
      reset();
      mode = 'play';
      message.hidden = true;
    }
  }

  // Letting go early makes a lower jump
  function release() {
    if (mode === 'play' && g.vy > LOW_JUMP) g.vy = LOW_JUMP;
  }

  function spawn(speed) {
    const count = g.t > 12 && Math.random() < 0.35 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      g.candles.push({ x: width + 6 + i * 7, w: 5, h: 8 + Math.floor(Math.random() * 8), wick: 3, up: Math.random() < 0.5 });
    }
    if (Math.random() < 0.6) {
      const high = Math.random() < 0.5;
      // Above the candle, or on the ground well after it
      g.items.push({ x: high ? width + 7 : width + 6 + speed * 0.5, y: high ? 34 : 7 });
    }
    g.next = 0.95 + Math.random() * 0.85;
  }

  function update(dt) {
    g.t += dt;
    const speed = Math.min(175, 84 + Math.min(width, 200) * 0.06 + g.t * 1.6);
    g.distance += speed * dt;
    g.next -= dt;
    if (g.next <= 0) spawn(speed);

    if (g.vy !== 0 || g.y > 0) {
      g.y += g.vy * dt;
      g.vy -= GRAVITY * dt;
      if (g.y <= 0) { g.y = 0; g.vy = 0; }
    }
    g.candles.forEach((c) => { c.x -= speed * dt; });
    g.items.forEach((s) => { s.x -= speed * dt; });

    // The body only: ears and nose do not count
    const left = HAM_X + 4;
    const right = HAM_X + HAM_W - 5;
    g.items = g.items.filter((s) => {
      if (s.x + 4 > left && s.x < right + 3 && s.y > g.y - 3 && s.y - 5 < g.y + HAM_H) {
        g.seeds += 1;
        beep(780, 1180, 0.08);
        return false;
      }
      return s.x > -8;
    });
    g.candles = g.candles.filter((c) => c.x > -10);
    if (g.candles.some((c) => c.x + c.w > left && c.x < right && g.y + 2 < c.h)) end();
  }

  function draw() {
    ctx.fillStyle = '#0F131B';
    ctx.fillRect(0, 0, width, HEIGHT);

    stars.forEach((s) => {
      if (!message.hidden && s.y > 22 && s.y < 44) return; // keep the message readable
      const x = Math.floor((((s.x - g.distance * 0.08) % width) + width) % width);
      const dim = !calm.matches && Math.sin(clock * s.rate + s.x) > 0.75;
      ctx.fillStyle = dim ? '#2A3341' : s.color;
      ctx.fillRect(x, s.y, s.size, s.size);
    });
    sprite(MOON, width - 20, 45);

    ctx.fillStyle = '#7CE38B';
    ctx.fillRect(0, GROUND, width, 1);
    ctx.fillStyle = '#25503A';
    ctx.fillRect(0, GROUND + 1, width, 1);
    ctx.fillStyle = '#55607A';
    pebbles.forEach((p) => {
      const x = Math.floor((((p.x - g.distance) % (width + 8)) + width + 8) % (width + 8)) - 4;
      ctx.fillRect(x, p.y, p.w, 1);
    });

    g.candles.forEach((c) => {
      const x = Math.floor(c.x);
      ctx.fillStyle = c.up ? '#26A69A' : '#EF5350';
      ctx.fillRect(x + 2, GROUND - c.h - c.wick, 1, c.wick);
      ctx.fillRect(x, GROUND - c.h, c.w, c.h);
    });
    g.items.forEach((s) => sprite(SEED, Math.floor(s.x), Math.floor(GROUND - s.y)));

    const step = mode === 'play' && g.y === 0 ? Math.floor(g.t * 10) % 2 : 0;
    sprite(BODY.concat(FEET[step]).slice(0, HAM_H), HAM_X, Math.round(GROUND - HAM_H - g.y));

    scoreEl.textContent = String(score()).padStart(5, '0');
  }

  function loop(now) {
    // A long gap (another tab, a slow frame) must not skip the hamster through a candle
    let dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    while (dt > 0 && mode === 'play' && inView) {
      const step = Math.min(dt, 1 / 120);
      update(step);
      dt -= step;
    }
    draw();
    frame = requestAnimationFrame(loop);
  }

  function resize() {
    width = Math.max(80, Math.ceil(panel.clientWidth / DOT));
    canvas.width = width;
    canvas.height = HEIGHT;
    canvas.style.width = width * DOT + 'px';
    canvas.style.height = HEIGHT * DOT + 'px';
    const pick = (n, make) => Array.from({ length: n }, make);
    stars = pick(Math.round(width / 4), () => ({
      x: Math.floor(Math.random() * width),
      y: Math.floor(Math.random() * (GROUND - 12)),
      size: Math.random() < 0.2 ? 2 : 1,
      rate: 0.6 + Math.random() * 1.4,
      color: Math.random() < 0.3 ? '#8B93A7' : '#55607A',
    }));
    pebbles = pick(Math.round(width / 9), () => ({
      x: Math.floor(Math.random() * (width + 8)),
      y: GROUND + 4 + Math.floor(Math.random() * 8),
      w: 1 + Math.floor(Math.random() * 3),
    }));
  }

  let opener = null;

  function open(e) {
    if (!panel.hidden) return;
    opener = e.currentTarget;
    // Beside the text the hero keeps its height, so the page below does not move
    row.style.minHeight = row.offsetHeight + 'px';
    terminal.hidden = true;
    panel.hidden = false;
    const beside = panel.getBoundingClientRect().left > row.getBoundingClientRect().left + 40;
    if (!beside) row.style.minHeight = '';
    roam.classList.add('is-playing');
    resize();
    reset();
    mode = 'ready';
    show('', START_TEXT);
    canvas.focus({ preventScroll: true });
    const box = panel.getBoundingClientRect();
    if (box.top < 72 || box.bottom > window.innerHeight) {
      panel.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    }
    last = performance.now();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(loop);
  }

  function close() {
    if (panel.hidden) return;
    cancelAnimationFrame(frame);
    mode = 'ready';
    panel.hidden = true;
    terminal.hidden = false;
    row.style.minHeight = '';
    roam.classList.remove('is-playing');
    if (opener) opener.focus({ preventScroll: true });
  }

  document.querySelectorAll('[data-game-open]').forEach((el) => el.addEventListener('click', open));
  panel.querySelector('.game-back').addEventListener('click', close);
  soundButton.addEventListener('click', toggleSound);

  let lastWidth = 0;
  window.addEventListener('resize', () => {
    if (panel.hidden || panel.clientWidth === lastWidth) return;
    lastWidth = panel.clientWidth;
    resize();
  });
  new IntersectionObserver((entries) => { inView = entries[entries.length - 1].isIntersecting; }).observe(panel);

  panel.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('button')) return;
    e.preventDefault();
    canvas.focus({ preventScroll: true });
    press();
  });
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);

  const isJump = (e) => e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter';
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (!isJump(e) || e.target.closest('button')) return;
    e.preventDefault();
    if (!e.repeat) press();
  });
  panel.addEventListener('keyup', (e) => { if (isJump(e)) release(); });
})();
