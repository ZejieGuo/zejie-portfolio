import {footer, ink, interpolate, ramp} from './grid.js';

const concrete = '#455362';
const metal = '#778899';
const pavement = '#364452';

function yard(grid) {
  grid.box(5, 1, 100, 25, concrete, '.', ':');
  grid.text(8, 2, 'THERMAL / OUTDOOR LOADING YARD', ink.slate);
  grid.line(7, 19, 103, 19, pavement, '.');
  grid.line(7, 23, 103, 23, pavement, '.');
  grid.path([[46, 8], [53, 6], [97, 6], [101, 8]], metal);
  grid.line(46, 8, 101, 8, metal);
  grid.line(47, 9, 47, 18, concrete);
  grid.line(100, 9, 100, 18, concrete);
  grid.line(47, 18, 100, 18, metal);
  for (let column = 49; column < 98; column += 3) {
    grid.text(column, 9, ':', concrete);
    grid.text(column, 10, '.', concrete);
  }
  for (const [column, number] of [[55, '01'], [79, '02']]) {
    grid.box(column, 11, 17, 8, metal);
    grid.text(column + 6, 11, '[' + number + ']', ink.slate);
    for (let row = 12; row < 18; row++) {
      grid.text(column + 1, row, row % 2 === 0 ? '---------------' : '               ', concrete);
    }
    grid.text(column - 2, 16, ':', ink.slate);
    grid.text(column + 18, 16, ':', ink.slate);
    grid.text(column - 2, 17, '|', metal);
    grid.text(column + 18, 17, '|', metal);
  }
  grid.shape(12, 5, ['        ....', '  .....     ....', '..               ...'], pavement);
  for (let column = 9; column <= 39; column += 6) {
    grid.line(column, 12, column, 18, metal);
    if (column === 39) break;
    for (let row = 13; row < 18; row++) {
      grid.text(column + 1, row, row % 2 === 0 ? ' x x ' : 'x x x', concrete);
    }
  }
  grid.line(9, 12, 39, 12, metal, '-');
  grid.line(9, 18, 39, 18, concrete, '-');
  grid.shape(39, 14, [
    '      .------.',
    '     /_/_/_/ /|',
    '    | +---+ | |',
    ' .--+ |   | |/',
    '/_/_| +---+ |',
    '|___|_______|',
    ' = == == == =',
  ], '#6d7f8e');
  grid.shape(84, 18, [
    '    _______________',
    '   /__/__/__/__/__/|',
    '  |---------------|/',
    ' /__/__/__/__/__/|',
    ' |---------------|/',
    " '=== == == ==== '",
  ], '#859393');
  for (const x of [30, 42, 54, 66, 78]) grid.text(x, 24, '----', pavement);
}

const leftEdge = 6;
const rightEdge = 103;
const stages = [
  {label: 'DETECTED', color: '#71e6aa'},
  {label: 'TRACKING', color: '#ffe27a'},
  {label: 'CONFIRMED', color: '#ff754f'},
];
const detectDuration = 0.5;
const trackDuration = 3;
const truckDetectedAt = 0.65;
const workerEntersAt = truckDetectedAt + detectDuration + trackDuration + 0.21;
const workerDetectedAt = 4.80;
const walkEndsAt = 5.18;
const pickupHipX = 10.8;

function sceneText(grid, x, y, text, color, options) {
  const step = options?.scale ?? 1;
  const first = Math.max(0, Math.ceil((leftEdge - x) / step));
  const last = Math.min(text.length, Math.floor((rightEdge - x) / step) + 1);
  if (last > first) grid.mark(x + first * step, y, text.slice(first, last), color, options);
}

function motionBox(grid, x, y, width, height, time, detectedAt, confirm = true) {
  const left = Math.max(leftEdge, x);
  const right = Math.min(rightEdge, x + width);
  const elapsed = time - detectedAt + 1e-9;
  if (elapsed < 0 || right - left < 7) return null;
  const stage = elapsed < detectDuration ? stages[0]
    : !confirm || elapsed < detectDuration + trackDuration ? stages[1] : stages[2];
  const horizontal = '.'.repeat(Math.floor(right - left) - 1);
  for (const row of [y, y + height]) {
    sceneText(grid, left, row, '+' + horizontal, stage.color);
    sceneText(grid, right - 0.12, row, '+', stage.color);
  }
  for (let row = 1; row < height; row++) {
    sceneText(grid, left, y + row, ':', stage.color);
    sceneText(grid, right - 0.12, y + row, ':', stage.color);
  }
  const label = 'MOTION - ' + stage.label;
  const labelX = Math.min(left + 0.5, rightEdge - label.length + 1);
  sceneText(grid, labelX, y - 1.05, label, stage.color, {backgroundColor: '#080608'});
  return stage;
}

const trailer = [
  ' .--------------------------------. ',
  ' |================================| ',
  ' | :::::::::::::::::::::::::::::: | .-----.',
  ' | : : : : : : : : : : : : : : : | | /:: |__',
  ' |________________________________| | |::     \\',
  ' |=======|                 |========+-------=:+|',
  " '---(o)----(o)-----------------------(o)---' ",
];
const wheels = [...trailer.at(-1).matchAll(/o/g)].map(({index}) => index);

function truck(grid, time) {
  const x = -45 + (time - 0.18) * 26;
  if (x + 48 < leftEdge || x > rightEdge) return null;

  trailer.forEach((line, index) => {
    const offset = line.length - line.trimStart().length;
    const color = index === 5 ? '#b8a5a5' : index === 6 ? '#b77d67' : '#7891ad';
    sceneText(grid, x + offset, 10.25 + index, line.trim(), color, {backgroundColor: '#080d16'});
  });

  const rotating = ['o', 'O', '0', 'O'][Math.floor((x + 65) * 0.77) % 4];
  for (const wheel of wheels) {
    sceneText(grid, x + wheel, 16.25, rotating, ink.orange, {backgroundColor: '#080d16'});
  }
  sceneText(grid, x + 45, 15.05, '*', ink.gold);
  return motionBox(grid, x - 1, 9.1, 49, 8.3, time, truckDetectedAt);
}

function limb(grid, a, b, density, glyph, color, scale = 0.8) {
  for (let index = 0; index < density; index++) {
    const time = index / (density - 1);
    const x = interpolate(a[0], b[0], time);
    const y = interpolate(a[1], b[1], time);
    sceneText(grid, x - 0.35 * scale, y - 0.47 * scale, glyph, color, {scale});
  }
}

const looseCarton = [16, 21];
const baseCarton = [29, 21];
const stackedCarton = [baseCarton[0], baseCarton[1] - 3];
const placedAt = 10.22;

const loadPoses = [
  // Seconds, hip, shoulder, and the upper-left corner of the carton.
  [walkEndsAt, [pickupHipX, 18.9], [11.7, 15.6], looseCarton],
  [5.58,       [pickupHipX, 18.9], [11.7, 15.6], looseCarton],
  [6.55,       [10.2, 20.3], [14.4, 18.0], looseCarton],
  [6.71,       [10.2, 20.3], [14.4, 18.0], looseCarton],
  [7.67,       [11.6, 18.8], [13.5, 15.65], [17.0, 17.5]],
  [7.95,       [11.6, 18.8], [13.5, 15.65], [17.0, 17.5]],
  [8.56,       [15.7, 18.9], [17.6, 15.75], [21.1, 17.55]],
  [8.66,       [16.1, 18.9], [18.0, 15.75], [21.5, 17.55]],
  [9.29,       [21.8, 18.85], [23.9, 15.7], [27.4, 17.5]],
  [9.90,       [22.6, 19.1], [24.7, 16.7], [baseCarton[0], 17.55]],
  [placedAt,   [22.6, 19.3], [24.9, 17.15], stackedCarton],
  [10.80,      [22.2, 18.9], [23.3, 15.6], stackedCarton],
];

const nearSteps = [[workerEntersAt, 4.77, 9.0], [7.95, 8.56, 18.0]];
const farSteps = [[4.76, walkEndsAt, 12.3], [8.66, 9.29, 24.1]];

function footContact(time, steps, x, y) {
  for (const [start, end, nextX] of steps) {
    if (time < start) break;
    if (time < end) {
      const progress = ramp(time, start, end);
      const swing = progress * progress * (3 - 2 * progress);
      return [interpolate(x, nextX, swing), y - 1.12 * Math.sin(Math.PI * progress)];
    }
    x = nextX;
  }
  return [x, y];
}

function loadPose(time) {
  if (time < walkEndsAt) {
    const progress = ramp(time, workerEntersAt, walkEndsAt);
    const x = interpolate(0.1, pickupHipX, progress);
    const bounce = 0.27 * Math.sin(2 * Math.PI * progress) ** 2;
    return [[x, 18.9 - bounce], [x + 0.9, 15.6 - bounce], looseCarton];
  }
  const next = loadPoses.findIndex(([at]) => at > time);
  if (next === -1) return loadPoses.at(-1).slice(1);
  const [start, ...from] = loadPoses[next - 1];
  const [end, ...to] = loadPoses[next];
  const t = ramp(time, start, end);
  const eased = t * t * (3 - 2 * t);
  return from.map(([x, y], index) => [
    interpolate(x, to[index][0], eased), interpolate(y, to[index][1], eased),
  ]);
}

function carton(grid, x, y, lifted) {
  const lines = ['+------+', lifted ? '| :==: |' : '| :..: |', '| .--. |', '+------+'];
  lines.forEach((line, row) => {
    sceneText(grid, x, y + row, line, lifted ? '#a9a2a5' : '#7a818c', {backgroundColor: '#12121b'});
  });
}

function handTo(grid, shoulder, hand, color) {
  const elbow = [interpolate(shoulder[0], hand[0], 0.45) - 0.48, interpolate(shoulder[1], hand[1], 0.54) + 0.44];
  limb(grid, shoulder, elbow, 5, '+', color, 0.68);
  limb(grid, elbow, hand, 5, ':', color, 0.68);
  sceneText(grid, hand[0] - 0.22, hand[1] - 0.31, 'o', color, {scale: 0.66});
}

function worker(grid, time) {
  const [hip, shoulder, box] = loadPose(time);
  carton(grid, ...baseCarton, false);
  if (time < workerEntersAt) {
    carton(grid, ...looseCarton, true);
    return null;
  }

  const nearFoot = footContact(time, nearSteps, -2.8, 23.9);
  const farFoot = footContact(time, farSteps, 1.9, 23.45);
  const armSwing = (farFoot[0] - nearFoot[0]) * 0.25 * (1 - ramp(time, 4.95, walkEndsAt));
  const grip = ramp(time, 5.65, 6.55) * (1 - ramp(time, placedAt, 10.74));
  const hand = [
    interpolate(shoulder[0] + 0.1 + armSwing, box[0] + 0.45, grip),
    interpolate(hip[1] + 0.18, box[1] + 1.78, grip),
  ];
  const farHand = [
    interpolate(shoulder[0] + 0.65 - armSwing, box[0] + 1.53, grip),
    hand[1] - 0.40,
  ];

  for (const [foot, depth, color] of [[farFoot, 0.45, '#97594e'], [nearFoot, 0, '#d4866e']]) {
    const legTop = [hip[0] + depth, hip[1] - depth];
    const bend = 1.0 + (hip[1] - 18.9) * 1.25 + (23.9 - depth - foot[1]) * 0.83;
    const bentKnee = [interpolate(legTop[0], foot[0], 0.53) + bend, interpolate(legTop[1], foot[1], 0.50)];
    limb(grid, legTop, bentKnee, 6, 'x', color);
    limb(grid, bentKnee, foot, 6, ':', color);
    sceneText(grid, foot[0] - 0.4, foot[1] - 0.55, '__', color, {scale: 0.82});
  }

  const jacket = [' .::.', ':%##:', ':%#%:', ' :%%:', " '--'"];
  jacket.forEach((line, index) => {
    const t = index / (jacket.length - 1);
    const x = interpolate(shoulder[0], hip[0], t) - 1.65;
    const y = interpolate(shoulder[1], hip[1], t) - 0.34;
    sceneText(grid, x, y, line, ink.orange, {scale: 0.77, backgroundColor: '#100b10'});
  });
  const headX = shoulder[0] + 0.12 + (shoulder[0] - hip[0]) * 0.26;
  const headY = shoulder[1] - 2.36;
  sceneText(grid, headX - 0.9, headY, '.:::.', ink.gold, {scale: 0.82, backgroundColor: '#0d0a0d'});
  sceneText(grid, headX - 0.77, headY + 0.70, ':++>', ink.gold, {scale: 0.82, backgroundColor: '#0d0a0d'});
  sceneText(grid, headX - 0.36, headY + 1.40, "'::", '#e8a389', {scale: 0.82, backgroundColor: '#0d0a0d'});

  handTo(grid, [shoulder[0] + 0.28, shoulder[1] - 0.18], farHand, '#ac695b');
  carton(grid, ...box, true);
  handTo(grid, shoulder, hand, '#ffc5a5');

  const left = Math.min(hip[0] - 4.7, nearFoot[0] - 1.25, farFoot[0] - 1.25);
  const right = Math.max(hip[0] + 7.25, nearFoot[0] + 2, farFoot[0] + 2);
  const actionRight = interpolate(right, Math.max(right, box[0] + 8.5), ramp(time, 5.65, 6.55));
  return motionBox(grid, left, 12.1, actionRight - left, 12.25, time, workerDetectedAt, false);
}

export function motion(grid, time) {
  yard(grid);
  const vehicle = truck(grid, time);
  const loading = worker(grid, time);
  grid.shape(13, 26, [
    '  .-------------------.',
    ' +---------------------+---.',
    ' | :::   =========     |((o|',
    " '---------------------+---'",
    ' /________________________/|',
    ' |========================|/',
  ], metal);
  grid.text(39, 28, 'o', ink.cyan);
  grid.line(42, 28, 56, 24, ink.indigo, '.');
  footer(grid, 'MOTION DETECTION', '', ink.orange);
  stages.forEach((stage, index) => {
    const active = Number(vehicle === stage) + Number(loading === stage);
    grid.text(62 + 13 * index, 34, stage.label + ' ' + active, active ? stage.color : ink.quiet);
  });
}
