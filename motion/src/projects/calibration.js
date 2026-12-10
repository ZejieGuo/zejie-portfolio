import {footer, ink, interpolate, ramp} from './grid.js';

const copper = '#b48564';

function rig(grid) {
  grid.shape(20, 1, [
    '   .----------------------.',
    ' .-+----------------------+==.',
    ' |   o RGB SENSOR         |()|',
    ' |   o THERMAL SENSOR     |()|',
    " '------------------------+=='",
    '            [===]',
    '              +',
    '             /|\\',
    '            / | \\',
    '           /  |  \\',
    '          ==  =  ==',
  ], ink.slate);
  grid.text(25, 3, 'o RGB SENSOR', ink.cyan);
  grid.text(25, 4, 'o THERMAL SENSOR', ink.orange);
  grid.line(53, 4, 68, 2, ink.indigo, '.');
  grid.line(53, 4, 68, 8, ink.indigo, '.');
  grid.box(69, 1, 22, 9, copper);
  for (let row = 0; row < 6; row++) {
    grid.text(72, 2 + row, row % 2 === 0 ? '##::##::##::##::' : '::##::##::##::##', ink.slate);
  }
  grid.text(71, 11, 'CHECKERBOARD TARGET', ink.slate);
}

const views = [
  {x: 10, y: 17, title: 'THERMAL IMAGE', color: ink.orange},
  {x: 66, y: 16, title: 'RGB IMAGE', color: ink.cyan},
];

function board(grid, {x, y, title, color}) {
  const thermal = color === ink.orange;
  grid.text(x - 2, 13, title, color);
  grid.box(x - 2, 15, 37, 16, copper);
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 8; col++) {
      const light = (row + col) % 2 === 0;
      const cell = thermal
        ? light ? '::::' : '....'
        : light ? '####' : '....';
      const tint = thermal
        ? light ? '#996956' : '#453735'
        : light ? '#bfc6ce' : '#465262';
      grid.text(x + col * 4, y + row * 2, cell, tint);
      grid.text(x + col * 4, y + row * 2 + 1, cell, tint);
    }
  }
}

function corner({x, y}, index) {
  return [x + (index % 7 + 1) * 4, y + (Math.floor(index / 7) + 1) * 2];
}

function cornerMarker(grid, [x, y], glyph, color) {
  const scale = 0.82;
  grid.mark(x - scale / 2, y - scale / 2, glyph, color, {scale});
}

export function calibration(grid, time) {
  rig(grid);
  views.forEach((view) => board(grid, view));

  const detected = Math.floor(ramp(time, 0.85, 3) * 35);
  const progress = ramp(time, 3.3, 8.25) * 5;
  const mapped = Math.floor(progress) * 7;
  const mapping = time >= 3.3 && mapped < 35;

  for (let index = 0; index < detected; index++) {
    cornerMarker(grid, corner(views[0], index), '+', ink.orange);
    if (index < mapped) cornerMarker(grid, corner(views[1], index), '+', ink.cyan);
  }
  if (mapping) {
    const index = mapped + 3;
    const fraction = progress % 1;
    const source = corner(views[0], index);
    const target = corner(views[1], index);
    const [, ay] = source;
    const [, by] = target;
    cornerMarker(grid, source, 'o', ink.gold);
    const traceX = Math.round(interpolate(46, 62, fraction));
    const traceY = Math.round(interpolate(ay, by, fraction));
    grid.line(46, ay, traceX, traceY, '#8d7764', '.');
    grid.text(traceX, traceY, '>', fraction < 0.5 ? ink.orange : ink.cyan);
    if (fraction > 0.86) cornerMarker(grid, target, 'o', ink.paper);
  }
  grid.text(46, 16, 'THERMAL -> RGB', time >= 3.3 ? ink.paper : ink.quiet);
  grid.text(10, 31, detected + ' / 35 CORNERS DETECTED', ink.orange);
  grid.text(66, 31, mapped + ' / 35 POINTS MAPPED', ink.cyan);
  const status = mapped === 35
    ? 'REPROJECTION ERROR  < 0.2 PX'
    : time >= 3.3 ? 'PROJECTING THERMAL CORNERS INTO RGB' : 'DETECTING THERMAL CORNERS';
  footer(grid, 'CAMERA CALIBRATION', status, ink.cyan);
}
