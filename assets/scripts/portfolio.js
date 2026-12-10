'use strict';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const touchStrip = matchMedia('(pointer: coarse)');
const viewport = document.querySelector('.portfolio-view');
const scrollRun = document.querySelector('.project-scroll');
const projectsPanel = document.querySelector('#projects-panel');
const illustrationsPanel = document.querySelector('#illustrations-panel');
const aboutPanel = document.querySelector('#about-panel');
let previewsEnabled = !reducedMotion.matches;
let activeDeck;
let projectDeck;
let illustrationDeck;
let stride = 1;
let scrollStart = 0;
let compactZoom = 1;
let zoom = 1;
let zoomVelocity = 0;
let lastFrame = 0;
let renderFrame = 0;
let seekFrame = 0;
let settleTimer;
let gestureStart;
let previousCoordinate = 0;
let touching = false;

history.scrollRestoration = 'manual';

function mountDeck(section, entries, itemLabel) {
  const deck = createDeck(section, entries, {
    itemLabel,
    onSelect: goTo,
    onTogglePreview: () => {
      previewsEnabled = !previewsEnabled;
      deck.syncPreview(previewsEnabled);
    },
  });
  deck.stage.addEventListener('scroll', () => {
    if (activeDeck === deck) handleScroll();
  }, {passive: true});
  deck.stage.addEventListener('pointerdown', cancelSeek);
  deck.stage.addEventListener('touchstart', () => {
    touching = true;
    clearTimeout(settleTimer);
  }, {passive: true});
  for (const type of ['touchend', 'touchcancel']) {
    deck.stage.addEventListener(type, (event) => {
      touching = event.touches.length > 0;
      queueSettle();
    }, {passive: true});
  }
  return deck;
}

function coordinate() {
  return touchStrip.matches ? activeDeck.stage.scrollLeft : Math.max(0, scrollY - scrollStart);
}

function moveTo(x) {
  if (touchStrip.matches) activeDeck.stage.scrollTo({left: x, behavior: 'instant'});
  else window.scrollTo({top: x + scrollStart, behavior: 'instant'});
}

function cancelSeek() {
  cancelAnimationFrame(seekFrame);
  seekFrame = 0;
}

function clearSettle() {
  clearTimeout(settleTimer);
  gestureStart = undefined;
}

function handleScroll() {
  scheduleDraw();
  if (!activeDeck) return;
  const x = coordinate();
  if (x === previousCoordinate) return;
  const previous = previousCoordinate;
  previousCoordinate = x;
  if (seekFrame) return;
  gestureStart ??= previous;
  queueSettle();
}

function queueSettle() {
  clearTimeout(settleTimer);
  if (touching || gestureStart === undefined) return;
  settleTimer = setTimeout(settleCard, 160);
}

function settleCard() {
  const start = gestureStart;
  clearSettle();
  if (!activeDeck || seekFrame) return;
  const x = coordinate();
  const step = stride * compactZoom;
  const origin = Math.round(start / step);
  let nearest = Math.round(x / (stride * zoomAt(x)));
  // A deliberate wheel step or short swipe should advance from a centered card.
  if (nearest === origin && Math.abs(start - origin * step) < 1 && Math.abs(x - start) >= 36) {
    nearest += Math.sign(x - start);
  }
  const index = Math.max(0, Math.min(activeDeck.count - 1, nearest));
  if (Math.abs(x - index * step) > 1) goTo(index);
}

function goTo(requested) {
  const index = Math.max(0, Math.min(activeDeck.count - 1, requested));
  const target = index * stride * compactZoom;
  cancelSeek();
  clearSettle();
  activeDeck.stage.setAttribute('data-browsed', '');
  const start = coordinate();
  if (reducedMotion.matches || Math.abs(start - target) < .5) {
    moveTo(target);
    previousCoordinate = coordinate();
    scheduleDraw();
    return;
  }
  const startedAt = performance.now();
  // Overdamped spring with zero initial velocity for a direct marker jump.
  function seek(now) {
    const time = (now - startedAt) / 1000;
    const progress = 1 - (9 * Math.exp(-8.38 * time) - Math.exp(-71.62 * time)) / 8;
    const value = start + (target - start) * progress;
    const arrived = Math.abs(target - value) < .5;
    moveTo(arrived ? target : value);
    scheduleDraw();
    if (arrived) {
      seekFrame = 0;
      previousCoordinate = coordinate();
    } else seekFrame = requestAnimationFrame(seek);
  }
  seekFrame = requestAnimationFrame(seek);
}

function zoomAt(x) {
  return 1 - (1 - compactZoom) * Math.min(1, x / (stride * .4));
}

function scheduleDraw() {
  if (!renderFrame) renderFrame = requestAnimationFrame(draw);
}

function draw(now) {
  renderFrame = 0;
  if (!activeDeck) return;
  const x = coordinate();
  const target = zoomAt(x);
  let elapsed = lastFrame ? Math.min(.05, (now - lastFrame) / 1000) : .016;
  // Small integration steps keep the pullback stable on both 60 Hz and 120 Hz displays.
  while (elapsed > 0) {
    const dt = Math.min(elapsed, .008);
    zoomVelocity += ((target - zoom) * 500 - zoomVelocity * 50) * dt;
    zoom += zoomVelocity * dt;
    elapsed -= dt;
  }
  const moving = Math.abs(target - zoom) > .0001 || Math.abs(zoomVelocity) > .001;
  if (moving) {
    lastFrame = now;
    scheduleDraw();
  } else {
    zoom = target;
    zoomVelocity = 0;
    lastFrame = 0;
  }
  if (x > 0) activeDeck.stage.setAttribute('data-browsed', '');
  activeDeck.strip.style.setProperty('--strip-x', `${x}px`);
  activeDeck.strip.style.setProperty('--strip-zoom', zoom.toFixed(5));
  activeDeck.update(Math.min(activeDeck.count - 1, x / (stride * zoom)));
}

function layoutScroll() {
  cancelSeek();
  clearSettle();
  touching = false;
  document.documentElement.toggleAttribute('data-touch-strip', touchStrip.matches);
  if (!activeDeck) {
    scrollRun.style.height = '0px';
    viewport.style.removeProperty('--deck-top');
    window.scrollTo({top: 0, behavior: 'instant'});
    previousCoordinate = 0;
    return;
  }
  const {strip, position, count} = activeDeck;
  const cardWidth = parseFloat(getComputedStyle(strip.children[0]).width);
  stride = cardWidth + parseFloat(getComputedStyle(strip).columnGap);
  scrollStart = touchStrip.matches ? 0 : Math.max(0, viewport.offsetHeight - window.innerHeight);
  const fit = Math.min(1, window.innerWidth / 1300, window.innerHeight / 1020);
  compactZoom = touchStrip.matches || reducedMotion.matches ? 1 : Math.min(1, .6 / fit);
  const target = Math.round(position) * stride * compactZoom;
  zoom = zoomAt(target);
  zoomVelocity = 0;
  lastFrame = 0;
  viewport.style.setProperty('--deck-top', `${-scrollStart}px`);
  scrollRun.style.height = `${touchStrip.matches ? 0 : (count - 1) * stride * compactZoom}px`;
  if (touchStrip.matches) window.scrollTo({top: 0, behavior: 'instant'});
  moveTo(target);
  previousCoordinate = coordinate();
  scheduleDraw();
}

function showSection() {
  const route = location.hash;
  const previousDeck = activeDeck;
  const about = route === '#about';
  const gallery = route === '#illustrations';
  projectsPanel.hidden = about || gallery;
  illustrationsPanel.hidden = !gallery;
  aboutPanel.hidden = !about;
  if (about) activeDeck = undefined;
  else if (gallery) activeDeck = illustrationDeck ??= mountDeck(illustrationsPanel, illustrations, 'illustration');
  else activeDeck = projectDeck ??= mountDeck(projectsPanel, [...portfolioProjects.work, ...portfolioProjects['side-project']]);
  layoutScroll();
  if (route === '#side-project' || route === '#work') {
    const start = route === '#side-project' ? portfolioProjects.work.length : 0;
    moveTo(start * stride * compactZoom);
    previousCoordinate = coordinate();
  }
  if (previousDeck !== activeDeck) previousDeck?.syncPreview(false);
  activeDeck?.syncPreview(previewsEnabled);
}

window.addEventListener('hashchange', showSection);
window.addEventListener('scroll', handleScroll, {passive: true});
window.addEventListener('resize', layoutScroll);
window.addEventListener('wheel', (event) => {
  cancelSeek();
  if (!activeDeck || touchStrip.matches || event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
  event.preventDefault();
  const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerWidth : 1;
  window.scrollBy({top: event.deltaX * multiplier, behavior: 'instant'});
}, {passive: false});
document.addEventListener('visibilitychange', () => activeDeck?.syncPreview());
touchStrip.addEventListener('change', layoutScroll);
reducedMotion.addEventListener('change', () => {
  previewsEnabled = !reducedMotion.matches;
  layoutScroll();
  activeDeck?.syncPreview(previewsEnabled);
});
showSection();
