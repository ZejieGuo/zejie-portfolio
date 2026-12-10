import React from 'react';
import {Easing} from 'remotion';

const growEase = Easing.bezier(.38, 0, .62, 1);
const greens = ['#487848', '#789858', '#365e3a', '#78a858', '#588838'];
const botanicalInk = '#293f29';
const grow = (progress, stagger) => growEase(progress ** (1 + stagger));

const blades = [
  [76, 'M-5 0C-21-16-42-37-66-33C-47-44-18-30 5 0Z'],
  [86, 'M-4 0C-14-35-33-75-49-78C-54-79-60-73-67-60C-60-88-44-91-25-59C-13-38 1-16 4 0Z'],
  [102, 'M-5 0C-18-46-41-82-57-94C-29-82-4-48 5 0Z'],
  [120, 'M-4 0C-21-31-44-52-65-48C-55-61-27-52 6 0Z'],
  [130, 'M-5 0C-1-29-7-71-24-85C-6-78 7-51 4 0Z'],
  [144, 'M-5 0C-9-38 1-80 19-99C8-77 3-54 4 0Z'],
  [150, 'M-5 0C9-43 34-64 64-60C43-69 16-56 4 0Z'],
  [160, 'M-5 0C3-29 12-63 40-77C51-82 58-76 62-70C54-76 48-79 41-73C17-56 9-25 4 0Z'],
  [178, 'M-5 0C1-42 20-78 41-94C29-78 15-47 4 0Z'],
  [194, 'M-5 0C8-26 36-45 63-39C46-49 14-40 5 0Z'],
  [213, 'M-5 0C17-30 45-19 59 1C38-17 21-19 5 0Z'],
  [206, 'M-4 0C19-21 48 5 58 31C51 1 22-29 6 0Z'],
  [69, 'M-6 0C-29-16-59-3-63 27C-65-1-43-30 4 0Z'],
  [85, 'M-5 0C-18-29-50-21-66 6C-54-30-22-36 5 0Z'],
  [109, 'M-5 0C-4-31 24-54 47-51C61-50 68-43 70-36C64-42 58-47 47-47C25-46 9-25 5 0Z'],
  [132, 'M-6 0C-30-31-59-63-82-62C-51-68-18-35 3 0Z'],
  [148, 'M-7 0C-21-28-39-61-63-66C-75-69-77-56-76-53C-81-65-70-75-59-72C-34-70-10-31 3 0Z'],
  [168, 'M-5 0C3-38 26-85 45-96C31-79 18-43 6 0Z'],
  [190, 'M-6 0C8-22 35-58 67-57C43-50 21-26 5 0Z'],
  [217, 'M-4 0C5-22 23-50 46-64C33-45 21-29 4 0Z'],
];

export function Grass({progress}) {
  return (
    <g stroke={botanicalInk} strokeWidth=".65">
      {blades.map(([x, shape], index) => {
        const growth = grow(progress, (index % 7) * .042);
        const breeze = Math.sin(progress * 11 + index * .66) * 1.5 * growth;
        return <path key={shape} d={shape} fill={greens[index % greens.length]} transform={`translate(${x} 155) rotate(${breeze}) scale(${growth})`} />;
      })}
    </g>
  );
}

// The different sizes form a curved canopy. Smaller blooms recede into the rear.
const blooms = [
  [94,86,6],[115,87,7],[129,81,6],[151,80,6],[174,78,6],[185,93,6],[203,104,6],
  [81,106,6],[108,110,7],[131,99,7],[147,99,7],[168,103,7],[187,112,7],[206,119,6],
  [91,96,7],[106,81,8],[125,73,8],[144,70,8],[163,73,7],[181,83,8],[199,96,8],
  [74,110,7],[89,113,8],[104,98,9],[120,94,9],[138,87,9],[156,90,10],[174,96,9],[190,106,9],[210,111,8],
  [70,129,7],[88,129,9],[105,121,9],[122,110,9],[142,109,10],[161,113,9],[179,118,10],[198,125,9],[215,130,7],
  [101,135,7],[121,130,8],[142,128,8],[162,130,8],[181,133,7],
];

export function Daisies({progress}) {
  return (
    <g>
      {blooms.map(([x,y], i) => {
        const base = 143 + (x - 143) * .81;
        const size = grow(progress, i % 6 * .052);
        const headX = base + (x - base) * size;
        const headY = 157 + (y - 157) * size;
        const leaves = Math.max(0, size - .15) * .95;
        return size > 0 && (
          <g key={i}>
            <path d={`M${base} 156 Q${base} ${headY + 11} ${headX} ${headY}`} fill="none" stroke={greens[i % greens.length]} strokeWidth=".72" />
            <g transform={`translate(${base} ${156 - (156 - y) * size * .37}) rotate(${(i % 5 - 2) * 12}) scale(${leaves})`} fill={greens[(i + 1) % greens.length]} stroke={botanicalInk} strokeWidth=".34">
              <path d="M0 1C-5-2-8-7-11-14C-9-13-8-12-8-13L-6-9L-6-11C-2-8 0-4 0 1Z" />
              <path d="M0-2C1-9 6-14 12-16L10-12L11-13C7-7 4-4 0-2Z" />
            </g>
          </g>
        );
      })}
      {blooms.map(([x,y,radius], i) => {
        const size = grow(progress, i % 6 * .052);
        const base = 143 + (x - 143) * .81;
        const bloom = Math.max(0, (size - .47) / .53);
        return bloom > 0 && (
          <g key={i} transform={`translate(${base + (x - base) * size} ${157 + (y - 157) * size}) rotate(${i * 13}) scale(${radius / 9 * bloom})`}>
            {Array.from({length: 11}, (_, petal) => (
              <path key={petal} d="M-.85-1.8C-1.6-3.4-1.9-6.7-1-8.3Q0-9.5 1-8.3C1.8-6.9 1.7-3.5.85-1.8Z"
                fill={(petal + i) % 5 === 0 ? '#ede0ab' : '#fff6d6'}
                transform={`rotate(${petal * 360 / 11}) scale(1 ${.91 + (petal % 3) * .048})`} />
            ))}
            <circle r="3.24" fill="#edbd4d" />
            <path d="M-1.6-.9h.35m2.1 1h.35m-1.45 1.1h.25m1.05-2.2h.35" stroke="#9e6c2e" strokeWidth=".5" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
}

const trails = [
  [74,'M0 0C-20-18-33-4-36 15S-48 51-53 70',[[-12,-7,-128],[-25,-4,106],[-35,8,74],[-39,23,-45],[-45,45,51],[-52,65,15]],true],
  [99,'M0 0C-8-13-27-2-24 21S-36 57-30 77',[[-12,-5,171],[-21,1,-93],[-24,14,92],[-25,30,-50],[-32,46,72],[-32,62,-25],[-30,76,15]],true],
  [133,'M0 0C15 11-10 27 4 44S34 64 27 87Q26 98 38 101',[[6,9,-52],[0,25,66],[4,42,-50],[22,59,58],[29,77,-36],[37,100,-32]],true],
  [198,'M0 0C17-20 29-5 34 12S44 43 55 59',[[10,-8,-175],[23,-7,-114],[31,4,-66],[36,21,51],[43,37,-53],[54,57,-28]],true],
  [147,'M0 0C-11-24-21-44-9-64',[[-6,-13,138],[-12,-27,216],[-15,-44,140],[-10,-60,183]],false],
  [123,'M0 0C-12-16-39-18-43-38',[[-10,-9,112],[-22,-13,175],[-34,-22,85],[-42,-34,158]],false],
  [170,'M0 0C-1-21 18-39 36-42',[[3,-14,148],[14,-29,220],[22,-37,140],[33,-41,254]],false],
  [182,'M0 0C13-13 20-20 39-22',[[9,-9,188],[21,-17,237],[35,-22,285]],false],
];

const offshoots = {
  74: [[-35, 12, 'M0 0Q10-16 26-17', [[10,-11,225],[24,-17,249]]]],
  99: [
    [-25, 30, 'M0 0C14 1 21 13 19 26', [[10,5,-47],[19,14,53],[19,25,7]]],
    [-32, 54, 'M0 0Q-10 11-24 9', [[-10,7,69],[-23,9,104]]],
  ],
  133: [
    [4, 44, 'M0 0Q-19 2-26 19T-49 28', [[-13,6,51],[-26,18,-36],[-44,29,68]]],
    [28, 74, 'M0 0Q14-7 28 4', [[12,-3,238],[27,3,-62]]],
  ],
  198: [
    [33, 9, 'M0 0C-16 3-28 17-41 13', [[-12,5,62],[-25,12,146],[-40,13,76]]],
    [45, 41, 'M0 0Q12-4 23 6', [[11,-1,245],[22,5,-36]]],
  ],
  147: [
    [-12, -28, 'M0 0Q-11-15-30-12', [[-12,-9,157],[-28,-12,128]]],
    [-14, -46, 'M0 0Q12-15 25-12', [[12,-10,233],[24,-12,260]]],
  ],
  123: [[-23, -16, 'M0 0Q-8-16-15-22', [[-8,-12,166],[-15,-21,138]]]],
  170: [[13, -28, 'M0 0Q1-16 11-25', [[3,-14,155],[10,-24,208]]]],
};

function VineStem({shape, leaves, tone, thin = false}) {
  return (
    <>
      <path d={shape} fill="none" stroke="#476335" strokeWidth={thin ? .85 : 1.1} />
      {leaves.map(([x, y, angle], index) => {
        const size = (thin ? .48 : .65) + ((index * 3 + tone) % 5) * .09;
        return (
          <g key={index} transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
            <path d="M0 0C-4-4-10 0-10 6C-9 13-4 17 1 20C6 14 11 9 9 4C8 0 3-2 0 0Z" fill={greens[(tone + index) % greens.length]} />
            <path d="M0 1Q-1 9 1 17" fill="none" opacity=".43" strokeWidth=".55" />
          </g>
        );
      })}
    </>
  );
}

export function TrailingPlant({progress, foreground = false}) {
  return (
    <g stroke={botanicalInk} strokeWidth=".60">
      {trails.map(([x, shape, leaves, isForeground], index) => {
        if (isForeground !== foreground) return null;
        const growth = grow(progress, (index % 3) * .19);
        return (
          <g key={x} transform={`translate(${x} 155) scale(${growth})`}>
            {offshoots[x]?.map(([branchX, branchY, branch, branchLeaves], twig) => (
              <g key={branch} transform={`translate(${branchX} ${branchY}) scale(${grow(progress, .55 + twig * .2)})`}>
                <VineStem shape={branch} leaves={branchLeaves} tone={index + twig + 2} thin />
              </g>
            ))}
            <VineStem shape={shape} leaves={leaves} tone={index} />
          </g>
        );
      })}
    </g>
  );
}
