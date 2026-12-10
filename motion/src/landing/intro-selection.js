import {Easing, interpolate} from 'remotion';

export const introWidth = 540;
export const introHeight = 86;
export const introFps = 60;
export const introTerms = [
  ['Zejie', 102.96],
  ['Software Engineer', 407.86],
  ['designing', 225.41],
  ['building', 184.51],
  ['experimenting', 329.86],
];

const step = 96;
const resize = 17;
export const introFrames = step * introTerms.length + resize + 1;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const ease = Easing.bezier(.22, .78, .19, 1);

export function introPose(frame) {
  const phrase = Math.floor(frame / step);
  const index = phrase % introTerms.length;
  const local = frame - phrase * step;
  const previous = introTerms[phrase === 0 ? 0 : (phrase - 1) % introTerms.length][1];
  const width = 27 + interpolate(local, [0, resize], [previous, introTerms[index][1]], {...clamp, easing: ease});
  const fadeIn = phrase === 0 ? 1 : interpolate(local, [9, resize], [0, 1], {...clamp, easing: ease});
  const fadeOut = interpolate(local, [step - 6, step], [1, 0], clamp);
  const left = (introWidth - width) / 2;
  return {left, right: left + width, width, opacity: introTerms.map((_, term) => term === index ? fadeIn * fadeOut : 0)};
}
