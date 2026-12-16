// Reserve the measured header and service strip heights in the opening viewport.
const frameBars = document.querySelectorAll('.utility, header.sticky-top, .ticker');
function fitHero() {
  if (document.querySelector('#navigation.show, #navigation.collapsing')) return;
  const height = [...frameBars].reduce((sum, el) => sum + el.getBoundingClientRect().height, 0);
  document.documentElement.style.setProperty('--frame-bars', height + 'px');
}
const frameObserver = new ResizeObserver(fitHero);
frameBars.forEach(el => frameObserver.observe(el));
fitHero();

const video = document.querySelector('video');
const control = document.querySelector('#film-control');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

function updateControl() {
  control.textContent = video.paused ? '▶' : 'Ⅱ';
  control.setAttribute('aria-label', video.paused ? 'Play background video' : 'Pause background video');
}
control.hidden = false;
video.addEventListener('play', updateControl);
video.addEventListener('pause', updateControl);
control.addEventListener('click', () => {
  if (video.paused) video.play().catch(updateControl);
  else video.pause();
});
if (!motion.matches) video.play().catch(updateControl);
motion.addEventListener('change', event => { if (event.matches) video.pause(); });

const menu = document.querySelector('.skill-menu');
const tabs = [...menu.querySelectorAll('a')];
const panels = tabs.map(tab => document.querySelector(tab.hash));
menu.setAttribute('role','tablist');
document.querySelector('.skill-layout').classList.add('enhanced');
const picker = document.querySelector('#track-picker');
tabs.forEach((tab,i) => picker.add(new Option(tab.childNodes[1].textContent.trim(),i)));
picker.addEventListener('change',()=>selectSkill(picker.selectedIndex));
menu.setAttribute('aria-orientation','vertical');
function selectSkill(index) {
  picker.selectedIndex = index;
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
    panels[i].hidden = i !== index;
  });
}
tabs.forEach((tab, index) => {
  tab.setAttribute('role','tab');
  tab.setAttribute('aria-controls',panels[index].id);
  panels[index].setAttribute('role','tabpanel');
  panels[index].tabIndex = 0;
  tab.addEventListener('click', event => {
    event.preventDefault();
    selectSkill(index);
    
  });
  tab.addEventListener('keydown', event => {
    const next = (index+1) % tabs.length;
    const prev = (index+tabs.length-1) % tabs.length;
    const indexForKey = {ArrowDown:next, ArrowRight:next, ArrowUp:prev, ArrowLeft:prev, Home:0, End:tabs.length-1};
    const target = indexForKey[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectSkill(target);
    tabs[target].focus();
  });
});
selectSkill(Math.max(0,tabs.findIndex(tab => tab.hash === location.hash)));

const form = document.querySelector('#enquiry');
const statusText = document.querySelector('#status');

let suggestedBrief = '';
document.querySelectorAll('[data-interest]').forEach(link => {
  link.addEventListener('click', () => {
    form.elements.Service.value = link.dataset.interest;
    const message = form.elements.Message;
    if (!message.value.trim() || message.value === suggestedBrief) {
      suggestedBrief = link.dataset.brief || '';
      message.value = suggestedBrief;
    }
    statusText.textContent = '';
  });
});

const submit = form.querySelector('button');
let submissionId;
form.addEventListener('submit',async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const values = Object.fromEntries(new FormData(form));
  if (location.protocol === 'file:') {
    statusText.textContent = 'For this offline preview, please contact info@tech-mantra.org directly.';
    return;
  }
  submissionId ||= Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,'0')).join('');
  submit.disabled = true;
  statusText.textContent = 'Sending your enquiry…';
  try {
    const response = await fetch(form.action, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...values, SubmissionId:submissionId})
    });
    if (!response.headers.get('content-type')?.includes('application/json')) throw new Error();
    const result = await response.json();
    if (!response.ok || !result.accepted) {
      statusText.textContent = result.message || 'Please try again or email info@tech-mantra.org.';
      return;
    }
    statusText.textContent = 'Thank you. Your enquiry has been sent to TechMantra.';
    form.reset();
    submissionId = undefined;
  } catch {
    statusText.textContent = 'Delivery could not be confirmed. Please retry or email info@tech-mantra.org.';
  } finally {
    submit.disabled = false;
  }
});

document.querySelectorAll('.terms').forEach(group => {
  group.addEventListener('click', event => {
    const term = event.target.closest('button[data-definition]');
    if (!term) return;
    group.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    term.setAttribute('aria-pressed','true');
    group.querySelector('strong').textContent = term.textContent;
    group.querySelector('p span').textContent = term.dataset.definition;
  });
});

// Project gallery with native touch scrolling and reduced-motion support.
const rail = document.querySelector('.rail');
const playback = document.querySelector('#playback');
let playing = !motion.matches;
function playbackLabel() {
  playback.textContent = playing ? 'Ⅱ' : '▶';
  playback.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
}
function stepProject(direction) {
  const stride = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
  const max = rail.scrollWidth - rail.clientWidth;
  const wrap = direction > 0 ? rail.scrollLeft >= max - 2 : rail.scrollLeft <= 2;
  rail.scrollTo({left: wrap ? (direction > 0 ? 0 : max) : rail.scrollLeft + stride * direction,
    behavior: motion.matches ? 'instant' : 'smooth'});
}
function pauseRail() { playing = false; playbackLabel(); }
playbackLabel();
playback.addEventListener('click', () => { playing = !playing; playbackLabel(); });
document.querySelector('#next').addEventListener('click', () => { stepProject(1); });
document.querySelector('#previous').addEventListener('click', () => { stepProject(-1); });


motion.addEventListener('change', () => { if (motion.matches) pauseRail(); });
setInterval(() => {
  const box = rail.getBoundingClientRect();
  if (playing && !document.hidden && box.bottom > 100 && box.top < innerHeight && !rail.querySelector('dialog[open],:focus-visible') && !touching) stepProject(1);
}, 5000);

let touching = false;
rail.addEventListener('pointerdown', () => touching = true);
for (const event of ['pointerup','pointercancel']) window.addEventListener(event, () => touching = false);
rail.querySelectorAll('article').forEach(card => {
  const dialog = card.querySelector('dialog');
  card.querySelectorAll('.read,.project-cover').forEach(button => button.addEventListener('click', () => dialog.showModal()));
  dialog.querySelector('a').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
});
const ticker = document.querySelector('.ticker');
const tickerButton = ticker.querySelector('button');
function setTicker(paused) {
  ticker.classList.toggle('paused',paused);
  tickerButton.textContent = paused ? '▶' : 'Ⅱ';
  tickerButton.setAttribute('aria-label', paused ? 'Play service ticker' : 'Pause service ticker');
}
setTicker(motion.matches);
tickerButton.addEventListener('click',()=>setTicker(!ticker.classList.contains('paused')));
motion.addEventListener('change', () => setTicker(motion.matches));
const links = [...document.querySelectorAll('.nav-link')];
function markSection() {
  const current = links.filter(link=>document.querySelector(link.hash).getBoundingClientRect().top<=150).pop();
  for(const link of links) {
    if(link===current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',markSection,{passive:true});
markSection();

const viewer = document.querySelector('#image-viewer');
const expanded = viewer.querySelector('img');
document.querySelectorAll('.skill-zoom').forEach(button => {
  const preview = button.querySelector('img');
  function fitPreview() {
    // Keep the full panel width and 46% of the uncropped height.
    if (preview.naturalHeight) preview.style.setProperty('--preview-ratio', preview.naturalWidth / (preview.naturalHeight * 0.46));
  }
  preview.addEventListener('load', fitPreview, {once:true});
  fitPreview();
  button.addEventListener('click', () => {
    expanded.src = button.querySelector('img').src;
    expanded.alt = 'Technology stack illustration';
    viewer.showModal();
  });
});
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

if (window.AOS && !motion.matches) {
  AOS.init({once:true, offset:36, disableMutationObserver:true, throttleDelay:50});
  // Keep trigger positions accurate when accordions and skill panels change height.
  const layoutObserver = new ResizeObserver(() => AOS.refresh());
  document.querySelectorAll('main section, footer').forEach(el => layoutObserver.observe(el));
}

(() => {
  const list = document.querySelector('#service-list');
  const controls = document.querySelector('.service-controls');
  const [play, prev, next] = controls.querySelectorAll('button');
  const counter = controls.querySelector('#service-count');
  if (!window.jQuery?.fn.owlCarousel) {
    controls.hidden = true;
    return;
  }
  const slides = [...list.children];
  const carousel = jQuery(list);
  let playing = !motion.matches;
  function update(event) {
    const owl = event.relatedTarget;
    const first = owl.relative(owl.current());
    const last = Math.min(first + owl.settings.items, slides.length);
    counter.textContent = (last === first + 1 ? last : (first + 1) + '–' + last) + ' of ' + slides.length;
    slides.forEach((slide, index) => {
      slide.inert = index < first || index >= last;
    });
    list.querySelectorAll('.owl-dot').forEach((dot,i) => {
      dot.setAttribute('aria-label', 'Show service group ' + (i+1));
      dot.setAttribute('aria-current', dot.classList.contains('active') ? 'true' : 'false');
    });
  }
  carousel.owlCarousel({
    items:3, margin:24, loop:false, rewind:true, slideBy:'page',
    dots:true, nav:false, smartSpeed:motion.matches ? 0 : 480,
    autoplay:playing, autoplayTimeout:5600, autoplayHoverPause:true,
    mouseDrag:true, touchDrag:true,
    responsive:{0:{items:1},681:{items:2},992:{items:3}},
    onInitialized:update, onTranslated:update, onRefreshed:update,
    onChanged(event) {
      if (event.property?.name === 'position') requestAnimationFrame(() => update(event));
    }
  });
  function playback(state) {
    playing = state;
    play.textContent = playing ? 'Ⅱ' : '▶';
    play.setAttribute('aria-label', playing ? 'Pause services' : 'Play services');
    counter.setAttribute('aria-live',playing ? 'off' : 'polite');
    carousel.trigger(playing ? 'play.owl.autoplay' : 'stop.owl.autoplay');
  }
  playback(playing);
  play.onclick = () => playback(!playing);
  function move(direction) {
    playback(false);
    carousel.trigger(direction + '.owl.carousel');
  }
  prev.onclick = () => move('prev');
  next.onclick = () => move('next');
  list.addEventListener('keydown', event => {
    if (['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      list.focus({preventScroll:true});
      move(event.key === 'ArrowLeft' ? 'prev' : 'next');
    }
  });
  carousel.on('drag.owl.carousel', () => playback(false));
  list.addEventListener('focusin', () => playback(false));
  list.addEventListener('click', e => { if (e.target.closest('.owl-dot')) playback(false); });
  motion.addEventListener('change', () => { if (motion.matches) playback(false); });
  function showService() {
    const index = slides.findIndex(card => '#' + card.id === location.hash);
    if (index < 0) return;
    playback(false);
    carousel.trigger('to.owl.carousel',[index,0,true]);
    list.scrollLeft = 0;
    document.getElementById('services').scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',showService);
  showService();
})();
