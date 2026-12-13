const find = selector => document.querySelector(selector);
const film = find('video'), play = find('#play'), sound = find('#sound');
const progress = find('input'), full = find('#full'), about = find('dialog');
const marker = find('#marker'), caption = find('figcaption'), main = find('main');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Camera stops from film/camera.py, projected onto the plan. Hold the dot at
// the entrance during the approach and jump to the reverse angle at the cut.
const stops = [
  [0,20,4.7],[7,20,4.7],[7.95,20.02,3.72],[8.85,19.44,3.18],
  [9.95,18.45,2.99],[11.25,18.09,1.81],[12.85,19.01,.44],[14,20.21,.08],
  [16.4,22.65,-.21],[19,24.29,-.94],[19,27.73,.08],[21,25.74,1.14],
  [23.5,22.65,.18],[26,19.32,.01],[28.5,15.95,.12],[31,13.31,.39],
  [34,10.28,.38],[36,8.4,.12],[37,7.62,.05]
];
function position(t) {
  const i = stops.findIndex(s => s[0] > t);
  if (i < 1) return;
  const a = stops[i-1], b = stops[i];
  const lerp = k => a[k]+(b[k]-a[k])*(t-a[0])/(b[0]-a[0]);
  marker.setAttribute('transform', 'translate('+lerp(1)+' '+lerp(2)+')');
}
function update() {
  const t = film.currentTime;
  progress.value = t;
  progress.style.setProperty('--pos', (t/37)*100+'%');
  find('time').textContent = '0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:37';
  const scene = t < 7.9 || t >= 36.6 ? 'The approach' :
    t < 13.1 ? 'Cross passage' : t < 24.8 ? 'Living area and hearth' :
    t < 27.5 ? 'Cross passage' : 'Cattle byre';
  if (caption.textContent !== scene) caption.textContent = scene;
  position(t >= 36.6 ? 0 : t);
  main.classList.toggle('inside', t > 5 && t < 36);
}
function sync() {
  main.classList.toggle('running', !film.paused);
  play.setAttribute('aria-label', film.paused ? 'Play film' : 'Pause film');
  sound.setAttribute('aria-pressed', String(!film.muted));
  sound.querySelector('span').textContent = film.muted ? 'Sound off' : 'Sound on';
  sound.title = film.muted ? 'Turn sound on' : 'Mute sound';
}
const start = () => film.play().catch(sync);
function toggle() { if (film.paused) start(); else film.pause(); }
play.onclick = toggle;
film.onclick = toggle;
film.onplay = film.onpause = film.onvolumechange = sync;
film.ontimeupdate = update;
progress.oninput = () => { film.currentTime = +progress.value; update(); };
sound.onclick = () => {
  film.muted = !film.muted;
  if (!film.muted && film.paused) start();
  sync();
};
function unavailable() { find('#error').hidden = false; find('.controls').hidden = true; }
film.onerror = unavailable;
if (film.error) unavailable();
let resume = false;
find('#about').onclick = () => {
  resume = !film.paused;
  film.pause();
  about.showModal();
};
about.onclose = () => { if (resume) start(); };
about.onclick = e => {
  const r = about.getBoundingClientRect();
  if (e.target === about && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) about.close();
};
if (!main.requestFullscreen && !film.webkitEnterFullscreen) full.hidden = true;
full.onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else if (main.requestFullscreen) await main.requestFullscreen();
  else film.webkitEnterFullscreen();
};
document.onfullscreenchange = () => full.setAttribute('aria-label', document.fullscreenElement ? 'Exit full screen' : 'Full screen');
reducedMotion.onchange = () => { if (reducedMotion.matches) film.pause(); };
sync();
if (!reducedMotion.matches) start();
