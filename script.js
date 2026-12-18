// Live Nixie clock: shows the visitor's local time. Nothing is stored or sent.
(() => {
  const DIGITS = [
    'M20 5C10 5 6 18 6 35S10 65 20 65 34 52 34 35 30 5 20 5Z',
    'M20 5V65',
    'M7 20C7 10 13 5 20 5S33 11 33 20C33 32 7 48 7 65H33',
    'M8 5H32L18 29C28 29 34 36 34 46S28 65 20 65 7 60 6 52',
    'M27 65V5L6 47H35',
    'M31 5H11L8 32C12 28 16 27 20 27 28 27 34 34 34 46S28 65 20 65 8 61 6 53',
    'M28 5C16 16 6 30 6 46 6 58 12 65 20 65S34 58 34 46 28 28 20 28 7 36 6 46',
    'M6 5H34L16 65',
    'M20 5C13 5 8 11 8 18S13 32 20 32 32 26 32 18 27 5 20 5ZM20 32C12 32 6 39 6 48S12 65 20 65 34 57 34 48 28 32 20 32Z',
    'M12 65C24 54 34 40 34 24 34 12 28 5 20 5S6 12 6 24 12 42 20 42 33 34 34 24'
  ];
  const NS = 'http://www.w3.org/2000/svg';
  const clock = document.getElementById('clock');
  const themes = document.getElementById('themes');

  const path = (className, d) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('class', className);
    p.setAttribute('d', d);
    return p;
  };

  const lit = Array.from({ length: 6 }, () => {
    const tube = document.createElement('div');
    tube.className = 'tube';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 40 70');
    const on = path('on', DIGITS[0]);
    svg.append(path('off', DIGITS[8] + DIGITS[4] + DIGITS[7]), on);
    tube.append(svg);
    clock.append(tube);
    return on;
  });

  const tick = () => {
    const now = new Date();
    const time = [now.getHours(), now.getMinutes(), now.getSeconds()]
      .map(n => String(n).padStart(2, '0')).join('');
    lit.forEach((p, i) => p.setAttribute('d', DIGITS[time[i]]));
    setTimeout(tick, 1000 - now.getMilliseconds());
  };
  tick();

  themes.hidden = false;
  const apply = () => { clock.dataset.theme = themes.querySelector(':checked').value; };
  themes.addEventListener('change', apply);
  apply();
})();
