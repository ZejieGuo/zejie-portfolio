'use strict';

function buildCard(project) {
  const card = document.querySelector('#card-template').content.firstElementChild.cloneNode(true);
  const media = card.querySelector('.media');
  const frame = media.querySelector('iframe');
  card.querySelector('h2').textContent = project.title;
  const poster = card.querySelector('img');
  poster.src = project.image ?? projectMedia(project.id, 'poster');
  poster.alt = project.alt ?? '';
  poster.draggable = false;
  if (project.image) {
    card.style.setProperty('--art-ratio', project.aspectRatio);
    frame.remove();
  }
  return {card, media, frame: project.image ? null : frame, poster, project, loaded: false};
}

function createDeck(section, entries, {itemLabel = 'project', onSelect, onTogglePreview}) {
  section.append(document.querySelector('#deck-template').content.cloneNode(true));
  const stage = section.querySelector('.stage');
  const strip = stage.querySelector('.cards');
  const counter = section.querySelector('.counter');
  const progress = section.querySelector('.progress');
  if (itemLabel === 'illustration') {
    stage.setAttribute('aria-label', 'Illustrations carousel. Scroll, swipe sideways, or use the arrow keys to browse. Press Space to pause or resume the animation.');
    progress.setAttribute('aria-label', 'Choose an illustration');
  }
  const cards = entries.map(buildCard);
  strip.append(...cards.map(({card}) => card));
  let current = -1;
  let previewsEnabled = false;
  // Preserve the position between projects when switching tabs or resizing.
  let position = 0;

  const markers = cards.map(({project}, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Go to ${project.title}`);
    button.addEventListener('click', () => onSelect(index));
    return button;
  });
  progress.append(...markers);

  function syncPreview(enabled = previewsEnabled) {
    previewsEnabled = enabled;
    cards.forEach(({frame, media, poster, project, loaded}, index) => {
      const play = index === current && previewsEnabled && !section.hidden && !document.hidden;
      if (!frame) {
        if (project.animatedImage) {
          const source = play ? project.animatedImage : project.image;
          if (poster.getAttribute('src') !== source) poster.src = source;
        }
        return;
      }
      if (!frame.hasAttribute('src')) {
        if (play) frame.src = projectMedia(project.id, 'animation');
      } else if (loaded) {
        frame.contentWindow.postMessage(play ? 'portfolio-svg-play' : 'portfolio-svg-pause', '*');
        if (play) media.classList.add('is-playing');
      }
    });
  }

  cards.forEach(entry => {
    const {frame} = entry;
    frame?.addEventListener('load', () => {
      if (!frame.hasAttribute('src')) return;
      entry.loaded = true;
      syncPreview();
    });
  });

  function update(progress) {
    position = progress;
    markers.forEach((marker, index) => {
      marker.style.setProperty('--proximity', Math.max(0, 1 - Math.abs(index - position)).toFixed(3));
    });
    const nearest = Math.round(position);
    if (nearest === current) return;
    current = nearest;
    cards.forEach(({card, media}, index) => {
      const selected = index === current;
      card.toggleAttribute('data-active', selected);
      if (selected) markers[index].setAttribute('aria-current', 'true');
      else markers[index].removeAttribute('aria-current');
      if (!selected) media.classList.remove('is-playing');
    });
    counter.textContent = `${entries[current].title}, ${itemLabel} ${current + 1} of ${cards.length}`;
    syncPreview();
  }

  section.addEventListener('keydown', (event) => {
    if (event.target === stage && event.code === 'Space') {
      event.preventDefault();
      if (!event.repeat) onTogglePreview();
      return;
    }
    const destinations = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: cards.length - 1};
    if (!Object.hasOwn(destinations, event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    onSelect(destinations[event.key]);
  });

  update(0);
  return {stage, strip, syncPreview, update, count: cards.length, get position() { return position; }};
}
