import {footer, ink, ramp} from './grid.js';

const land = [
  [[-167, 66], [-127, 73], [-98, 70], [-86, 77], [-61, 68], [-55, 54], [-71, 46], [-80, 30], [-86, 18], [-99, 18], [-109, 29], [-124, 41], [-132, 53], [-158, 57]],
  [[-81, 10], [-64, 12], [-52, 4], [-34, -6], [-43, -21], [-53, -34], [-68, -56], [-77, -38], [-71, -20], [-79, -5]],
  [[-72, 78], [-39, 84], [-21, 73], [-29, 61], [-48, 59], [-65, 70]],
  [[-11, 37], [2, 36], [12, 37], [28, 32], [41, 14], [51, 10], [43, -10], [30, -27], [18, -35], [11, -27], [13, -12], [4, 3], [-13, 7], [-18, 15]],
  [[-11, 43], [4, 44], [9, 53], [0, 60], [17, 71], [43, 72], [62, 76], [105, 78], [147, 70], [175, 66], [150, 52], [139, 40], [121, 22], [107, 12], [96, 12], [81, 7], [71, 22], [58, 25], [53, 12], [42, 14], [35, 30], [30, 41], [14, 43], [3, 37]],
  [[111, -23], [119, -15], [132, -12], [143, -16], [153, -25], [145, -39], [132, -32], [116, -35]],
  [[96, 5], [111, 6], [128, 2], [142, -7], [123, -10], [104, -7]],
];

const incidents = [[-112, 35], [-86, 34], [-76, 39], [-49, -18], [-60, -27], [-3, 49], [5, 51], [12, 46], [16, 49], [24, 40], [29, -25], [39, 10], [52, 32], [76, 27], [88, 24], [110, -5]];

function within(x, y, polygon) {
  let inside = false;
  let previous = polygon.at(-1);
  for (const point of polygon) {
    const [ax, ay] = previous;
    const [bx, by] = point;
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
    previous = point;
  }
  return inside;
}

export function fireWatch(grid, time) {
  const bearing = -19 + time * 10;
  const plotted = Math.floor(ramp(time, 1.9, 4) * incidents.length);
  const globe = {x: 27, y: 11, rx: 19.7, ry: 11.2};
  for (let row = 0; row < 23; row++) {
    const lat = -Math.asin((row - globe.y) / globe.ry) * 180 / Math.PI;
    for (let col = 6; col <= 47; col++) {
      const x = (col - globe.x) / globe.rx;
      const y = (row - globe.y) / globe.ry;
      const radial = Math.hypot(x, y);
      if (radial > 1) continue;
      const lon = bearing + Math.asin(x / Math.sqrt(1 - y * y)) * 180 / Math.PI;
      const edge = radial > 0.94;
      const onLand = land.some((polygon) => within(lon, lat, polygon));
      const mesh = Math.abs(lat - Math.round(lat / 30) * 30) < 3 || Math.abs(lon - Math.round(lon / 30) * 30) < 3;
      if (onLand) {
        const high = x < -0.15 && y < 0.3;
        grid.text(col, row, mesh ? '+' : high ? 'x' : ':', edge ? ink.mint : high ? ink.sage : '#7daa96');
      } else if (edge || mesh || (col + row) % 2 === 0) {
        grid.text(col, row, edge ? '+' : '.', edge ? '#65998f' : mesh ? '#527888' : '#384c5c');
      }
    }
  }
  incidents.slice(0, plotted).forEach(([lon, lat], index) => {
    const lambda = (lon - bearing) * Math.PI / 180;
    if (Math.abs(lambda) >= Math.PI / 2) return;
    const phi = lat * Math.PI / 180;
    const x = Math.round(globe.x + globe.rx * Math.cos(phi) * Math.sin(lambda));
    const y = Math.round(globe.y - globe.ry * Math.sin(phi));
    if (index % 3 === 0) grid.text(x - 1, y, '.*.', ink.plum);
    grid.text(x, y, '*', ink.pink);
  });
  grid.text(53, 4, 'NEWS REPORTS', ink.paper);
  grid.text(53, 5, '+-----+   +-----+', ink.quiet);
  grid.text(53, 6, '| --- |   | --- |', ink.slate);
  grid.text(53, 7, '+-----+   +-----+', ink.quiet);
  grid.text(56, 8, '|' , time >= 0.6 ? ink.sage : ink.faint);
  grid.text(56, 9, 'v' , time >= 0.6 ? ink.sage : ink.faint);
  grid.text(53, 10, 'POSTGRESQL', time >= 1.25 ? ink.sage : ink.quiet);
  grid.text(56, 11, '|' , time >= 1.7 ? ink.sage : ink.faint);
  grid.text(56, 12, 'v' , time >= 1.7 ? ink.sage : ink.faint);
  grid.text(53, 13, 'PUBLIC INCIDENT MAP', time >= 1.9 ? ink.pink : ink.quiet);
  if (time >= 1.9) grid.text(53, 16, '* INDUSTRIAL FIRE', ink.pink);
  footer(grid, 'FIRE WATCH', time >= 4 ? '3,500+ INDUSTRIAL FIRE INCIDENTS' : 'REPORT COLLECTION + MAP UPDATES', ink.sage);
}

const temperature = [7, 8, 7, 8, 9, 8, 8, 9, 10, 9, 10, 10, 9, 11, 10, 11, 12, 11, 12, 12, 13, 14, 15, 16, 18, 19, 20, 22, 23, 24, 26, 27];
const chartX = (index) => 13 + index * 2;
const chartY = (value) => 21 - Math.floor(value / 1.8);

export function maintenance(grid, time) {
  const visible = Math.max(2, Math.floor(ramp(time, 0, 4.15) * temperature.length));
  const sustained = visible >= 26;
  const alertX = chartX(22) - 1;
  grid.text(8, 2, 'TEMP / C', ink.paper);
  if (sustained) grid.paint(alertX, 5, 76 - alertX, 16, '#321317');
  for (let row = 5; row <= 20; row++) {
    if ((row - 5) % 4 === 0) {
      grid.line(12, row, alertX - 1, row, ink.faint, '.');
      grid.line(alertX, row, 75, row, sustained ? '#8e4552' : ink.faint, '.');
    }
    if (row >= 14 && row <= 17) grid.line(12, row, alertX - 1, row, '#375054', '.');
  }
  grid.line(11, 4, 11, 21, ink.slate);
  grid.line(11, 21, 76, 21, ink.slate);
  grid.text(11, 4, '^', ink.paper);
  grid.text(76, 21, '>', ink.paper);
  for (const row of [5, 9, 13, 17]) grid.text(11, row, '+', ink.slate);
  grid.text(14, 19, 'HISTORICAL RANGE', ink.mint);
  grid.text(72, 22, 'TIME', ink.slate);
  if (sustained) grid.text(56, 5, 'DEVIATION', ink.pink);
  for (let index = 0; index < visible; index++) {
    const color = index >= 22 ? index === visible - 1 ? ink.gold : ink.red : ink.orange;
    const x = chartX(index);
    const y = chartY(temperature[index]);
    if (index > 0) grid.line(chartX(index - 1), chartY(temperature[index - 1]), x, y, color);
    grid.text(x, y, index === visible - 1 ? '*' : 'o', color);
  }
  footer(grid, 'PREDICTIVE MAINTENANCE', sustained ? 'SUSTAINED DEVIATION FLAGGED' : 'COMPARING WITH HISTORICAL RANGE', ink.orange);
}
