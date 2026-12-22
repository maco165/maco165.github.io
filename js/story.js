// Pixel story: Sfoi buys ANT at its listing, does not sell at the top, and loses it all in a made-up crash.
// Scenes advance by themselves and can be stepped by hand.
// draw(scene, t) depends only on the scene and its time, so every scene can be stopped or replayed.
(function () {
  'use strict';

  const root = document.querySelector('.story');
  const canvas = root && root.querySelector('.story-canvas');
  let ctx = canvas && canvas.getContext && canvas.getContext('2d');
  if (!ctx) return;

  const W = 200;
  const H = 120;
  canvas.width = W;
  canvas.height = H;

  const PALETTE = {
    W: '#F7F4EE', S: '#C9C4BE', D: '#D8D1C5', E: '#A89C95', e: '#D9BFB9', K: '#15171C',
    P: '#F6B3C0', F: '#EE95A6', G: '#F2C14E', g: '#A87A12', M: '#D9DEE8', m: '#AEB6C6', B: '#8CC8F0', R: '#C4525F',
  };
  const UP = '#26A69A';
  const DOWN = '#EF5350';

  // --- Sprites ---

  const SIDE = [
    '..............EEE.......', '.............EEeeE......', '.......SSSSSSWEeeEWW....', '.....SSSSSSSSSWEEWWWW...',
    '...SSSSSSSSSWWWWWWWWWW..', '..SSSSSSSSWWWWWWWWKKWWW.', '..SSSSSSWWWWWWWWWWKKWWW.', '.WWWWWWWWWWWWWWWWWWWWWPP',
    '.WWWWWWWWWWWWWWWWPPWWWWP', 'WWWWWWWWWWWWWWWWWPPWWWW.', 'WWWWWWWWWWWWWWWWWWWWWW..', '.DWWWWWWWWWWWWWWWWWWW...',
    '..DDDDDDDDDDDDDDDDDD....',
  ];
  const FEET = ['....FFF........FFF......', '......FFF....FFF........'];
  const SLEEP = SIDE.map((r, i) => (i === 5 ? '..SSSSSSSSWWWWWWWWWWWWW.' : i === 6 ? '..SSSSSSWWWWWWWWWKKKWWW.' : r));

  // Left half of the face; the right half is its mirror
  const HALF = [
    '...EEEE.......', '..EEeeEE......', '..EeeeEWWWWWSS', '..EeeWWWWWWWSS', '...EWWWWWWWWSS', '..WWWWWWWWWWWS',
    '.WWWWWWWWWWWWS', '.WWWWWWWWWWWWW', '.WWWWWKKWWWWWW', 'WWWWWKWKKWWWWW', 'WWWWWKKKKWWWWW', 'WWWWWKKKKWWWWW',
    'WWWWWWKKWWWWWW', 'WWPPWWWWWWWWWF', 'WPPPPWWWWWWKWK', 'WWPPWWWWWWWWKW', 'WWWWWWWWWWWWWW', 'WWWWWWWPPWWWWW',
    'WWWWWWWPPPWWWW', '.WWWWWWWPPWWWW', '.DWWWWWWWWWWWW', '..DDWWWWWWWWWW', '...DDDDDDDDDDD', '...FFFFF......',
  ];
  const face = (changes) => HALF.map((row, i) => {
    const r = changes[i] || row;
    return r + r.split('').reverse().join('');
  });
  const OPEN = { 14: 'WPPPPWWWWWWKKK', 15: 'WWPPWWWWWWWKRR', 16: 'WWWWWWWWWWWWKK' };
  const SHOUT = face(OPEN);
  const NO_EYES = {
    8: '.WWWWWWWWWWWWW', 9: 'WWWWWWWWWWWWWW', 10: 'WWWWWWWWWWWWWW', 11: 'WWWWWWWWWWWWWW', 12: 'WWWWWWWWWWWWWW',
  };
  // Sunflower seeds for eyes
  const GREEDY = face(Object.assign({}, OPEN, {
    8: '.WWWWWGGWWWWWW', 9: 'WWWWWGGgGWWWWW', 10: 'WWWWWGgGGWWWWW', 11: 'WWWWWGgGGWWWWW', 12: 'WWWWWWGGWWWWWW',
  }));
  const PANIC = face({
    7: '.WWWWKKKKWWWWW', 8: '.WWWKMMMMKWWWW', 9: 'WWWWKMMMMKWWWW', 10: 'WWWWKMMKMKWWWW', 11: 'WWWWKMMMMKWWWW', 12: 'WWWWWKKKKWWWWW',
    14: 'WPPPPWWWWWWKKK', 15: 'WWPPWWWWWWKRRR', 16: 'WWWWWWWWWWKRRR', 17: 'WWWWWWWPPWWKKK',
  });
  // Eyes shut, a tear on each cheek; the mouth is closed or chewing
  const TEARS = Object.assign({}, NO_EYES, {
    10: 'WWWWWKWWKWWWWW', 11: 'WWWWWWKKWWWWWW', 12: 'WWWWWBWWWWWWWW', 13: 'WWPPWBWWWWWWWF', 14: 'WPPPPBWWWWWWWW',
  });
  const SAD = face(Object.assign({}, TEARS, { 15: 'WWPPWWWWWWWWKK' }));
  const CHEW = face(Object.assign({}, TEARS, { 15: 'WWPPWWWWWWWWWK', 16: 'WWWWWWWWWWWWWK' }));

  const SEED = ['.GG.', 'GGgG', 'GgGG', 'GgGG', '.GG.'];
  const MOON = ['...MMMM.', '.MMMM...', '.MMM....', 'MMMM....', 'MMMM....', 'MMMMm...', '.MMMMm.M', '..MMMMM.'];
  const BELL = ['.....G.....', '....GGG....', '...GGGGG...', '..GGGGGgG..', '..GGGGGgG..', '..GGGGGgG..', '.GGGGGGGgG.', 'GGGGGGGGGgG', '....ggg....'];
  const DROP = ['.B.', 'BBB', 'BBB', '.B.'];

  const FONT = {
    0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'],
    3: ['###', '..#', '###', '..#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'],
    6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '..#', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
    9: ['###', '#.#', '###', '..#', '###'], '.': ['.', '.', '.', '.', '#'],
    A: ['###', '#.#', '###', '#.#', '#.#'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
    F: ['###', '#..', '##.', '#..', '#..'], I: ['###', '.#.', '.#.', '.#.', '###'],
    Z: ['###', '..#', '.#.', '#..', '###'],
  };

  // --- Drawing ---

  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  function sprite(map, x, y, k) {
    const size = k || 1;
    for (let r = 0; r < map.length; r++) {
      for (let c = 0; c < map[r].length; c++) {
        const color = PALETTE[map[r][c]];
        if (color) rect(Math.round(x) + c * size, Math.round(y) + r * size, size, size, color);
      }
    }
  }

  function text(s, x, y, k, color) {
    let at = x;
    s.split('').forEach((ch) => {
      const rows = FONT[ch];
      rows.forEach((row, r) => row.split('').forEach((d, c) => { if (d === '#') rect(at + c * k, y + r * k, k, k, color); }));
      at += (rows[0].length + 1) * k;
    });
  }

  // The same "random" numbers every time
  const noise = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const part = (t, from, to) => clamp((t - from) / (to - from));

  function stars(count, height, t) {
    for (let i = 0; i < count; i++) {
      const size = noise(i + 300) < 0.15 ? 2 : 1;
      const dim = Math.sin(t * (1 + noise(i)) + i) > 0.8;
      rect(noise(i + 1) * W, noise(i + 100) * height, size, size, dim ? '#2A3341' : noise(i + 200) < 0.4 ? '#8B93A7' : '#55607A');
    }
  }

  function burst(cx, cy, color, turn) {
    ctx.fillStyle = color;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + turn;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a - 0.1) * 240, cy + Math.sin(a - 0.1) * 240);
      ctx.lineTo(cx + Math.cos(a + 0.1) * 240, cy + Math.sin(a + 0.1) * 240);
      ctx.fill();
    }
  }

  const hop = (t, speed, height) => Math.abs(Math.sin(t * speed)) * height;

  // Open, high, low, close of ANT. From Dec 1 on only the closes are used; each bar starts at the close before it.
  const BARS = [
    [111.5, 115.1, 92.72, 97.17], [89.86, 92.56, 83.05, 88.91], [93.65, 94.24, 84.61, 87.64], [83.4, 83.49, 75.61, 81.91],
    [77.93, 85.92, 73.85, 82.79], [84.99, 93.39, 84.51, 91.88], [96.62, 109, 95.66, 106.45],
  ].concat([126, 115.68, 121.64, 129.22, 137.5, 155.07].map((close, i, all) => {
    const open = i ? all[i - 1] : 106.45;
    return [open, Math.max(open, close) + 1.5, Math.min(open, close) - 1.5, close];
  }));

  function bar(i, x, w, toY, grow) {
    const b = BARS[i];
    const close = b[0] + (b[3] - b[0]) * grow;
    const color = close >= b[0] ? UP : DOWN;
    const top = toY(Math.max(b[0], close));
    const bottom = toY(Math.min(b[0], close));
    if (grow > 0.9) rect(x + Math.floor(w / 2), toY(b[1]), 1, toY(b[2]) - toY(b[1]), color);
    rect(x, top, w, Math.max(2, bottom - top), color);
    return top;
  }

  // --- Scenes ---

  function listing(t) {
    rect(0, 0, W, H, '#141A28');
    rect(12, 14, 46, 46, '#2A3341');
    rect(14, 16, 42, 42, '#0B1020');
    for (let i = 0; i < 9; i++) rect(16 + noise(i + 7) * 38, 18 + noise(i + 60) * 36, 1, 1, '#8B93A7');
    sprite(MOON, 40, 20);
    rect(34, 16, 2, 42, '#2A3341');
    rect(14, 36, 42, 2, '#2A3341');

    rect(84, 20, 104, 64, '#2A3341');
    rect(87, 23, 98, 58, '#0A0E15');
    for (let y = 33; y < 80; y += 12) rect(89, y, 94, 1, '#1A2230');
    rect(130, 84, 12, 9, '#2A3341');
    rect(118, 92, 36, 3, '#2A3341');
    text('ANT', 91, 27, 2, '#E6EAF2');

    // The issue price as a flat line, then the jump to the first trade
    const wait = part(t, 0.2, 1.1);
    const jump = part(t, 1.2, 1.5);
    rect(92, 72, 46 * wait, 2, '#8B93A7');
    if (jump > 0) {
      rect(138, 72 - 32 * jump, 2, 32 * jump + 2, UP);
      rect(138, 72 - 32 * jump, 6 + 34 * part(t, 1.5, 2), 2, UP);
    }
    const ring = t > 1.1 ? Math.round(Math.sin(t * 22) * 2) : 0;
    sprite(BELL, 163 + ring, 10);
    if (ring) { rect(158, 13, 3, 1, '#F2C14E'); rect(177, 13, 3, 1, '#F2C14E'); }

    rect(0, 95, W, 25, '#5A4030');
    rect(0, 95, W, 2, '#7A5A42');
    [[84, 110, 40], [150, 103, 24], [62, 115, 20]].forEach((l) => rect(l[0], l[1], l[2], 1, '#4A3426'));
    const up = t > 1.3 ? hop(t - 1.3, 9, 6) : 0;
    sprite(SIDE.concat(FEET[0]), 40, 82 - up);
    text('11.19', 12, 101, 2, '#D9BFA0');
  }

  function buy(t) {
    rect(0, 0, W, H, '#F2C14E');
    burst(100, 62, '#FFE39A', Math.floor(t * 6) * 0.05);
    rect(0, 106, W, 14, '#141A28');
    const land = part(t, 0.35, 0.7);
    const pushed = land >= 1 ? 4 : 0;
    rect(62, 98, 76, 9, '#7A1F2C');
    rect(66, 90 + pushed, 68, 9 - pushed, DOWN);
    rect(68, 90 + pushed, 64, 2, '#FF9B98');
    const y = land < 1 ? -50 + land * land * 94 : 48 - hop(t - 0.7, 7, 4) * (t < 2.2 ? 1 : 0);
    sprite(SHOUT, 72, y - 2, 2);
    if (land >= 1 && t < 1.2) [[48, 86], [146, 86], [42, 98], [152, 98]].forEach((p) => rect(p[0], p[1], 6, 2, '#141A28'));
  }

  const BANDS = ['#2B2F55', '#4C3F6E', '#8A5478', '#D0736F', '#F2A067', '#F8CF85'];

  function sky() {
    BANDS.forEach((c, i) => rect(0, i * 18, W, i === 5 ? 40 : 18, c));
    for (let i = 1; i < 6; i++) for (let x = (i % 2) * 4; x < W; x += 8) rect(x, i * 18 - 1, 4, 1, BANDS[i]);
  }

  function surge(t) {
    sky();
    for (let i = 0; i < 16; i++) rect(noise(i + 5) * W, noise(i + 90) * 16, 1, 1, '#D9DEE8');
    // She climbs the bars from the bottom of Nov 25 to the record close of Dec 18
    const step = Math.min(8, t / 0.32);
    const at = Math.floor(step);
    const phase = step - at;
    const price = (i) => Math.max(BARS[i][0], BARS[i][3]);
    const now = price(4 + at);
    const next = price(4 + Math.min(8, at + 1));
    const eye = now + (next - now) * phase;
    const camera = Math.max(0, (eye - 92) * 1.25);
    const slide = step * 25;
    const toY = (p) => 96 - (p - 74) * 1.25 + camera;
    for (let i = 0; i < BARS.length; i++) bar(i, 60 + (i - 4) * 25 - slide * 0.72, 20, toY, 1);
    const x = 60 + step * 25 - slide * 0.72;
    sprite(SIDE.concat(FEET[at % 2]), x - 2, toY(eye) - 14 - Math.sin(phase * Math.PI) * 9);
    for (let i = 0; i < 12; i++) rect((noise(i) * W - t * 70 + 900) % W, 20 + noise(i + 50) * 80, 8, 1, '#FFE9C4');
    text(['11.25', '11.27', '11.30', '12.04', '12.07', '12.11', '12.15', '12.17', '12.18'][at], 12, 12, 2, '#F7F4EE');
  }

  // Marks the made-up part: nothing after the record close is taken from the real price
  function madeUp() {
    rect(10, 10, 20, 14, '#F2C14E');
    text('IF', 13, 12, 2, '#15171C');
  }

  function greed(t) {
    sky();
    // The top of the last bar, and the sell button nobody presses
    rect(22, 92, 76, 28, UP);
    rect(22, 92, 76, 2, '#5CC9BE');
    sprite(GREEDY, 32, 46 - hop(t, 5, 3), 2);
    rect(142, 106, 46, 14, '#7A5A10');
    rect(145, 100, 40, 7, Math.floor(t * 4) % 2 ? '#FFE39A' : '#F2C14E');
    if (Math.floor(t * 4) % 2) [[164, 90, 2, 6], [152, 93, 2, 4], [176, 93, 2, 4]].forEach((l) => rect(l[0], l[1], l[2], l[3], '#7A1F2C'));

    // The mountain of seeds in her head
    const grow = part(t, 0.4, 1.8);
    if (t > 0.3) {
      [[96, 50, 4], [104, 44, 6]].forEach((d) => rect(d[0], d[1], d[2], d[2], '#F7F4EE'));
      rect(114, 12, 74, 56, '#F7F4EE');
      rect(110, 18, 82, 44, '#F7F4EE');
      const rows = Math.floor(grow * 9);
      for (let row = 0; row < rows; row++) {
        const half = (8 - row) * 4;
        for (let x = -half; x <= half; x += 5) sprite(SEED, 149 + x, 56 - row * 4);
      }
    }
  }

  function plunge(t) {
    const drop = Math.max(0, t - 0.7);
    rect(0, 0, W, H, drop ? '#2A0F16' : '#8A5478');
    if (!drop) sky();
    const shake = Math.floor(t * 20) % 2 ? 1 : -1;
    // Everything the camera leaves behind rushes upwards
    const run = drop * 260;
    if (drop) {
      for (let i = 0; i < 40; i++) {
        const y = (((noise(i + 11) * 160 - run * (0.8 + noise(i) * 0.8)) % 160) + 160) % 160 - 20;
        rect(noise(i + 60) * W, y, 1, 14, '#5A1F2C');
      }
    }
    const top = drop ? Math.max(-10, 60 - run) : 60;
    rect(76 + (drop ? shake : 0), top, 48, H + 20, drop ? DOWN : UP);
    rect(76 + (drop ? shake : 0), top, 3, H + 20, drop ? '#FF9B98' : '#5CC9BE');
    if (!drop) {
      const crack = part(t, 0.25, 0.65);
      if (crack) [[98, 60, 3, 8], [94, 68, 3, 8], [100, 76, 3, 9], [96, 85, 3, 9]].forEach((c, i) => { if (crack * 4 > i) rect(c[0], c[1], c[2], c[3], '#15171C'); });
    }
    if (drop) {
      for (let i = 0; i < 16; i++) {
        const y = 100 - ((drop * (50 + noise(i) * 60) + noise(i + 5) * 120) % 130);
        sprite(SEED, 24 + noise(i + 33) * 150, y);
      }
    }
    const fall = drop ? 38 + Math.sin(drop * 9) * 4 : 12;
    sprite(PANIC, 72 + shake, fall, 2);
    madeUp();
  }

  function bottom(t) {
    rect(0, 0, W, H, '#10131A');
    for (let i = 0; i < 50; i++) {
      rect(noise(i) * W, ((noise(i + 40) * 130 + t * (70 + noise(i + 80) * 40)) % 130) - 8, 1, 6, '#2A3550');
    }
    // What is left of the chart: one long fall, then nothing
    const line = part(t, 0, 0.9);
    rect(150, 14, 3, 84 * line, DOWN);
    rect(153, 96, 47 * part(t, 0.9, 1.6), 2, DOWN);
    rect(0, 104, W, 16, '#1B2130');
    rect(0, 104, W, 1, '#55607A');
    // The crater and the broken bar
    rect(46, 104, 78, 4, '#10131A');
    rect(54, 108, 62, 3, '#10131A');
    [[30, 97, 10, 7], [42, 101, 5, 3], [120, 95, 12, 9], [134, 100, 6, 4], [18, 101, 6, 3]].forEach((b) => rect(b[0], b[1], b[2], b[3], DOWN));
    const sob = Math.floor(t * 3) % 2;
    sprite(SLEEP, 72, 97 + sob);
    sprite(DROP, 89, 102 + ((t * 8) % 6));
    if (t < 0.8) for (let i = 0; i < 10; i++) rect(84 + Math.cos(i) * (14 + t * 50), 100 - Math.abs(Math.sin(i)) * (8 + t * 26), 3, 3, '#55607A');
    madeUp();
  }

  function lastSeed(t) {
    rect(0, 0, W, H, '#0F131B');
    stars(44, 90, t);
    sprite(MOON, 160, 14, 2);
    rect(0, 104, W, 16, '#141A28');
    rect(0, 104, W, 1, '#55607A');
    const chewing = t > 1.6;
    const bite = chewing ? Math.floor(t * 6) % 2 : 0;
    sprite(bite ? CHEW : SAD, 72, 57, 2);
    // The one seed she has left, smaller after every bite
    const left = chewing ? Math.max(1, 5 - Math.floor((t - 1.6) * 1.8)) : 5;
    sprite(SEED.slice(5 - left), 96, 93 + (5 - left) * 2, 2);
    [[88, 95], [104, 95]].forEach((h) => rect(h[0], h[1], 8, 6, '#F6B3C0'));
    if (chewing) [[82, 100], [116, 99], [110, 102]].forEach((c, i) => { if ((Math.floor(t * 6) + i) % 3 === 0) rect(c[0], c[1], 2, 1, '#A87A12'); });
    madeUp();
  }

  // say: the cry, from: when it appears, x and y: where the bubble sits (percent of the picture)
  const SCENES = [
    { draw: listing, seconds: 3.6, say: 'キュ？', from: 1.3, x: 28, y: 56, label: '11 月 19 日、上場の日。画面の線が一気に跳ね上がり、Sfoi が目を覚ます' },
    { draw: buy, seconds: 2.6, say: 'キュッ!', from: 0.7, x: 50, y: 14, big: true, label: 'Sfoi が買いのボタンに飛び乗る' },
    { draw: surge, seconds: 4.2, say: 'キュキュキュッ!', from: 0.5, x: 68, y: 14, label: '12 月 18 日の最高値まで、伸びていくローソク足を Sfoi が駆け上がる' },
    { draw: greed, seconds: 3.6, say: 'キュフフ……', from: 0.8, x: 30, y: 24, label: '目が種になった Sfoi。種の山を思い浮かべ、光る売りのボタンを押さない' },
    { draw: plunge, seconds: 3.4, say: 'ギュアアアッ!!', from: 0.8, x: 50, y: 12, big: true, label: 'もしもの話。足もとのローソク足が割れて真っ赤になり、Sfoi がまっさかさまに落ちていく' },
    { draw: bottom, seconds: 4, say: 'キュ……', from: 1.4, x: 42, y: 68, label: 'もしもの話。雨の底で、折れたローソク足のそばに Sfoi が倒れている' },
    { draw: lastSeed, seconds: 4.8, say: 'ポリ……ポリ……', from: 1.7, x: 50, y: 34, label: 'もしもの話。夜空の下、残った 1 粒の種を泣きながらかじる' },
  ];

  // --- Player ---

  const bubble = root.querySelector('.story-say');
  const status = root.querySelector('.story-status');
  const count = root.querySelector('.story-count');
  const playButton = root.querySelector('.story-play');
  const dots = root.querySelector('.story-dots');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  let scene = 0;
  let time = 0;
  let playing = false;
  let inView = false;
  let frame = 0;
  let last = 0;

  const marks = SCENES.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'story-dot';
    b.setAttribute('aria-label', (i + 1) + ' コマ目');
    b.appendChild(document.createElement('span'));
    b.addEventListener('click', () => step(i));
    dots.appendChild(b);
    return b;
  });

  function render() {
    const s = SCENES[scene];
    // With reduced motion each scene is a still picture, taken near its end
    const t = calm.matches && !playing ? s.seconds - 0.6 : time;
    ctx.clearRect(0, 0, W, H);
    s.draw(t);
    bubble.hidden = t < s.from;
    marks.forEach((m, i) => { m.firstChild.style.width = (i < scene ? 100 : i > scene ? 0 : clamp(t / s.seconds) * 100) + '%'; });
  }

  function enter(i) {
    scene = (i + SCENES.length) % SCENES.length;
    time = 0;
    const s = SCENES[scene];
    bubble.textContent = s.say;
    bubble.style.left = s.x + '%';
    bubble.style.top = s.y + '%';
    bubble.classList.toggle('is-big', !!s.big);
    canvas.setAttribute('aria-label', (scene + 1) + ' コマ目: ' + s.label + '。鳴き声「' + s.say + '」');
    count.textContent = (scene + 1) + ' / ' + SCENES.length;
    marks.forEach((m, k) => { if (k === scene) m.setAttribute('aria-current', 'true'); else m.removeAttribute('aria-current'); });
    render();
  }

  function setPlaying(on) {
    playing = on;
    playButton.setAttribute('aria-label', on ? '止める' : '自動で進める');
    playButton.classList.toggle('is-playing', on);
    wake();
  }

  // Stepping by hand stops the automatic advance; the scene itself still moves
  function step(i) {
    enter(i);
    setPlaying(false);
    status.textContent = canvas.getAttribute('aria-label');
  }

  function loop(now) {
    frame = 0;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const s = SCENES[scene];
    time += dt;
    if (time >= s.seconds) {
      if (playing) enter(scene + 1);
      else time = s.seconds;
    }
    render();
    if (playing || time < s.seconds) wake(true);
  }

  function wake(running) {
    if (frame || !inView || (calm.matches && !playing)) return;
    if (!running) last = performance.now();
    frame = requestAnimationFrame(loop);
  }

  root.querySelector('.story-prev').addEventListener('click', () => step(scene - 1));
  root.querySelector('.story-next').addEventListener('click', () => step(scene + 1));
  playButton.addEventListener('click', () => setPlaying(!playing));
  root.querySelector('.story-stage').addEventListener('click', () => step(scene + 1));
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    step(scene + (e.key === 'ArrowRight' ? 1 : -1));
  });
  new IntersectionObserver((entries) => {
    inView = entries[entries.length - 1].isIntersecting;
    if (inView) wake();
    else { cancelAnimationFrame(frame); frame = 0; }
  }, { threshold: 0.3 }).observe(canvas);

  // Closed at first: the play button opens the player and starts it, and the same button closes it
  const frameBox = root.querySelector('.story-frame');
  const opener = root.querySelector('.story-open');
  opener.addEventListener('click', () => {
    const open = frameBox.hidden;
    frameBox.hidden = !open;
    opener.setAttribute('aria-expanded', String(open));
    enter(0);
    setPlaying(open);
    if (open && frameBox.getBoundingClientRect().bottom > window.innerHeight) {
      root.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    }
  });

  // Her face on the button
  const thumb = root.querySelector('.story-thumb').getContext('2d');
  const screen = ctx;
  ctx = thumb;
  rect(0, 0, 36, 30, '#F2C14E');
  sprite(SHOUT, 4, 5);
  ctx = screen;

  enter(0);
})();
