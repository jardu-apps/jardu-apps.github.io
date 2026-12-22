// Live Nixie clock built from the same image layers and geometry as the Nixie Clock app (NixieGeometries.V2).
// Shows the visitor's local time. Nothing is stored or sent.
(() => {
  const stage = document.getElementById('clock');
  const themes = document.getElementById('themes');
  const palette = document.getElementById('palette');
  if (!stage) return;

  // ---- Geometry (base-image pixels, copied from the app) ------------------------------------
  const G = {
    baseW: 2400, baseH: 480, socketY: 172, baseFrontY: 440,
    tubeW: 388, tubeH: 776, mountY: 1118, canvasH: 1200,
    sockets: [327, 680, 1030, 1380, 1730, 2083],
    colons: [855, 1545], colonY: 344, colonDot: 18, colonGap: 66,
    lamps: [1112, 1202, 1292], lampY: 344, lampR: 17,
    underH: 400, floorH: 300,
  };
  const ASPECT = 0.78;            // stage height = width × 0.78 (Home stage in the app)
  const PAD = 2.5;                // side padding, % of the stage width
  const W = 100 - 2 * PAD;        // clock width, % of the stage width
  const s = W / G.baseW;          // % of stage width per base pixel
  const stageH = 100 * ASPECT;    // in the same units
  const overhang = G.tubeH * G.mountY / G.canvasH - G.socketY;  // tubes rise this far above the base
  const baseFront = stageH * 0.86;                              // base front edge sits on the table here
  const clockTop = baseFront - s * (overhang + G.baseFrontY);
  const baseTop = clockTop + s * overhang;

  const X = v => v + '%';
  const Y = v => (v / stageH * 100) + '%';
  const place = (el, l, t, w, h) => {
    el.style.left = X(l); el.style.top = Y(t); el.style.width = X(w); el.style.height = Y(h);
    return el;
  };
  const div = cls => { const d = document.createElement('div'); d.className = cls; return d; };
  const img = (cls, src) => {
    const i = document.createElement('img');
    i.className = cls; i.src = src; i.alt = ''; i.decoding = 'async';
    return i;
  };
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (name, attrs) => {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };

  // Colour stops that follow the theme colour; alpha is fixed per stop.
  const tinted = [];
  const stop = (offset, alpha, fixed) => {
    const st = svgEl('stop', { offset });
    if (fixed) st.setAttribute('stop-color', fixed); else tinted.push(st);
    st.setAttribute('stop-opacity', alpha);
    return st;
  };
  const defs = document.getElementById('clock-defs');
  const gradient = (id, stops) => {
    const g = svgEl('radialGradient', { id });
    stops.forEach(x => g.append(x));
    defs.append(g);
  };
  // softEllipse(): colour → 45 % alpha at .45 → transparent.
  const soft = (id, a) => gradient(id, [stop(0, a), stop(.45, a * .45), stop(1, 0)]);
  soft('g-pool-table', .22);
  soft('g-pool-plate', .30);
  gradient('g-lamp-glow', [stop(0, .5), stop(1, 0)]);
  gradient('g-colon-glow', [stop(0, .45), stop(1, 0)]);
  gradient('g-colon-core', [stop(0, 1, '#fff1dc'), stop(.5, 1), stop(1, .6)]);

  // One SVG layer in base-pixel coordinates (origin = top-left of the base image).
  const layer = (top, bottom, plus) => {
    const svg = svgEl('svg', { viewBox: `0 ${top} ${G.baseW} ${bottom - top}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    svg.setAttribute('class', 'layer' + (plus ? ' plus' : ''));
    place(svg, PAD, baseTop + s * top, W, s * (bottom - top));
    return svg;
  };
  const ellipse = (svg, fill, cx, cy, rx, ry) => svg.append(svgEl('ellipse', { cx, cy, rx, ry, fill: `url(#${fill})` }));
  const circle = (svg, fill, cx, cy, r, opacity) => {
    const c = svgEl('circle', { cx, cy, r, fill });
    if (opacity != null) c.setAttribute('fill-opacity', opacity);
    svg.append(c);
    return c;
  };

  const box = div('clock-box');

  // 1. Light pool on the table under the clock (neutral-white assets tinted with the theme colour).
  box.append(place(div('tint under'), PAD, baseTop + s * G.baseH * .80, W, s * G.underH));
  box.append(place(div('tint floor'), PAD, baseTop + s * G.baseH * .95, W, s * G.floorH));

  // 1b. Warm pool on the table in front of each tube.
  const tableSvg = layer(G.baseH * .93 - G.tubeW * .2, G.baseH * .93 + G.tubeW * .2, true);
  G.sockets.forEach(x => ellipse(tableSvg, 'g-pool-table', x, G.baseH * .93, G.tubeW * .95, G.tubeW * .16));
  box.append(tableSvg);

  // 2. Metal base.
  box.append(place(img('clock-base', 'assets/img/nixie-base.webp'), PAD, baseTop, W, s * G.baseH));

  // 2b. Light falling onto the top plate, 3. indicator lamps on the front face.
  const plateSvg = layer(0, G.baseH, true);
  G.sockets.forEach(x => ellipse(plateSvg, 'g-pool-plate', x, G.socketY, G.tubeW * .70, G.tubeW * .18));
  box.append(plateSvg);
  const lampSvg = layer(0, G.baseH, false);
  const lampCores = [];
  G.lamps.forEach(x => {
    circle(lampSvg, 'url(#g-lamp-glow)', x, G.lampY, G.lampR * 3.5);
    lampCores.push(circle(lampSvg, 'currentColor', x, G.lampY, G.lampR));
    circle(lampSvg, '#fff', x, G.lampY, G.lampR * .4, .6);
  });
  box.append(lampSvg);

  // 4. Tubes: halo → glass → digits (cross-faded like the app's AnimatedContent).
  const tubeW = s * G.tubeW;
  const tubes = G.sockets.map(x => {
    const t = place(div('tube'), PAD + s * x - tubeW / 2, clockTop, tubeW, s * G.tubeH);
    t.append(div('tint halo'), img('glass', 'assets/img/nixie-tube.webp'));
    const digits = Array.from({ length: 10 }, (_, d) => img('digit', `assets/img/nixie-digit-${d}.webp`));
    t.append(...digits);
    box.append(t);
    return { digits, shown: -1 };
  });

  // 5. Colon lamps (INS-1 style neon dots).
  const colonSvg = layer(G.colonY - 120, G.colonY + 120, false);
  G.colons.forEach(x => {
    const r = G.colonDot / 2;
    [-1, 1].forEach(side => {
      const cy = G.colonY + side * G.colonGap / 2;
      circle(colonSvg, 'url(#g-colon-glow)', x, cy, r * 3.2);
      circle(colonSvg, 'url(#g-colon-core)', x, cy, r);
      circle(colonSvg, '#fff', x - r * .35, cy - r * .35, r * .28, .35);
    });
  });
  box.append(colonSvg);

  stage.append(box);

  // ---- Room lights: wall glow behind the tube row and a spill on the table -----------------------
  const tubeRowY = clockTop + s * overhang * .55;
  const wall = stage.querySelector('.wall');
  const spill = stage.querySelector('.spill');
  place(wall, 50 - 62, tubeRowY - 30, 124, 60);
  place(spill, 50 - 58, baseFront - 7, 116, 14);

  // ---- Theme colour ------------------------------------------------------------------------------
  const CLASSIC = '#ff8a00';
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const cathode = document.getElementById('cathode-m');
  const room = document.getElementById('room-m');

  // Same matrix as cathodeFilter() in the app: keeps the luminance structure, recolours the light.
  const cathodeMatrix = hex => {
    const k = 1.75, lr = .30 * k, lg = .59 * k, lb = .11 * k;
    const [r, g, b] = rgb(hex).map(c => .8 * c + .2);
    return [lr * r, lg * r, lb * r, 0, 0, lr * g, lg * g, lb * g, 0, 0, lr * b, lg * b, lb * b, 0, 0, 0, 0, 0, 1, 0];
  };
  // Same as roomColorFilter(): saturation .22, then a gentle tint towards the theme colour.
  const roomMatrix = hex => {
    const sat = .22, R = .213, Gc = .715, B = .072, inv = 1 - sat;
    const S = [
      [R * inv + sat, Gc * inv, B * inv],
      [R * inv, Gc * inv + sat, B * inv],
      [R * inv, Gc * inv, B * inv + sat],
    ];
    const d = rgb(hex).map(c => .80 + .20 * c);
    const m = [];
    S.forEach(row => m.push(row[0] * d[0], row[1] * d[1], row[2] * d[2], 0, 0));
    m.push(0, 0, 0, 1, 0);
    return m;
  };

  const setColor = hex => {
    stage.style.setProperty('--c', hex);
    stage.style.color = hex;
    tinted.forEach(st => st.setAttribute('stop-color', hex));
    const classic = hex.toLowerCase() === CLASSIC;
    stage.classList.toggle('recolor', !classic);
    if (!classic) {
      cathode.setAttribute('values', cathodeMatrix(hex).join(' '));
      room.setAttribute('values', roomMatrix(hex).join(' '));
    }
  };

  // ---- Time ----------------------------------------------------------------------------------------
  const tick = () => {
    const now = new Date();
    const time = [now.getHours(), now.getMinutes(), now.getSeconds()].map(n => String(n).padStart(2, '0')).join('');
    tubes.forEach((t, i) => {
      const d = +time[i];
      if (d === t.shown) return;
      if (t.shown >= 0) t.digits[t.shown].classList.remove('on');
      t.digits[d].classList.add('on');
      t.shown = d;
    });
    setTimeout(tick, 1000 - now.getMilliseconds());
  };
  tick();

  // ---- Theme picker ----------------------------------------------------------------------------------
  const THEMES = { classic: CLASSIC, teal: '#3fe0c8', mono: '#ffe0b0' };
  let custom = '#35c8ff';
  if (palette) {
    palette.querySelectorAll('input').forEach(i => {
      i.nextElementSibling.style.backgroundColor = i.value;
    });
  }
  const apply = () => {
    const theme = themes.querySelector('input[name=theme]:checked').value;
    if (palette) palette.hidden = theme !== 'custom';
    setColor(theme === 'custom' ? custom : THEMES[theme]);
  };
  themes.hidden = false;
  themes.addEventListener('change', apply);
  if (palette) palette.addEventListener('change', e => { custom = e.target.value; apply(); });
  apply();

  // Fade the clock in once its image layers have loaded, so it never shows half-built.
  const loaded = [...box.querySelectorAll('img')].map(i => i.complete ? null :
    new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }));
  const reveal = () => stage.classList.add('ready');
  Promise.race([Promise.all(loaded), new Promise(r => setTimeout(r, 4000))]).then(reveal);
})();
