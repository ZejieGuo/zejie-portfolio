import {footer, ink, interpolate, ramp} from './grid.js';

const blue = '#608dc1';
const machinery = '#4a5b6d';
const labelDelay = 1;
const fireAt = labelDelay + 1;

function camera(grid) {
  grid.line(73, 15, 77, 15, ink.indigo, '.');
  grid.shape(76, 10, [
    '          .--------------------.',
    '         /_____________________|',
    '         +---------------------+',
    ' .-------+                     |',
    ' |(( ||))|                     |',
    ' |(( ||))|                     |',
    ' |(( ||))|                     |',
    " '-------+---------------------+",
    '                 / /',
    '              __/_/___',
  ], ink.slate);
  grid.text(79, 15, 'o', ink.cyan);
  grid.text(90, 14, 'BISPECTRUM', ink.paper);
  grid.text(90, 15, 'CAMERA', ink.paper);
}

function forklift(grid, time, reduced) {
  const x = Math.round(interpolate(-16, 21, ramp(time, 0, 2.1)));
  const part = (offset, y, lines, color) => {
    const left = x + offset;
    const clip = Math.max(0, 6 - left);
    grid.shape(left + clip, y, lines.map((row) => row.slice(clip)), color);
  };

  // Open operator bay above the compact counterweight and chassis.
  part(7, 7, [
    '    .===========.',
    '   /____________|',
    '  ||          ||',
    '  ||          ||',
    '  ||          ||',
    '  ||          ||',
    '  ||          ||',
    '  ||          ||',
    '  ||__________||',
  ], '#84a2c6');
  part(0, 15, [
    '   .------.',
    '  / :::::: +-----..----.',
    ' (  [===]   ____ ||====|',
    ' |_________/    \\|| __|',
    "  '---.___.------'--'",
  ], blue);
  part(3, 19, ['.---.', '| o |', "'---'"], '#96a6c2');
  part(17, 18, [' .----.', '/ .--. \\', '| (o)  |', "'------'"], '#96a6c2');
  part(22, 16, ['--+', '==+'], blue);

  // The helmet, face, and seat stay distinct within the open cab.
  part(12, 9, [' .---.', '/_____|'], '#edcc99');
  part(13, 11, ['| . |', "'---'"], '#edbd9b');
  part(11, 12, [']', '|', 'L---'], '#647b98');
  part(12, 13, [' .##---', ' |##'], '#b7a4a5');
  part(15, 14, ['===.', '   |', '   L-'], '#9ba5c0');
  part(19, 13, ['.'], '#efc49b');
  part(20, 13, ['O', '/'], '#91aec9');

  // Two lift rails and a carriage with a pair of floor-level tines.
  part(25, 7, [
    '.---.',
    '|| ||',
    '||:||',
    '||:||',
    '||:||',
    '||:||',
    '||:||',
    '|[=]|',
    '|[=]|',
    '||:||',
    '||:||',
    '||:||',
    '||:||',
    '|| +===============-',
    "'L===============-",
  ], '#9ac9e7');
  part(4, 16, [' .:.', ':#+:', " ':'"], reduced ? '#78555a' : ink.orange);
  grid.line(8, 23, 70, 23, machinery, '.');
  const left = Math.max(6, x - 1);
  return [left, 6, x + 46 - left, 17];
}

function weld(grid, time) {
  const screen = '#3d465b';
  const steel = '#7990a9';
  grid.line(8, 25, 70, 25, machinery, '.');
  grid.shape(8, 7, ['+------------+', '|            |'], screen);
  grid.shape(65, 7, ['+-----+', '|     |'], screen);
  for (const x of [8, 11, 14, 17, 21, 65, 68, 71]) grid.line(x, 9, x, 18, screen, ':');

  grid.shape(38, 6, [
    '    .--------------------------.',
    '   /__________________________/|',
    '  +--------------------------+ |',
    '  | +----------------------+ | |',
    '  | |                      | | |',
    '  | |    [==]   :::::::    | | |',
    '  | |                      | | |',
    '  | +----------------------+ | |',
    '  |                        |  | |',
    '  |                        |  | |',
    '  |                        |  | |',
    '  |                        |  | |',
    '  +---------------------------+ |',
    '  | o    o    o    o    o    o| /',
    '  +---------------------------+/',
    '  | |     |:::::::::::|     | |',
    '  | |     |:::::::::::|     | |',
    '  | |     +-----------+     | |',
    ' _|_|_                     _|_|_',
  ], '#607897');
  grid.shape(9, 19, ['+--------+', '| o [==] |', '| :::::: |', '+--------+', " 'o----o'"], '#526579');
  grid.path([[17, 22], [20, 24], [36, 24], [39, 21], [40, 17]], '#45536a', '.');

  grid.shape(44, 13, [
    '       .--------------.',
    '      /______________/|',
    '     |  :::::::::::: | |',
    '     |  :==========: | |',
    '     |__::::::::::::_|/',
    '-----+---------------+---',
  ], steel);

  // A compact helmet, leaning shoulders, and two planted boots.
  grid.shape(25, 12, [
    '    .----.',
    '   /::::  \\',
    '   |:: [==]',
    "   '------'",
  ], '#97aed0');
  grid.shape(22, 15, [
    '     .----.',
    '    /::::  \\_',
    '   /::::    /',
    '  |::::  __/',
    '  |:::  / |',
    '  | :: |  |',
    '   | : |  |',
    '   | : |  |_ ',
    '   |___|___|_',
    "   '----'----'",
  ], '#6a88ac');

  const travel = ramp(time, 0.12, 4.15);
  const seam = interpolate(48.5, 54.6, travel);
  const grip = seam - 5.8;
  const elbow = Math.round(interpolate(37, 40, travel));
  grid.line(34, 16, elbow, 17, '#7697bf', '-');
  grid.line(elbow, 17, Math.round(grip - 1), 16, '#7697bf', '-');
  grid.line(32, 18, elbow, 19, '#617d9f', '_');
  grid.line(elbow, 19, Math.round(grip), 17, '#617d9f', '_');
  grid.mark(grip - 0.4, 15.7, '[==]', '#cfab83');
  grid.mark(grip + 1, 16.7, '\\==', '#aab9c9');
  grid.mark(seam - 2.0, 17.25, '\\', '#afc7dd');
  grid.mark(seam - 0.55, 17.88, '*', '#f0faff');
  grid.mark(seam - 0.4, 18.15, '+', '#8bddff', {scale: 0.8});

  for (let i = 0; i < 12; i++) {
    const age = (time * 2.15 + i * 0.618) % 1;
    const direction = i % 3 === 0 ? -1 : 1;
    const x = seam + direction * age * (4 + i % 7);
    const y = 18.10 - age * (7.2 + i % 4) + age * age * 5.25;
    const color = age < 0.25 ? ink.gold : age < 0.67 ? ink.orange : '#985852';
    grid.mark(x, y, age < 0.27 ? '+' : '.', color, {scale: 0.84, opacity: 1 - age * 0.65});
  }
  return [39, 12, 29, 10];
}

function beltFire(grid, time, stage) {
  grid.text(9, 6, 'RECYCLING FACILITY / SORTING BELT', ink.slate);
  grid.box(13, 9, 16, 9, ink.faint);
  grid.box(15, 10, 12, 5, ink.faint);
  grid.text(16, 12, 'SORT LINE', machinery);
  grid.line(31, 10, 66, 10, ink.faint, '.');
  const beltTime = Math.min(time, fireAt);
  const tread = 'o===';
  const phase = (tread.length - Math.round(beltTime * 8) % tread.length) % tread.length;
  grid.shape(11, 19, [
    ' .-----------------------------------------------------.',
    '/ ' + tread.repeat(14).slice(phase, phase + 52) + ' /|',
    '|------------------------------------------------------|/',
    " '-----+----------------------------------------+------'",
    '      /|                                       /|',
    '     /_|_                                     /_|_',
  ], blue);

  const travel = beltTime * 3;
  for (const x of [14, 25, 55]) {
    grid.mark(x + travel, 17, '.---.', ink.quiet);
    grid.mark(x + travel, 18, '|_._|', ink.quiet);
  }
  const source = 46;
  grid.shape(source - 3, 17, ['   _.', '._/__|.'], '#85909e');
  if (stage === 'smoke') {
    const rise = ramp(time, labelDelay, fireAt);
    grid.mark(source - 0.4, 16.95, '(', '#a8a5ac', {scale: 0.88});
    grid.mark(source + rise * 1.65, 16.1 - rise * 1.6, '.:~', '#94929d', {scale: 0.9, opacity: 0.94 - rise * 0.24});
    grid.mark(source + 1.2 + rise * 2, 15.2 - rise * 1.6, '. .', '#91919e', {scale: 0.8, opacity: rise * 0.7});
  } else if (stage === 'fire') {
    const sway = Math.sin((time - fireAt) * 19);
    grid.mark(source - 1.6, 17.85, ':++:', ink.red, {scale: 0.88});
    grid.mark(source - 1.1 + 0.3 * sway, 17.1, '/#:', ink.orange, {scale: 0.86});
    grid.mark(source - 0.35 + 0.55 * sway, 16.4, sway < -0.15 ? '\\' : '/', ink.orange, {scale: 0.82});
    grid.mark(source - 0.3, 17.65, '*', ink.gold, {scale: 0.82});
  }
  return [39, 12, 15, 9];
}

export function smartFilter(grid, time) {
  const isForklift = time < 4.3;
  const isFire = time >= 8.6;
  const local = time - (isForklift ? 0 : isFire ? 8.6 : 4.3);
  const labeled = local + 1e-9 >= labelDelay;
  const suppress = !isFire && local >= 2.5;
  const alarm = isFire && local + 1e-9 >= fireAt;
  const evidence = isForklift ? 'FORKLIFT' : isFire ? 'FIRE' : 'WELDING';

  grid.box(5, 2, 68, 28, ink.indigo, '.', ':');
  grid.text(9, 4, 'RGB + IR', ink.cyan);
  camera(grid);
  const [x, y, width, height] = isForklift ? forklift(grid, local, suppress)
    : isFire ? beltFire(grid, local, alarm ? 'fire' : labeled ? 'smoke' : null) : weld(grid, local);
  if (labeled) {
    const color = alarm ? ink.red : suppress ? ink.sage : ink.orange;
    const outcome = alarm ? ' / ALARM SENT' : suppress ? ' / ALARM SUPPRESSED' : '';
    const label = evidence + outcome;
    const labelX = Math.min(x + 1, 73 - label.length);
    grid.box(x, y, width, height, color, '.', ':');
    grid.erase(labelX, y - 1, label.length, 1);
    grid.text(labelX, y - 1, label, color);
  }
  const status = alarm ? 'ALARM SENT' : suppress ? 'SUPPRESSED' : labeled ? 'CLASSIFYING' : 'SCANNING';
  grid.text(9, 27, '[ ' + status + ' ]', alarm ? ink.red : suppress ? ink.sage : ink.slate);
  if (alarm) grid.text(79, 23, '>> ALARM TRANSMITTED', ink.red);
  const detail = alarm ? 'RECYCLING BELT FIRE' : suppress ? '90% FEWER FALSE ALARMS' : 'THERMAL EVENT CLASSIFICATION';
  footer(grid, 'SMART FILTER', detail, ink.blue);
}
