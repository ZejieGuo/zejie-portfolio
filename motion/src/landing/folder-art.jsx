import React from 'react';

export const ink = '#172e36';
export const blue = '#00add1';
export const deepBlue = '#008caf';
export const light = '#9fdfeb';
export const folderBack = 'M47 130 Q47 117 60 117 L104 117 Q111 117 116 127 Q118 132 127 132 L264 132 Q275 132 275 143 L275 231 Q275 244 262 244 L60 244 Q47 244 47 231 Z';
export const folderFrontTop = 'M47 153 Q47 142 60 142 L263 142 Q275 142 275 154';
export const folderFront = `${folderFrontTop} L275 233 Q275 246 262 246 L60 246 Q47 246 47 233 Z`;

export function morph(from, to, amount) {
  const coordinates = /-?\d*\.?\d+/g;
  const end = to.match(coordinates).map(Number);
  let index = 0;
  return from.replace(coordinates, (value) => {
    return (Number(value) + (end[index++] - Number(value)) * amount).toFixed(3);
  });
}

const folderHighlight = 'M57 147 Q60 145 68 145 L256 145';

export function FolderParts({back = folderBack, front, amount, filter, frontTransform, highlightEnd, children}) {
  const highlightLength = Math.min(1, (1 - amount) / .25);
  return (
    <>
      <path d={morph(folderBack, back, amount)} fill={deepBlue} stroke={ink} filter={filter} />
      {children}
      <g transform={frontTransform}>
        <path d={morph(folderFront, front, amount)} fill={blue} stroke={ink} filter={filter} />
        {highlightEnd ? (
          amount < 1 && (
            <path d={morph(folderHighlight, highlightEnd, amount)} fill="none" stroke={light} strokeWidth=".8"
              pathLength="1" strokeDasharray={`${highlightLength} 1`} />
          )
        ) : (
          <path d={folderHighlight} fill="none" stroke={light} strokeWidth=".8" opacity={1 - amount} />
        )}
      </g>
    </>
  );
}

export function FolderCanvas({children, viewBox = '0 36 320 250'}) {
  return (
    <svg viewBox={viewBox} width="100%" height="100%" overflow="hidden" aria-hidden="true"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}
