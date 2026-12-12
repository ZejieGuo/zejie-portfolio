import React from 'react';
import {createRoot} from 'react-dom/client';
import {Player} from '@remotion/player';
import {flushSync} from 'react-dom';
import {FolderAnimation, folderFps, folderIdleFrame, folderOpenFrame, folderPreviewMs} from './folders.jsx';
import {IllustrationFolder, illustrationFrames, plants} from './illustrations.jsx';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const narrowScreen = matchMedia('(max-width: 680px)');
const mobileFolderPreviewMs = 600;
const mobileBackPreviewMs = 240;
const mobileBackExitMs = 155;
let openingFolder;

function mountFolder(folder) {
  const kind = folder.dataset.object;
  const back = kind === 'back';
  const illustration = kind === 'illustrations';
  const idleFrame = illustration ? 0 : folderIdleFrame;
  const openFrame = illustration ? illustrationFrames - 1 : folderOpenFrame;
  const ref = React.createRef();
  const root = createRoot(folder.querySelector('.object-player'));
  const render = (plant, closingFrom) => root.render(
    <Player ref={ref} component={illustration ? IllustrationFolder : FolderAnimation}
      inputProps={illustration ? {plant, closingFrom} : {kind}} fps={folderFps}
      durationInFrames={openFrame + 1} initialFrame={idleFrame}
      compositionWidth={320} compositionHeight={250} style={{width: '100%', height: '100%'}}
      controls={false} clickToPlay={false} doubleClickToFullscreen={false}
      spaceKeyToPlayOrPause={false} numberOfSharedAudioTags={0} acknowledgeRemotionLicense />,
  );
  flushSync(() => render(plants[0]));

  let frameRequest = 0;
  let exitTimer;
  let entered = false;
  let lastPlant;
  let closing = false;

  function animateTo(target, from = ref.current.getCurrentFrame()) {
    cancelAnimationFrame(frameRequest);
    const previewMs = narrowScreen.matches
      ? (back ? mobileBackPreviewMs : mobileFolderPreviewMs)
      : (back ? 420 : folderPreviewMs);
    const duration = previewMs * Math.abs(target - from) / (openFrame - idleFrame);
    const start = performance.now();

    function draw(now) {
      const progress = reducedMotion.matches || !duration ? 1 : Math.min(1, (now - start) / duration);
      ref.current.seekTo(Math.round(from + (target - from) * progress));
      frameRequest = progress < 1 ? requestAnimationFrame(draw) : 0;
      if (progress === 1 && openingFolder === folder && !back) {
        exitTimer = setTimeout(() => location.assign(folder.href), 120);
      }
    }
    draw(start);
  }

  function preview() {
    if (illustration) {
      closing = false;
      const choices = plants.filter(plant => plant !== lastPlant);
      lastPlant = choices[Math.floor(Math.random() * choices.length)];
      const startFrame = reducedMotion.matches ? openFrame : idleFrame;
      flushSync(() => {
        ref.current.seekTo(startFrame);
        render(lastPlant);
      });
      animateTo(openFrame, startFrame);
    } else {
      animateTo(openFrame);
    }
  }

  function rest() {
    if (openingFolder === folder || entered || folder.matches(':focus-visible')) return;
    if (illustration) {
      const currentFrame = ref.current.getCurrentFrame();
      if (closing || currentFrame === idleFrame) return;
      closing = true;
      flushSync(() => {
        ref.current.seekTo(idleFrame);
        render(lastPlant, currentFrame);
      });
      animateTo(openFrame, idleFrame);
    } else {
      animateTo(idleFrame);
    }
  }

  folder.addEventListener('pointerenter', (event) => {
    if (narrowScreen.matches || openingFolder || event.pointerType !== 'mouse') return;
    entered = true;
    preview();
  });
  folder.addEventListener('pointerleave', () => { entered = false; rest(); });
  folder.addEventListener('focus', () => {
    if (!narrowScreen.matches && !openingFolder && !entered && folder.matches(':focus-visible')) preview();
  });
  folder.addEventListener('blur', rest);
  folder.addEventListener('click', (event) => {
    if (!narrowScreen.matches || reducedMotion.matches || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    if (openingFolder) return;
    openingFolder = folder;
    folder.classList.add('is-opening');
    if (illustration && !closing && ref.current.getCurrentFrame() === openFrame && !frameRequest) animateTo(openFrame);
    else preview();
    if (back) exitTimer = setTimeout(() => location.assign(folder.href), mobileBackExitMs);
  });
  window.addEventListener('pagehide', () => {
    if (openingFolder !== folder) return;
    cancelAnimationFrame(frameRequest);
    clearTimeout(exitTimer);
  });

  window.addEventListener('pageshow', (event) => {
    if (!event.persisted || openingFolder !== folder) return;
    frameRequest = 0;
    openingFolder = undefined;
    folder.classList.remove('is-opening');
    ref.current.seekTo(idleFrame);
  });
}

document.querySelectorAll('a[data-object]').forEach(mountFolder);
