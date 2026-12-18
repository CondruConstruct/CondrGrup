const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const section = $('#proces'),
  header = $('header'),
  menu = $('.menu');
const chapters = all('.chapter'),
  steps = all('.steps button'),
  links = all('nav a');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const stops = [0, 0.229, 0.484, 0.638, 0.795, 1];
const boundaries = [0.101, 0.352, 0.535, 0.69, 0.895];
const sheets = ['Concept', 'Structură', 'Fațadă', 'Instalații', 'Finisaje', 'Interior'];
let active = 0,
  last = -1,
  scene,
  pending = 0,
  position = 0,
  target = 0,
  end = 0;
const clamp = (x) => Math.max(0, Math.min(x, 1));
function toggleMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Închide meniul' : 'Deschide meniul');
}
menu.onclick = () => {
  const open = !header.classList.contains('open');
  toggleMenu(open);
  if (open) links[0].focus({ preventScroll: true });
};
header.addEventListener('focusout', (e) => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) toggleMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
function go(i) {
  if (i >= stops.length) {
    $('#proiecte').scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth' });
    return;
  }
  if (!scene || motion.matches) {
    position = target = stops[i];
    render(position);
    return;
  }
  window.scrollTo({ top: Math.round(stops[i] * end), behavior: 'smooth' });
}
steps.forEach((b, i) => (b.onclick = () => go(i)));
$('.scroll').onclick = () => go(active + 1);
all('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const selector = a.getAttribute('href'),
      element = $(selector);
    if (!element) return;
    e.preventDefault();
    if (selector === '#proces' && (!scene || motion.matches)) go(0);
    element.scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth' });
    if (a.classList.contains('skip')) {
      element.tabIndex = -1;
      element.focus({ preventScroll: true });
    }
    if (location.hash !== selector) history.pushState(null, '', selector);
  })
);
function render(p) {
  scene?.frame(p);
  const index = boundaries.reduce((n, b) => n + (p >= b), 0);
  if (index !== last) {
    active = last = index;
    chapters.forEach((el, i) => {
      el.classList.toggle('show', i === active);
      el.style.visibility = i === active ? 'visible' : 'hidden';
      el.setAttribute('aria-hidden', i !== active);
      steps[i].style.setProperty('--fill', i <= active ? '1' : '0');
      if (i === active) steps[i].setAttribute('aria-current', 'step');
      else steps[i].removeAttribute('aria-current');
    });
    $('#current').textContent = '0' + (active + 1);
    $('.sheet').innerHTML = '<span>Planșa A–0' + (active + 1) + '</span><span>' + sheets[active] + '</span>';
    $('.scroll span+span').textContent =
      active === 5
        ? 'Descoperă proiectele'
        : motion.matches || !scene
          ? 'Etapa următoare'
          : 'Derulează pentru a construi';
    $('.scroll').setAttribute(
      'aria-label',
      active === 5 ? 'Descoperă proiectele' : 'Mergi la etapa următoare'
    );
    if (!scene) {
      $('.poster').classList.toggle('full', active === 5);
      $('.poster').src =
        'media/' + (active === 5 ? 'interior' : active === 0 ? 'plan' : 'step-' + active) + '.webp';
      $('.art').style.setProperty('--shade', active === 5 ? 1 : 0);
    }
  }
  const from = p - (boundaries[index - 1] ?? -1),
    to = (boundaries[index] ?? 2) - p;
  const alpha = motion.matches ? 1 : clamp(Math.min(from, to) / 0.016);
  chapters[index].style.opacity = alpha;
  chapters[index].style.transform = 'translateY(' + (from < to ? 1 : -1) * (1 - alpha) * 14 + 'px)';
}
let previous = 0;
function tick(now) {
  pending = 0;
  const delta = target - position;
  const dt = Math.min(130, Math.max(8, now - previous));
  previous = now;
  position = Math.abs(delta) < 0.00012 ? target : position + delta * (1 - Math.exp(-dt / 62));
  render(position);
  if (position !== target) request();
}
function request() {
  if (!pending) pending = requestAnimationFrame(tick);
}
function scroll() {
  const region =
    links.filter((a) => $(a.hash).getBoundingClientRect().top <= innerHeight * 0.43).at(-1) || links[0];
  if (!region.hasAttribute('aria-current')) {
    for (const a of links) a.removeAttribute('aria-current');
    region.setAttribute('aria-current', 'location');
  }
  header.classList.toggle('solid', scrollY > end + 6);
  if (scene && !motion.matches && end) {
    target = clamp(scrollY / end);
    if (position !== target) request();
  }
}
function resize() {
  scene?.resize();
  end = section.offsetHeight - $('.stage').offsetHeight;
  scroll();
  position = target;
  request();
}
function setup() {
  document.documentElement.classList.toggle('enhanced', !!scene && !motion.matches);
  last = -1;
  resize();
}
window.addEventListener('scroll', scroll, { passive: true });
window.addEventListener('resize', resize);
motion.addEventListener('change', () => {
  if (!motion.matches && !scene) {
    all('.art canvas,.room').forEach((c) => c.style.removeProperty('visibility'));
    init();
  } else setup();
});
function fallback() {
  scene = null;
  document.documentElement.classList.remove('ready');
  all('.art canvas,.room').forEach((c) => (c.style.visibility = 'hidden'));
  setup();
}
$('#model').addEventListener('webglcontextlost', fallback);
async function init() {
  try {
    if (!window.WebGL2RenderingContext || motion.matches) return fallback();
    const { film } = await import('./film.js');
    scene = film(request);
    setup();
    render(position);
    document.documentElement.classList.add('ready');
    document.fonts.ready.then(request);
  } catch (e) {
    console.warn('Vizualizare statică', e);
    fallback();
  }
}
init();
