import {readFile, writeFile} from 'node:fs/promises';
import {introFps, introFrames, introHeight, introPose, introTerms, introWidth} from './src/landing/intro-selection.js';

const poses = Array.from({length: introFrames}, (_, frame) => introPose(frame));
const font = await readFile(new URL('../assets/fonts/Poppins-Medium.woff2', import.meta.url));
const duration = (introFrames - 1) / introFps;

function track(attribute, values) {
  const samples = values.map((value) => Number(value.toFixed(3)));
  const keyframes = samples.flatMap((value, frame) => (
    value === samples[frame - 1] && value === samples[frame + 1] ? [] : [[frame, value]]
  ));
  const times = keyframes.map(([frame]) => Number((frame / (introFrames - 1)).toFixed(6))).join(';');
  const data = keyframes.map(([, value]) => value).join(';');
  return `<animate attributeName="${attribute}" dur="${duration}s" fill="freeze" keyTimes="${times}" values="${data}"/>`;
}

function selection(animate) {
  const {left, right, width} = poses[0];
  const property = (attribute, key) => animate ? track(attribute, poses.map(pose => pose[key])) : '';
  const edge = (key, x, cy) => `<line x1="${x}" x2="${x}" y1="14" y2="72" stroke="#3c78ad" stroke-width="1.5">${property('x1', key)}${property('x2', key)}</line>
  <circle cx="${x}" cy="${cy}" r="6" fill="#0866dc">${property('cx', key)}</circle>`;
  const text = (term, textWidth, index) => `<text x="270" y="58" textLength="${textWidth}" lengthAdjust="spacing" opacity="${index === 0 ? 1 : 0}">${term}${animate ? track('opacity', poses.map(pose => pose.opacity[index])) : ''}</text>`;
  return `<rect x="${left}" y="14" width="${width}" height="58" fill="#c5dcef">${property('x', 'left')}${property('width', 'width')}</rect>
  ${edge('left', left, 10)}
  ${edge('right', right, 76)}
  ${(animate ? introTerms : introTerms.slice(0, 1)).map(([term, textWidth], index) => text(term, textWidth, index)).join('\n  ')}`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${introWidth}" height="${introHeight}" viewBox="0 0 ${introWidth} ${introHeight}">
  <title>Zejie, Software Engineer. Designing, building, experimenting.</title>
  <style>
    @font-face { font-family: Poppins; src: url(data:font/woff2;base64,${font.toString('base64')}) format('woff2'); font-weight: 500; }
    text { fill: #211e2b; font: 500 48px Poppins, sans-serif; text-anchor: middle; letter-spacing: -1.68px; }
    .still { display: none; }
    @media (prefers-reduced-motion: reduce) { .animated { display: none; } .still { display: inline; } }
  </style>
  <g class="animated">${selection(true)}</g>
  <g class="still">${selection(false)}</g>
</svg>\n`;
await writeFile(new URL('../assets/landing/intro.svg', import.meta.url), svg);
