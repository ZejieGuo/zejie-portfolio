export const columns = 84;
export const rows = 27;
export const ink = {
  quiet: '#657384',
  faint: '#354353',
  slate: '#a6b1bf',
  paper: '#eef1f7',
  cyan: '#61d7ff',
  blue: '#789eff',
  indigo: '#43659f',
  lavender: '#b8a4f0',
  sage: '#a8d6af',
  mint: '#76baa5',
  plum: '#a65482',
  pink: '#ff9ac5',
  red: '#ff625d',
  orange: '#ff9e56',
  gold: '#ffe299',
};

const blank = ['', ' '];

export class Grid {
  constructor(width = columns, height = rows) {
    this.width = width;
    this.height = height;
    this.cells = Array.from({length: height}, () => Array(width).fill(blank));
    this.backgrounds = Array.from({length: height}, () => Array(width).fill(''));
    this.marks = [];
  }

  mark(x, y, value, color, style) {
    this.marks.push({x, y, value, color, ...style});
  }

  text(x, y, value, color = ink.paper) {
    if (y < 0 || y >= this.height) return;
    [...value].forEach((character, offset) => {
      const column = x + offset;
      if (column < 0 || column >= this.width || character === ' ') return;
      this.cells[y][column] = [color, character];
    });
  }

  shape(x, y, lines, color) {
    lines.forEach((line, offset) => this.text(x, y + offset, line, color));
  }

  line(x1, y1, x2, y2, color, character) {
    const distance = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
    const glyph = character ?? (y1 === y2 ? '-' : x1 === x2 ? '|' : (x2 - x1) * (y2 - y1) > 0 ? '\\' : '/');
    for (let step = 0; step <= distance; step++) {
      const progress = distance ? step / distance : 0;
      this.text(Math.round(x1 + (x2 - x1) * progress), Math.round(y1 + (y2 - y1) * progress), glyph, color);
    }
  }

  path(points, color, character) {
    points.slice(1).forEach(([x, y], index) => this.line(...points[index], x, y, color, character));
  }

  box(x, y, width, height, color, horizontal = '-', vertical = '|') {
    this.text(x, y, '+' + horizontal.repeat(width - 2) + '+', color);
    for (let row = 1; row < height - 1; row++) {
      this.text(x, y + row, vertical, color);
      this.text(x + width - 1, y + row, vertical, color);
    }
    this.text(x, y + height - 1, '+' + horizontal.repeat(width - 2) + '+', color);
  }

  paint(x, y, width, height, color) {
    for (let row = y; row < y + height; row++) {
      this.backgrounds[row].fill(color, x, x + width);
    }
  }

  erase(x, y, width, height) {
    for (let row = y; row < y + height; row++) {
      this.cells[row].fill(blank, x, x + width);
    }
  }
}

export const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
export const ramp = (time, start, end) => clamp((time - start) / (end - start));
export const interpolate = (start, end, amount) => start + (end - start) * amount;

export function footer(grid, label, detail, color) {
  grid.line(4, grid.height - 3, grid.width - 5, grid.height - 3, ink.faint, '.');
  grid.text(4, grid.height - 1, label, color);
  grid.text(grid.width - 4 - detail.length, grid.height - 1, detail, ink.slate);
}
