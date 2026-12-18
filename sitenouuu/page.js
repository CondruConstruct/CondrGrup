const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const section = $('#proces'),
  header = $('header'),
  menu = $('.menu');
const chapters = all('.chapter'),
  steps = all('.steps button'),
  links = all('nav a');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const stops = [0, 0.15, 0.26, 0.39, 0.54, 0.67, 0.79, 1];
const boundaries = [0, .10, .20, .30, .495, .60, .75, .92, 1];
const sheets = ['Plan parter','Fundație','Structură','Etajele 2–3','Fațadă','Instalații','Finisaje','Birou open-space'];
let active = 0,
  last = -1,
  scene,
  pending = 0,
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
  if (!scene || i >= stops.length) {
    $('#proiecte').scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth' });
    return;
  }
  window.scrollTo({
    top: Math.round(stops[i] * end),
    behavior: motion.matches ? 'instant' : 'smooth',
  });
}
steps.forEach((b, i) => (b.onclick = () => go(i)));
$('.scroll').onclick = () => go(active === stops.length-1 && scrollY < end - 1 ? active : active + 1);
all('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const selector = a.getAttribute('href'),
      element = $(selector);
    if (!element) return;
    e.preventDefault();
    const bypass=a.classList.contains('skip-animation')||a.classList.contains('skip')||(scrollY<end-2&&element!==section);
    element.scrollIntoView({ behavior: motion.matches||bypass ? 'instant' : 'smooth' });
    if (a.classList.contains('skip')||a.classList.contains('skip-animation')) {
      element.tabIndex = -1;
      element.focus({ preventScroll: true });
    }
    if (location.hash !== selector) history.pushState(null, '', selector);
  })
);
let lastT = -1;
function render() {
  pending = 0;
  if (!scene || !end) return;
  const t = clamp(window.scrollY / end);
  if(t!==lastT) scene.frame(t);
  lastT = t;
  let i=0; while(i<stops.length-1 && t>=boundaries[i+1]) i++;
  $('.stage').classList.toggle('interior',t>.82);
  $('#current').textContent = String(Math.floor(t * 100 + 0.000001)).padStart(2, '0') + '%';
  steps.forEach((b, n) => b.style.setProperty('--fill', clamp((t-boundaries[n])/(boundaries[n+1]-boundaries[n]))));
  $('.skip-animation').hidden=t>=.999;
  $('.scroll').setAttribute('aria-label', t >= 1 ? 'Descoperă proiectele' : 'Mergi la etapa următoare');
  $('.scroll span+span').textContent = t >= 1 ? 'Descoperă proiectele' : 'Derulează pentru a construi';
  if (i !== last) {
    last = active = i;
    chapters.forEach((c,n)=>{
      const isActive=n===i;
      c.classList.toggle('show',isActive);
      c.setAttribute('aria-hidden',String(!isActive));
      c.inert=!isActive;
      if(isActive)steps[n].setAttribute('aria-current','step');
      else steps[n].removeAttribute('aria-current');
    });
    $('.sheet').innerHTML = '<span>Planșa A–0' + (i + 1) + '</span><span>' + sheets[i] + '</span>';
  }
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  chapters.forEach((c,n)=>{
    const low=boundaries[n],high=boundaries[n+1];
    const windowIn=Math.min(.024,(high-low)*.29),windowOut=Math.min(.022,(high-low)*.27);
    let visible=false;
    [...c.children].forEach((el,k)=>{
      const shift=Math.min(k,3)*.002;
      const entering=n===0?1:smooth((t-low+.004-shift)/windowIn);
      const leaving=n===chapters.length-1?1:1-smooth((t-high+windowOut-shift)/windowOut);
      const alpha=entering*leaving;
      if(alpha>.001)visible=true;
      el.style.setProperty('--chapter-opacity',alpha.toFixed(4));
      el.style.setProperty('--chapter-y',((1-entering)*24-(1-leaving)*20).toFixed(2)+'px');
      el.style.setProperty('--chapter-blur',((1-alpha)*1.6).toFixed(2)+'px');
    });
    c.style.visibility=visible?'visible':'hidden';
  });
}
function request() {
  if (!pending) pending = requestAnimationFrame(render);
}
function scroll() {
  const region =
    links.filter((a) => $(a.hash).getBoundingClientRect().top <= innerHeight * 0.43).at(-1) || links[0];
  if (!region.hasAttribute('aria-current')) {
    for (const a of links) a.removeAttribute('aria-current');
    region.setAttribute('aria-current', 'location');
  }
  header.classList.toggle('solid', scrollY > end + 6);
  if (scene && (scrollY <= end || lastT !== 1)) request();
}
function resize() {
  scene?.resize();
  lastT = -1;
  end = section.offsetHeight - $('.stage').offsetHeight;
  scroll();
}
window.addEventListener('scroll', scroll, { passive: true });
window.addEventListener('resize', resize);
function unavailable(reason) {
  scene = null;
  document.documentElement.classList.remove('enhanced');
  $('.timeline').hidden = true;
  $('.timeline').style.display = 'none';
  $('.sheet').style.display = 'none';
  $('.scroll span+span').textContent = 'Descoperă proiectele';
  $('.art').style.display = 'none';
  chapters.forEach((c, i) => {
    c.inert=i!==0;
    c.style.visibility = i === 0 ? 'visible' : 'hidden';
    c.style.opacity = i === 0 ? 1 : 0;
  });
  $('.skip-animation').hidden=true;
  resize();
}
$('#model').addEventListener('webglcontextlost', e=>{e.preventDefault();unavailable(e);});
async function init() {
  if(motion.matches){unavailable();return;}
  try {
    const { film } = await import('./film.js?v=office3');
    scene = film();
    $('.stage').classList.add('scene-ready');
    document.documentElement.classList.add('enhanced');
    resize();
    document.fonts.ready.then(request);
  } catch (e) {
    console.warn('WebGL 2', e);
    unavailable();
  }
}
init();
