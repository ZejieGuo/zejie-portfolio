const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = fraction => Math.max(0, Math.min(1, fraction));
const ease = fraction => 1 - (1 - clamp(fraction)) ** 3;
const mix = (a, b, n) => a + (b - a) * n;
const folder = document.querySelector('.folder-shell');
const backdropBack = document.querySelector('#backdrop-back');
const backdropFront = document.querySelector('#backdrop-front');
const backdropHighlight = document.querySelector('#backdrop-highlight');
const intro = document.querySelector('.intro');
const book = intro.querySelector('.book');
const content = document.querySelector('.folder-content');
const [backShape, frontShape, highlightShape] = await loadFolderShapes();

async function loadFolderShapes() {
  if (!CSS.supports('clip-path', 'path("M0 0 L1 1 Z")')) return [];
  try {
    const response = await fetch(new URL('../about/folder.svg', import.meta.url));
    if (!response.ok) return [];
    const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    return ['back', 'front', 'highlight'].map(id => svg.getElementById(id)?.getAttribute('d'));
  } catch {
    return [];
  }
}
let scrollFrame = 0;
let settledViewport = null;

function drawScroll() {
  scrollFrame = 0;
  if (reducedMotion.matches) return;

  const stage = intro.offsetHeight;
  const p = clamp(scrollY / stage);
  const viewport = `${innerWidth}x${innerHeight}`;
  if (p === 1 && viewport === settledViewport) return;
  settledViewport = p === 1 ? viewport : null;

  const bookBottom = book.getBoundingClientRect().bottom;

  const expansion = ease((p - .13) / .87);
  const width = mix(190, innerWidth + 40, expansion);
  const height = mix(110, innerHeight + 112, expansion);
  const detailScale = Math.min(width / 232, height / 133, 1.75);
  const left = (innerWidth - width) / 2;
  const rise = ease((p - .17) / .83);
  const riseTop = mix(innerHeight + 20, -27 * detailScale - 22, rise);
  // Preserve clearance even while the front panel expands past the viewport.
  const top = Math.max(riseTop, bookBottom + 20);

  // Scale both axes of the tab and corners equally, then stretch the flat spans.
  function stretch(value, length, start, near, far, end) {
    if (value <= near) return (value - start) * detailScale;
    if (value >= far) return length - (end - value) * detailScale;
    return mix((near - start) * detailScale, length - (end - far) * detailScale,
      (value - near) / (far - near));
  }

  function project(shape, dx = 0, dy = 0) {
    return shape.replace(/(\d+) (\d+)/g, (_, x, y) =>
      `${(dx + stretch(Number(x), width, 45, 127, 250, 277)).toFixed(2)} ${(dy + stretch(Number(y), height, 115, 165, 220, 248)).toFixed(2)}`);
  }

  if (p < 1) {
    const bounds = content.getBoundingClientRect();
    const reveal = project(frontShape, left - bounds.left, top - bounds.top);
    content.style.setProperty('--folder-reveal', `path("${reveal}")`);
  } else {
    content.style.removeProperty('--folder-reveal');
  }

  backdropBack.setAttribute('d', project(backShape));
  backdropFront.setAttribute('d', project(frontShape));
  backdropHighlight.setAttribute('d', project(highlightShape));
  folder.style.setProperty('--width', width + 'px');
  folder.style.setProperty('--height', height + 'px');
  folder.style.setProperty('--left', left + 'px');
  folder.style.setProperty('--top', top + 'px');
  folder.style.setProperty('--border', mix(1.5, 0, clamp((p - .77) / .23)) + 'px');
}
function queueScroll() {
  if (!reducedMotion.matches && !scrollFrame) scrollFrame = requestAnimationFrame(drawScroll);
}
function updateMotionPreference() {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
  document.documentElement.classList.toggle('has-scroll-folder', !reducedMotion.matches);
  content.style.removeProperty('--folder-reveal');
  settledViewport = null;
  queueScroll();
}

// The static section stays readable if the backdrop cannot be drawn.
if (backShape && frontShape && highlightShape) {
  window.addEventListener('scroll', queueScroll, {passive: true});
  window.addEventListener('resize', queueScroll);
  const bookLayout = new ResizeObserver(() => {
    settledViewport = null;
    queueScroll();
  });
  bookLayout.observe(intro);
  bookLayout.observe(book);
  reducedMotion.addEventListener('change', updateMotionPreference);
  updateMotionPreference();
}
