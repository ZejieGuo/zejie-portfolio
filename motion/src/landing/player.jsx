import React from 'react';
import {createRoot} from 'react-dom/client';
import {Player} from '@remotion/player';
import {flushSync} from 'react-dom';
import {FolderAnimation} from './folders.jsx';
import {IllustrationFolder, illustrationFps, illustrationFrames, plants} from './illustrations.jsx';

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const tapToOpen = matchMedia('(max-width: 680px)');
const fps = 60;
const idleFrame = 28;
const openFrame = 192;
const hoverSpeed = 1.65;

function animateNavigation(event) {
  return !motion.matches && !event.defaultPrevented && event.button === 0 &&
    !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

document.querySelectorAll('[data-object]').forEach((folder) => {
  const kind = folder.dataset.object;
  const illustration = kind === 'illustrations';
  const ref = React.createRef();
  const root = createRoot(folder.querySelector('.object-player'));
  const render = (plant) => flushSync(() => root.render(
    <Player ref={ref} component={illustration ? IllustrationFolder : FolderAnimation}
      inputProps={illustration ? {plant} : {kind}} fps={illustration ? illustrationFps : fps}
      durationInFrames={illustration ? illustrationFrames : openFrame + 1}
      initialFrame={illustration ? 0 : idleFrame} playbackRate={illustration ? 1.6 : 1} compositionWidth={320}
      moveToBeginningWhenEnded={!illustration}
      compositionHeight={250} style={{width: '100%', height: '100%'}}
      controls={false} clickToPlay={false} doubleClickToFullscreen={false} acknowledgeRemotionLicense />,
  ));
  render(plants[0]);

  if (illustration) {
    let lastPlant;
    let opening = false;
    function play() {
      if (ref.current.isPlaying()) return;
      const choices = plants.filter(plant => plant !== lastPlant);
      lastPlant = choices[Math.floor(Math.random() * choices.length)];
      render(lastPlant);
      ref.current.seekTo(motion.matches ? illustrationFrames - 1 : 0);
      if (!motion.matches) ref.current.play();
    }
    folder.addEventListener('pointerenter', (event) => {
      if (!tapToOpen.matches && event.pointerType === 'mouse') play();
    });
    folder.addEventListener('click', (event) => {
      if (!tapToOpen.matches || !animateNavigation(event) || ref.current.getCurrentFrame() === illustrationFrames - 1) return;
      event.preventDefault();
      opening = true;
      folder.classList.add('is-opening');
      play();
    });
    ref.current.addEventListener('ended', () => {
      if (opening) location.assign(folder.href);
    });
    window.addEventListener('pageshow', (event) => {
      if (!event.persisted || !opening) return;
      opening = false;
      folder.classList.remove('is-opening');
      ref.current.seekTo(0);
    });
    return;
  }

  let request;
  let entered = false;
  let opening = false;

  function animate(to, onDone) {
    const from = ref.current.getCurrentFrame();
    cancelAnimationFrame(request);
    if (motion.matches || to === from) {
      ref.current.seekTo(to);
      onDone?.();
      return;
    }
    const start = performance.now();
    const direction = Math.sign(to - from);
    function tick(now) {
      const distance = Math.min(Math.abs(to - from), Math.round((now - start) * fps * hoverSpeed / 1000));
      ref.current.seekTo(from + direction * distance);
      if (distance < Math.abs(to - from)) request = requestAnimationFrame(tick);
      else onDone?.();
    }
    request = requestAnimationFrame(tick);
  }

  const peek = () => animate(openFrame);
  const rest = () => {
    if (!opening && !entered && !folder.matches(':focus-visible')) animate(idleFrame);
  };
  folder.addEventListener('pointerenter', (event) => {
    if (tapToOpen.matches || opening || event.pointerType !== 'mouse') return;
    entered = true;
    peek();
  });
  folder.addEventListener('pointerleave', () => { entered = false; rest(); });
  folder.addEventListener('focus', () => {
    if (!tapToOpen.matches && !opening && folder.matches(':focus-visible')) peek();
  });
  folder.addEventListener('blur', rest);
  folder.addEventListener('click', (event) => {
    if (!tapToOpen.matches || !animateNavigation(event)) return;
    event.preventDefault();
    if (opening) return;
    opening = true;
    folder.classList.add('is-opening');
    animate(openFrame, () => setTimeout(() => location.assign(folder.href), 120));
  });
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted || !opening) return;
    opening = false;
    folder.classList.remove('is-opening');
    ref.current.seekTo(idleFrame);
  });
});
