import {footer, ink, ramp} from './grid.js';

const equipment = [
  {
    name: 'MOTOR',
    x: 14,
    edges: [
      '      +-------+',
      ' .----+-------+----.',
      '((||  : : : : :   ||))',
      '((||              ||))===+',
      '((||  : : : : :   ||))',
      " '---.___________.-'",
      '    _|_         _|_',
    ],
    heat: [
      '                          ',
      '      111222211           ',
      '   11223333332111         ',
      '  1123444443332111        ',
      '   11233333332111         ',
      '     1122222211           ',
      '                          ',
    ],
  },
  {
    name: 'CENTRIFUGAL PUMP',
    x: 44,
    edges: [
      '            +--------+',
      '       .----+  OUT   |',
      '     .(     +--------+',
      '===+<(     ( O )      )',
      '===+<(                )',
      "     '(______________)'",
      '        _|________|_',
    ],
    heat: [
      '             112211    ',
      '        11122233211    ',
      '      11223344332111   ',
      '  11122334444322111    ',
      '    11223333322111     ',
      '       112222111       ',
      '                       ',
    ],
  },
  {
    name: 'VALVE',
    x: 74,
    edges: [
      '    .----+-----+----.',
      "    '----+--+--+----'",
      '            ||',
      ' ==[|]---./-++-\\.---[|]==',
      ' ==[|]   (      )   [|]==',
      ' ==[|]----\\____/----[|]==',
      '           ----',
    ],
    heat: [
      '                        ',
      '           11           ',
      '          1221          ',
      '     112233332211       ',
      '   112233444332211      ',
      '     112233332211       ',
      '          1111          ',
    ],
  },
];

const temperature = [
  ['.', '#b87758'],
  [':', ink.gold],
  ['+', ink.orange],
  ['#', ink.red],
];

function plane(grid, y, label, {thermal = false, overlay = 0, scan = 1} = {}) {
  const guide = thermal && overlay === 0 ? '#78544b' : ink.indigo;
  grid.line(11, y, 102, y, guide, '.');
  grid.line(5, y + 8, 96, y + 8, guide, '.');
  grid.line(5, y + 8, 11, y, guide, '/');
  grid.line(96, y + 8, 102, y, guide, '/');
  for (const [x, row] of [[11, y], [102, y], [5, y + 8], [96, y + 8]]) {
    grid.text(x, row, '+', guide);
  }
  grid.paint(13, y, label.length + 2, 1, '#000000');
  grid.text(13, y, '[' + label + ']', thermal && overlay === 0 ? ink.orange : ink.cyan);

  const scanX = Math.round(10 + scan * 91);
  const edgesX = Math.round(10 + overlay * 91);
  for (const {x, edges, heat} of equipment) {
    if (thermal) {
      heat.forEach((row, rowIndex) => {
        [...row].forEach((level, col) => {
          if (level === ' ' || x + col > scanX) return;
          const [glyph, color] = temperature[Number(level) - 1];
          grid.text(x + col, y + rowIndex + 1, glyph, color);
        });
      });
    }
    if (overlay > 0) {
      const visible = Math.max(0, edgesX - x + 1);
      grid.shape(x, y + 1, edges.map((row) => row.slice(0, visible)), ink.cyan);
    }
  }
}

export function fusion(grid, time) {
  const heat = ramp(time, 0.38, 1.57);
  const overlay = ramp(time, 1.82, 3.28);
  plane(grid, 1, 'RGB EDGES', {overlay: 1});
  plane(grid, 11, 'THERMAL', {thermal: true, scan: heat});
  for (const row of [10, 20]) {
    grid.text(9, row, ':', ink.quiet);
    grid.text(100, row, ':', ink.quiet);
  }
  if (time >= 1.77) plane(grid, 21, 'FUSED', {thermal: true, overlay});
  for (const {x, name} of equipment) grid.text(x, 30, name, ink.slate);
  footer(grid, 'SENSOR FUSION', overlay === 1 ? 'RGB BOUNDARIES ON THERMAL' : 'REGISTERING RGB + THERMAL', ink.cyan);
}
