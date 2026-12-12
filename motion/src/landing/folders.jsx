import React, {useId} from 'react';
import {Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig} from 'remotion';
import {FolderCanvas, FolderParts, blue, deepBlue, folderBack, folderFront, folderFrontTop, ink, light, morph} from './folder-art.jsx';

export const folderFps = 60;
export const folderPreviewMs = 1300;
export const folderIdleFrame = 28;
export const folderOpenFrame = 192;

const laptopFront = 'M47 143 Q47 132 60 132 L262 132 Q275 132 275 143 L275 233 Q275 246 262 246 L60 246 Q47 246 47 233 Z';
const laptopWithTab = 'M47 130 Q47 117 60 117 L104 117 Q111 117 116 127 Q118 132 127 132 L262 132 Q275 132 275 143 L275 233 Q275 246 262 246 L60 246 Q47 246 47 233 Z';
const cupBack = 'M48 142 Q48 130 60 130 L105 130 Q115 130 120 130 Q130 130 137 130 L202 130 Q214 130 214 142 L214 234 Q214 246 202 246 L60 246 Q48 246 48 234 Z';
const cupFront = 'M48 142 Q48 130 60 130 L178 130 Q190 130 190 142 L190 234 Q190 246 178 246 L60 246 Q48 246 48 234 Z';
const houseBack = 'M87 80 Q89 65 101 65 L140 65 Q149 65 153 75 Q155 81 164 81 L228 81 Q238 81 239 93 L253 227 Q255 245 241 245 L71 233 Q60 231 62 219 Z';
const houseFrontTop = 'M98 98 Q97 85 111 85 L230 85 Q241 85 242 97';
const houseFront = `${houseFrontTop} L257 230 Q259 246 245 246 L120 246 Q107 246 106 232 Z`;
const folderSnow = `${folderFrontTop} L275 164 L259 161 L241 164 L221 161 L201 164 L181 161 L161 164 L141 161 L121 164 L101 161 L81 164 L47 162 Z`;
const houseSnow = `${houseFrontTop} L243 105 L232 100 L222 103 L208 100 L194 103 L180 100 L166 103 L152 100 L138 103 L124 100 L111 104 L98 102 Z`;

const ease = Easing.bezier(.21, .73, .24, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const between = (value, start, end) => interpolate(value, [start, end], [0, 1], clamp);

function projectLaptopPath(path, hinge, width, depth, spread) {
  return path.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => {
    const distanceFromHinge = (246 - Number(y)) / 114;
    const projectedX = 161 + (Number(x) - 161) * (width + spread * distanceFromHinge);
    const projectedY = hinge + depth * distanceFromHinge;
    return `${projectedX} ${projectedY}`;
  });
}

const laptopScreen = 'M58 145 Q58 142 61 142 L261 142 Q264 142 264 145 L264 231 Q264 234 261 234 L61 234 Q58 234 58 231 Z';

function CrtScreen({time, project}) {
  const clipId = `crt-${useId().replaceAll(':', '')}`;
  const glass = project(laptopScreen);
  const brightness = between(time, 2.04, 2.13);
  const halfWidth = interpolate(time, [2.04, 2.19], [8, 103], {...clamp, easing: ease});
  const halfHeight = interpolate(time, [2.32, 2.76], [.8, 46], {...clamp, easing: Easing.bezier(.42, .04, .22, 1)});
  const screenColor = interpolateColors(time, [2.55, 2.76, 2.99], ['#fff', '#fbffff', '#e4eeeb']);
  const glow = brightness * (1 - between(halfHeight, 2, 9));
  const band = (width, height) => project(`M${161 - width} ${188 - height} L${161 + width} ${188 - height} L${161 + width} ${188 + height} L${161 - width} ${188 + height} Z`);

  return (
    <>
      <defs><clipPath id={clipId}><path d={glass} /></clipPath></defs>
      <path d={glass} fill="#050608" />
      <g clipPath={`url(#${clipId})`}>
        <path d={band(halfWidth + 4, halfHeight + 3.5)} fill="#a4e8ff" opacity={glow * .28} />
        <path d={band(halfWidth, halfHeight)} fill={screenColor} opacity={brightness} />
      </g>
      <path d={glass} fill="none" stroke={ink} />
    </>
  );
}

function Laptop({time}) {
  const layDown = interpolate(time, [.48, 1.25, 4.82, 5.32], [0, 1, 1, 0], {...clamp, easing: ease});
  const lidAngle = interpolate(time, [1.32, 2.64, 4.01, 4.81], [0, 108, 108, 0], {...clamp, easing: ease});
  const eyeAngle = 34;
  const radians = Math.PI / 180;
  const closedDepth = 64;
  const spread = .21;
  const hinge = 246 - closedDepth * layDown;
  const panelWidth = 1 - .14 * layDown;
  const laidDownDepth = closedDepth * Math.sin((eyeAngle - lidAngle) * radians) / Math.sin(eyeAngle * radians);
  const lidDepth = -114 * (1 - layDown) + laidDownDepth * layDown;
  const lidSpread = spread * layDown * Math.max(0, Math.cos(lidAngle * radians));
  const fitted = between(layDown, .4, .98);
  const inside = lidAngle > eyeAngle;
  const base = between(layDown, .66, .98);
  const outerLid = morph(folderBack, laptopWithTab, fitted);
  const outerColor = interpolateColors(fitted, [0, 1], [deepBlue, blue]);
  // The lid and base share a closed projection, with the lid's tab overhanging the straight base.
  const lidPath = (path) => projectLaptopPath(path, hinge, panelWidth, lidDepth, lidSpread);
  const basePath = (path) => projectLaptopPath(path, hinge, panelWidth, closedDepth * base, spread * base);
  return (
    <>
      {base > 0 && (
        <g stroke={ink}>
          <path d={basePath(laptopFront)} fill={blue} />
          <path d={basePath('M68 230 L254 230 L254 184 L68 184 Z')} fill={deepBlue} strokeWidth="1.05" />
          <path d={basePath('M68 215 L254 215 M68 199 L254 199 M91 230 L91 184 M114 230 L114 184 M138 230 L138 184 M161 230 L161 199 M184 230 L184 184 M208 230 L208 184 M231 230 L231 184')}
            fill="none" strokeWidth=".85" />
          <path d={basePath('M136 171 L186 171 L186 150 L136 150 Z')} fill="none" strokeWidth="1.05" />
        </g>
      )}
      {inside ? (
        <>
          <path d={lidPath(laptopWithTab)} fill={blue} stroke={ink} />
          <CrtScreen time={time} project={lidPath} />
        </>
      ) : (
        <>
          <path d={lidPath(outerLid)} fill={outerColor} stroke={ink} />
          <path d={lidPath(morph(folderFront, laptopFront, fitted))} fill={blue} stroke={ink} opacity={1 - fitted} />
          <path d={lidPath('M57 147 Q60 145 68 145 L256 145')} fill="none" stroke={light} strokeWidth=".8" opacity={1 - fitted} />
        </>
      )}
    </>
  );
}

function Coffee({open, time}) {
  const grip = interpolate(time, [1.02, 1.94, 4.04, 4.58], [0, 1, 1, 0], {...clamp, easing: ease});
  const lift = interpolate(time, [1.95, 2.56, 3.59, 3.98], [0, -9, -9, 0], {...clamp, easing: ease});
  const gripOffset = `translate(${142 * (1 - grip)} ${9 * (1 - grip)})`;
  const steam = between(time, 1.69, 2.35) * (1 - between(time, 3.86, 4.23));
  const sway = 4 * Math.sin((time - 2) * 2.8);
  const steamPath = `M118 128c9-11 26-13 18-27-5-8-27-9-27-23 0-5 3-10 ${9 + sway} -17`;

  return (
    <g transform={`translate(0 ${lift})`}>
      <g fill="none" stroke="#706a5e" opacity={steam}>
        <path d={steamPath} strokeWidth="6" opacity=".08" />
        <path d={steamPath} strokeWidth="2.6" opacity=".36" />
      </g>
      <path d="M195 140c1-13 11-20 17-14q7 7 7 23Z" fill="#edab8a" stroke={ink} strokeWidth="1.25"
        transform={gripOffset} />
      <FolderParts back={cupBack} front={cupFront} amount={open} />
      <g transform={gripOffset} stroke={ink} strokeWidth="1.25">
        <path d="M196 144q14-2 35-11 12-4 21 2l29 24q9 8 10 19l1 17q1 9-3 22l-3 26q-1 15-14 22-13 7-24 4-11-4-15-17-3-11-11-17l-18-14q-12-9-10-18 1-5 6-8-4-6-1-12 1-4 4-6-6-6-4-14l-3 1q-9 0-11-8-2-8 11-12Z" fill="#f1ac8b" />
        <path d="M196 145q3-1 6-1 0 6-4 11-5 4-11 1l-1-3q1-6 10-8Z" fill="#ffccb1" strokeWidth=".8" />
        <path d="M198 163q13-1 25-6 12 13 43 19M203 177c14-2 28 10 51 11M200 194c16-4 31 14 51 16"
          fill="none" stroke="#925848" strokeWidth="1.15" />
      </g>
    </g>
  );
}

function House({open}) {
  const details = between(open, .58, .98);

  return (
    <>
      <FolderParts back={houseBack} front={houseFront} amount={open} highlightEnd="M107 90 Q110 88 118 88 L226 88">
        <g opacity={details}>
          <path d="M97 84 112 244 71 233Z" fill="#fff8eb" stroke={ink} />
          <path d="m89 154 9 2 1 12-11-2Zm-4 22 15 3 1 13-17-4Z" fill="#ffcf80" stroke={ink} strokeWidth="1.05" />
          <path d="M80 235l5-25q.5-3 3-2l14 4 3 30Z" fill={deepBlue} stroke={ink} strokeWidth="1.05" />
          <circle cx="97" cy="225" r="1.2" fill="#fff8eb" />
        </g>
      </FolderParts>
      <path d={morph(folderSnow, houseSnow, open)} fill="#fffaf3" stroke={ink} opacity={between(open, .88, 1)} />
    </>
  );
}

function BackFolder({time}) {
  const turnEnd = 1.5;
  const timing = {...clamp, easing: ease};
  const angle = interpolate(time, [folderIdleFrame / folderFps, turnEnd], [0, 90], timing);
  const swing = interpolate(time, [turnEnd + .12, folderOpenFrame / folderFps], [0, 71 * Math.PI / 180], timing);
  const depth = Math.cos(swing);
  const tilt = -.14 * Math.sin(swing);
  // The bottom edge becomes the left hinge after the clockwise turn.
  const hinge = 246;
  const frontTransform = `matrix(1 0 ${tilt} ${depth} ${-hinge * tilt} ${hinge * (1 - depth)})`;
  return (
    <g transform={`rotate(${angle} 161 181.5)`}>
      <FolderParts front={folderFront} amount={0} frontTransform={frontTransform}>
        {swing > 0 && (
          <>
            <path d={folderFront} fill="#197c92" stroke={ink} />
            {/* Counter-rotate the approved pose so it stays upright inside the doorway. */}
            <g transform="rotate(-90 161 181.5)">
              <g transform="translate(160 179) scale(-1.12 1.13)" fill="#092b3a" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="-2" cy="-44" r="7.2" />
                <path d="M-4-32Q2-35 6-30L9-2 6 10-6 10-9-1-9-24Q-9-30-4-32Z" />
                <path d="M-5-27-16-13-18-1 M3-26 12-13 19-7 M-2 4-12 31-22 49 M4 5 10 31 16 51"
                  fill="none" stroke="#092b3a" strokeWidth="6.5" />
              </g>
            </g>
          </>
        )}
      </FolderParts>
    </g>
  );
}

const folderForms = {work: Laptop, 'side-project': Coffee, about: House, back: BackFolder};

export function FolderAnimation({kind}) {
  const Form = folderForms[kind];
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const time = frame / fps;
  const open = interpolate(time, [.48, 1.92, 4.03, 5.28], [0, 1, 1, 0], {...clamp, easing: ease});
  return (
    <FolderCanvas viewBox={kind === 'back' ? '0 47 320 269' : undefined}>
      <Form open={open} time={time} />
    </FolderCanvas>
  );
}
