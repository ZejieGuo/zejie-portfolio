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
  if (!CSS.supports('(clip-path: url(#folder-copy-clip)) and (overflow-x: clip)')) return [];
  try {
    const scriptUrl = new URL(import.meta.url);
    const folderUrl = new URL('../about/folder.svg', scriptUrl);
    folderUrl.search = scriptUrl.search;
    const response = await fetch(folderUrl);
    if (!response.ok) return [];
    const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    return ['back', 'front', 'highlight'].map(id => svg.getElementById(id)?.getAttribute('d'));
  } catch {
    return [];
  }
}
let scrollFrame = 0;
let layout;
let lastProgress;

function measureLayout(y) {
  const bounds = content.getBoundingClientRect();
  return {
    stageHeight: intro.offsetHeight,
    bookBottom: book.getBoundingClientRect().bottom + y,
    contentTop: bounds.top + y,
    viewportWidth: bounds.width,
    viewportHeight: innerHeight,
  };
}

function drawScroll() {
  scrollFrame = 0;
  if (reducedMotion.matches) return;

  const y = scrollY;
  layout ??= measureLayout(y);
  const {stageHeight, bookBottom, contentTop, viewportWidth, viewportHeight} = layout;
  const p = clamp(y / stageHeight);
  if (p === lastProgress) return;
  lastProgress = p;
  const expanding = p < 1;
  content.classList.toggle('is-expanding', expanding);
  if (!expanding) return;

  const expansion = ease((p - .13) / .87);
  const width = mix(190, viewportWidth + 40, expansion);
  const height = mix(110, viewportHeight + 112, expansion);
  const detailScale = Math.min(width / 232, height / 133, 1.75);
  const left = (viewportWidth - width) / 2;
  const rise = ease((p - .17) / .83);
  const riseTop = mix(viewportHeight + 20, -27 * detailScale - 22, rise);
  // Preserve clearance even while the front panel expands past the viewport.
  const top = Math.max(riseTop, bookBottom - y + 20) + y - contentTop;

  // Scale both axes of the tab and corners equally, then stretch the flat spans.
  function stretch(value, length, start, near, far, end) {
    if (value <= near) return (value - start) * detailScale;
    if (value >= far) return length - (end - value) * detailScale;
    return mix((near - start) * detailScale, length - (end - far) * detailScale,
      (value - near) / (far - near));
  }

  function project(shape) {
    return shape.replace(/(\d+) (\d+)/g, (_, x, y) =>
      `${(left + stretch(Number(x), width, 45, 127, 250, 277)).toFixed(2)} ${(top + stretch(Number(y), height, 115, 165, 220, 248)).toFixed(2)}`);
  }

  // The folder face and the text clip share a path in the section’s scroll coordinates.
  backdropBack.setAttribute('d', project(backShape));
  backdropFront.setAttribute('d', project(frontShape));
  backdropHighlight.setAttribute('d', project(highlightShape));
  folder.setAttribute('stroke-width', mix(1.5, 0, clamp((p - .77) / .23)));
}
function queueScroll() {
  if (!reducedMotion.matches && !scrollFrame) scrollFrame = requestAnimationFrame(drawScroll);
}
function invalidateLayout() {
  layout = undefined;
  lastProgress = undefined;
  queueScroll();
}

function updateMotionPreference() {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
  content.classList.remove('is-expanding');
  invalidateLayout();
}

// The static section stays readable if the backdrop cannot be drawn.
if (backShape && frontShape && highlightShape) {
  window.addEventListener('scroll', queueScroll, {passive: true});
  window.addEventListener('resize', invalidateLayout);
  const bookLayout = new ResizeObserver(invalidateLayout);
  bookLayout.observe(intro);
  bookLayout.observe(book);
  reducedMotion.addEventListener('change', updateMotionPreference);
  updateMotionPreference();
}
