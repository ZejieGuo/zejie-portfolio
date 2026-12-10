import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Daisies, Grass, TrailingPlant} from './plants.jsx';
import {folderBack, folderFront} from './folders.jsx';

export const plants = ['daisies', 'grass', 'trailing'];
export const illustrationFps = 30;
export const illustrationFrames = 202;
const ink = '#172e36';
const frontBlue = '#00add1';
const tabBlue = '#008caf';
const canRed = '#d74b35';
const ease = Easing.bezier(.26, .12, .29, 1);
const range = (time, samples, values) => interpolate(time, samples, values, {
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease,
});

function PaperGrain() {
  return (
    <defs>
      <filter id="ink-grain" x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".92" numOctaves="3" seed="11" result="noise" />
        <feColorMatrix in="noise" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 .11" />
        <feComposite in2="SourceGraphic" operator="in" result="clipped" />
        <feBlend in="SourceGraphic" in2="clipped" mode="soft-light" />
      </filter>
    </defs>
  );
}

// Lower the front seam without changing the folder's outer footprint.
const planterFront = 'M47 162 Q47 151 60 151 L263 151 Q275 151 275 163 L275 233 Q275 246 262 246 L60 246 Q47 246 47 233 Z';

function morph(from, to, amount) {
  const end = to.match(/-?\d+/g).map(Number);
  let index = 0;
  return from.replace(/-?\d+/g, value => {
    const start = Number(value);
    return (start + (end[index++] - start) * amount).toFixed(3);
  });
}

function FolderPot({open, children, foreground}) {
  return (
    <>
      <path d={folderBack} fill={tabBlue} stroke={ink} strokeWidth="1.5"
        filter="url(#ink-grain)" />
      <path d="M49 153Q52 145 63 145H259Q268 145 273 153V168H49Z" fill="#12687f" opacity={open * .82} />
      {children}
      <path d={morph(folderFront, planterFront, open)} fill={frontBlue} stroke={ink} strokeWidth="1.5"
        filter="url(#ink-grain)" />
      <path d="M57 147q3-2 11-2h188" fill="none" stroke="#9fdfeb" strokeWidth=".8" opacity={1 - open} />
      {foreground}
    </>
  );
}

// Drawn in the reference's pouring pose, with the pivot at the center of the can.
const canPivot = {x: 367, y: 195};
const canSize = .22;
const roseCenter = {x: 128, y: 380};
const pouringAngle = -28;

function WateringCan({pose}) {
  const {x, y, angle, scale} = pose;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle - pouringAngle}) scale(${scale * canSize}) translate(${-canPivot.x} ${-canPivot.y})`}
      filter="url(#ink-grain)" stroke="#662f26" strokeWidth="3.8">
      <path d="M329 100Q407 132 497 178Q505 182 504 190C497 242 470 286 431 314C381 302 318 266 253 233Z" fill={canRed} />
      <path d="M465 163L495 176Q505 181 504 190C497 242 470 286 431 314L404 303C444 275 481 222 488 174Z" fill="#c34834" />
      <path d="M329 101L366 116C369 135 348 173 327 203C312 224 298 241 286 249L252 233Z" fill="#bd4230" />
      <path d="M257 226C269 196 298 145 318 117Q328 102 333 110C339 123 322 158 301 191C281 221 262 239 253 233Z" fill="#e06348" />
      <path d="M280 193C285 178 307 141 320 127Q325 121 323 132C320 146 309 169 302 186Q295 197 281 196Z" fill="#873124" />
      <path d="M256 199C226 179 223 142 235 109C252 61 301 30 358 31C415 32 462 61 476 106C483 129 481 149 474 168Q455 167 443 155C456 118 442 86 410 66C386 50 353 47 326 55C289 64 262 91 256 123C251 147 260 168 276 183Q280 193 270 201Q263 205 256 199Z" fill="#b84431" />
      <path d="M170 347L383 289Q394 289 404 301L176 367Z" fill="#bd4431" />
      <path d="M234 325L279 247Q285 243 289 250L247 333Q238 341 234 325Z" fill="#d0553e" />
      <path d="M131 357L168 348Q178 353 181 374L145 394Z" fill="#e06348" />
      <path d="M113 340C124 335 140 357 149 378C158 399 158 416 149 420C140 426 125 400 118 383C110 364 105 345 113 340Z" fill="#b94733" />
      <path d="M117 351l2 4m5 0 2 4m-8 1 2 4m10 0 2 4m-7 0 2 4m9 0 2 4m-12 2 2 4m9 0 2 4m-8-2 2 4m8 0 2 4m-5 3 2 4m4-1 2 4m-3 3 2 4" fill="none" stroke="#713124" strokeWidth="2.4" />
    </g>
  );
}

function Water({time, pose}) {
  const start = 1.85;
  const stop = 4.86;
  const flight = .48;
  const angle = (pose.angle - pouringAngle) * Math.PI / 180;
  const nozzleX = (roseCenter.x - canPivot.x) * canSize;
  const nozzleY = (roseCenter.y - canPivot.y) * canSize;
  const x = pose.x + pose.scale * (nozzleX * Math.cos(angle) - nozzleY * Math.sin(angle));
  const y = pose.y + pose.scale * (nozzleX * Math.sin(angle) + nozzleY * Math.cos(angle));
  const last = Math.floor((time - start) / .034);
  return (
    <g fill="none" strokeLinecap="round">
      {Array.from({length: 22}, (_, i) => {
        const index = last - i;
        const emission = start + index * .034;
        const age = (time - emission) / flight;
        if (index < 0 || emission > stop || age < 0 || age > 1) return null;
        const lane = Math.sin(index * 2.72);
        const dx = -39 + lane * 17;
        const dy = 152 - y;
        const dropX = x + dx * age;
        const dropY = y + dy * age ** 1.7;
        return (
          <g key={index} opacity={Math.min(1, (1 - age) * 3)}>
            <path d={`M${dropX} ${dropY}l${dx * .09} ${2 + age * 4}`} stroke={index % 3 === 0 ? '#f1fafb' : '#91c7d6'} strokeWidth={index % 4 === 0 ? 1.4 : .72} />
            <circle cx={dropX + 4 + 3 * lane} cy={dropY + 2} r=".48" fill="#8dc2d3" />
          </g>
        );
      })}
    </g>
  );
}

export function IllustrationFolder({plant}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const time = frame / fps;
  const open = range(time, [.30, 1.14], [0, 1]);
  const rise = range(time, [.72, 1.75, 5.58, 6.54], [0, 1, 1, 0]);
  const pour = range(time, [1.26, 1.85, 5.34, 5.58], [0, 1, 1, 0]);
  const pose = {
    x: 170 + 93 * rise ** 2,
    y: 187 - 107 * rise,
    scale: 1.04,
    angle: 5 + (pouringAngle - 5) * pour,
  };
  return (
    <svg viewBox="0 36 320 250" width="100%" height="100%" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <PaperGrain />
      <WateringCan pose={pose} />
      <FolderPot open={open} foreground={plant === 'trailing' && <TrailingPlant time={time} foreground />}>
        <g filter="url(#ink-grain)">
          {plant === 'grass' && <Grass time={time} />}
          {plant === 'daisies' && <Daisies time={time} />}
          {plant === 'trailing' && <TrailingPlant time={time} />}
        </g>
        <Water time={time} pose={pose} />
      </FolderPot>
    </svg>
  );
}
