/* ---------- Settings to play with ---------- */
const LENGTH = 2.8;      // scroll length of the intro, in screens
const IDLE   = 0.22;     // spin with no scrolling, radians per second
const TURNS  = 0.75;     // extra turns added by scrolling through the intro
const SMOOTH = 9;        // higher = follows the scroll more tightly
const GROW   = [0, .46];   // part of the intro where the blue logo fills the screen
const OPEN   = [.41, .96]; // part where the logo-shaped window opens onto Home

/* "Logo Dhafin / Biru Full" from Figma: start point, then curves (6 numbers) and lines (2) */
const LOGO = [[10,1.04443],[12.4754,1.04451,14.4824,3.05139,14.4824,5.52686],[14.4824,6.34017,14.2635,7.1017,13.8848,7.75928],[17.7637,5.521],[19.0014,7.66474,18.2667,10.4062,16.123,11.644],[15.4187,12.0507,14.6495,12.2428,13.8906,12.2437],[17.7686,14.4829],[16.5308,16.6267,13.7893,17.3612,11.6455,16.1235],[10.9412,15.7169,10.3899,15.1474,10.0098,14.4907],[10.0098,18.9683],[7.53426,18.9683,5.52734,16.9613,5.52734,14.4858],[5.52735,13.6725,5.7443,12.9101,6.12305,12.2524],[2.24609,14.4917],[1.00834,12.3478,1.74287,9.60641,3.88672,8.36865],[4.59097,7.96211,5.35946,7.76893,6.11816,7.76807],[2.24121,5.52979],[3.47896,3.38593,6.22041,2.65141,8.36426,3.88916],[9.06852,4.29587,9.61993,4.86523,10,5.52197]];
const CORE = 4.3;        // radius of the largest circle that fits inside the logo, in logo units

const $ = id => document.getElementById(id), root = document.documentElement;
const home = $('home'), hero = $('hero'), nav = $('nav'), cv = $('blue'), white = $('white'), cards = [...$('grid').children];
const ctx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)');

// White twin of the text, shown only where blue passes over it
for (const el of [hero, nav]) {
  const c = el.cloneNode(true);
  c.removeAttribute('id');
  const h = c.querySelector('h1');
  if (h) { const d = document.createElement('div'); d.className = 'h1'; d.append(...h.childNodes); h.replaceWith(d); }
  white.append(c);
}

const clamp = x => Math.min(1, Math.max(0, x));
const part = (p, [a, b]) => clamp((p - a) / (b - a));
const inOut = t => t * t * (3 - 2 * t);
const out = t => 1 - (1 - t) ** 3;
const zoom = (a, b, t) => a * (b / a) ** t;   // steady-feeling zoom

let W, H, VH, L, p = 0, idle = 0, last = 0, running = false;

function logoPath(s, angle, cx, cy) {
  const c = Math.cos(angle) * s, n = Math.sin(angle) * s;
  let d = '';
  LOGO.forEach((q, i) => {
    d += i ? (q.length > 2 ? 'C' : 'L') : 'M';
    for (let k = 0; k < q.length; k += 2) {
      const x = q[k] - 10.005, y = q[k + 1] - 10.006;
      d += (cx + x * c - y * n).toFixed(2) + ' ' + (cy + x * n + y * c).toFixed(2) + ' ';
    }
  });
  return d + 'Z';
}

function size() {
  const w = innerWidth, touch = matchMedia('(pointer:coarse)').matches;
  if (!(touch && w === W && Math.abs(innerHeight - VH) < 140)) {  // ignore the phone's address bar sliding
    W = w; VH = innerHeight; H = cv.clientHeight || VH;
    L = Math.round(VH * (calm.matches ? 1 : LENGTH));
    const r = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(cv.clientWidth * r); cv.height = Math.round(H * r);
    ctx.setTransform(r, 0, 0, r, 0, 0);
  }
  document.body.style.height = L + home.offsetHeight + 'px';
  home.style.setProperty('top', home.classList.contains('free') ? L + 'px' : '0');
  wake();
}

function draw() {
  const y = scrollY, still = calm.matches;
  const free = still || y >= L;
  home.classList.toggle('free', free);
  home.style.top = free ? L + 'px' : '0';
  nav.classList.toggle('veil', y > L + 4);

  const wide = W > VH, cx = W / 2, cy = VH / 2, far = Math.hypot(W / 2, H - cy) + 4;
  const start = (wide ? Math.min(VH * .62, W * .38) : Math.min(W * .78, VH * .5)) / 18;
  const done = p >= .999 && !still;

  // 1. blue logo grows until it covers the screen
  const g = still ? 0 : inOut(part(p, GROW)), o = still ? 0 : part(p, OPEN);
  const spin = idle + p * TURNS * Math.PI * 2;
  const s1 = zoom(start, far / CORE, g);
  const shift = still ? -y : 0;
  const full = p >= GROW[1];
  let d = full ? `M0 0H${W}V${H}H0Z` : logoPath(s1, spin, cx, cy + shift);

  // 2. the same logo opens as a window, turning the other way
  const hole = o > 0 ? logoPath(zoom(1.2, far / CORE, out(o) * .6 + o * .4) * Math.min(1, o * 14), -spin * .8, cx, cy) : '';

  ctx.clearRect(0, 0, W, H);
  if (!done) {
    ctx.fillStyle = '#226fff'; ctx.fill(new Path2D(d));
    if (hole) { ctx.globalCompositeOperation = 'destination-out'; ctx.fill(new Path2D(hole)); ctx.globalCompositeOperation = 'source-over'; }
  }
  cv.style.visibility = done ? 'hidden' : 'visible';
  white.style.visibility = done ? 'hidden' : 'visible';
  if (!done) white.style.clipPath = `path(evenodd,"${d}${hole}")`;

  // 3. text leaves sideways, faster than the logo grows
  root.style.setProperty('--out', still ? 0 : part(p, [0, .4]).toFixed(4));
  const opened = o > 0;
  hero.classList.toggle('off', opened || (still && y > VH));
  hero.style.transform = white.firstChild.style.transform = still ? `translateY(${-y}px)` : '';

  // 4. Home settles into place, each card from its own depth
  home.classList.toggle('on', opened || still || free);
  const rest = still ? 0 : 1 - out(o);
  home.style.transform = `scale(${1 + rest * .22})`;
  cards.forEach((c, i) => c.style.transform = rest > .001 ? `translateY(${rest * VH * [.16, .42, .3][i]}px)` : '');
}

function tick(t) {
  const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t;
  const goal = calm.matches ? 0 : clamp(scrollY / L);
  p += (goal - p) * (1 - Math.exp(-SMOOTH * dt));
  if (Math.abs(goal - p) < .0004) p = goal;
  if (!calm.matches) idle += dt * IDLE;
  draw();
  if ((p >= 1 && goal >= 1) || calm.matches) running = false; else requestAnimationFrame(tick);  // sleep once Home is open
}
function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }

const go = to => scrollTo({ top: to === 'work' ? L : 0, behavior: calm.matches ? 'auto' : 'smooth' });
document.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return;
  if (a.dataset.go) { e.preventDefault(); go(a.dataset.go); }
  else if ('todo' in a.dataset) e.preventDefault();   // no address yet: set href and remove data-todo
});
addEventListener('scroll', wake, { passive: true });
addEventListener('resize', size);
calm.addEventListener('change', () => { W = 0; size(); });
const watch = new ResizeObserver(size); watch.observe(home);
size();
if (scrollY >= L) p = 1;
