import {mkdir, writeFile} from 'node:fs/promises';
import {experienceAssets, fontFamily, layouts} from './src/projects/experience-assets.js';
import {Grid} from './src/projects/grid.js';

const output = new URL('../assets/projects/', import.meta.url);
const posters = new URL('./posters/', output);
const number = (value) => Number(value.toFixed(3));
const escapeXml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function textRun(text, color, background, x, size, height) {
  const rect = background ? `<rect x="${x}" width="${number([...text].length * size * .602)}" height="${height}" fill="${background}"/>` : '';
  const glyphs = text.trim() ? `<text x="${x}" y="${number(height * .8)}" font-size="${size}" fill="${color}">${escapeXml(text)}</text>` : '';
  return rect + glyphs;
}

function drawFrame(draw, layout, time) {
  const {columns, rows, size, rowHeight} = layout;
  const grid = new Grid(columns, rows);
  draw(grid, time);
  const rowsOfText = grid.cells.map((row, y) => {
    let markup = '';
    for (let x = 0; x < row.length;) {
      const [color] = row[x];
      const background = grid.backgrounds[y][x];
      let end = x + 1;
      while (end < row.length && row[end][0] === color && grid.backgrounds[y][end] === background) end++;
      const text = row.slice(x, end).map(([, glyph]) => glyph).join('');
      markup += textRun(text, color, background, number(x * size * .602), size, rowHeight);
      x = end;
    }
    return markup;
  });
  const marks = grid.marks.map(({x, y, value, color, scale = 1, opacity = 1, backgroundColor}) => ({
    x: number(x * size * .602), y: number(y * rowHeight), opacity: number(opacity),
    markup: textRun(value, color, backgroundColor, 0, number(size * scale), number(rowHeight * scale)),
  }));
  return {rowsOfText, marks};
}

function animation(attribute, frames, duration) {
  const values = [];
  const times = [];
  for (const [index, value] of frames.entries()) {
    if (values.at(-1) === value) continue;
    values.push(value);
    times.push(Number((index / frames.length).toFixed(6)));
  }
  if (values.length === 1) return '';
  return `<animate attributeName="${attribute}" calcMode="discrete" dur="${duration}s" repeatCount="indefinite" keyTimes="${times.join(';')}" values="${values.join(';')}"/>`;
}

function svg(id, layout, markup) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540" style="display:block;width:100%;height:100%" xml:space="preserve" font-family='${fontFamily}' font-variant-ligatures="none"><title>${id.replaceAll('-', ' ')}</title><rect width="960" height="540" fill="#000"/><g transform="translate(${layout.left} 52)">${markup}</g></svg>\n`;
}

const previewControls = `<script><![CDATA[
const image = document.documentElement;
if (location.hash === '#preview') image.pauseAnimations();
window.addEventListener('message', ({source, data}) => {
  if (source !== window.parent) return;
  if (data === 'portfolio-svg-play') image.unpauseAnimations();
  if (data === 'portfolio-svg-pause') image.pauseAnimations();
});
]]></script>`;

function animatedSvg(id, layout, frames, duration) {
  const definitions = new Map();
  const reference = (markup) => {
    if (!definitions.has(markup)) definitions.set(markup, `shape${definitions.size}`);
    return `#${definitions.get(markup)}`;
  };
  const layer = (hrefs, xs, ys, opacities) => `<use href="${hrefs[0]}" x="${xs[0]}" y="${ys[0]}" opacity="${opacities[0]}">${animation('href', hrefs, duration)}${animation('x', xs, duration)}${animation('y', ys, duration)}${animation('opacity', opacities, duration)}</use>`;
  const layers = frames[0].rowsOfText.map((_, y) => (
    layer(frames.map((frame) => reference(frame.rowsOfText[y])), [0], [number(y * layout.rowHeight)], [1])
  ));
  const maxMarks = Math.max(...frames.map((frame) => frame.marks.length));
  for (let index = 0; index < maxMarks; index++) {
    const marks = frames.map((frame) => frame.marks[index]);
    layers.push(layer(
      marks.map((mark) => reference(mark?.markup ?? '')),
      marks.map((mark) => mark?.x ?? 0),
      marks.map((mark) => mark?.y ?? 0),
      marks.map((mark) => mark?.opacity ?? 1),
    ));
  }
  const defs = [...definitions].map(([markup, name]) => `<g id="${name}">${markup}</g>`).join('');
  return svg(id, layout, `<defs>${defs}</defs>${layers.join('')}${previewControls}`);
}

function stillSvg(id, layout, frame) {
  const rows = frame.rowsOfText.map((markup, y) => `<g transform="translate(0 ${number(y * layout.rowHeight)})">${markup}</g>`);
  const marks = frame.marks.map(({x, y, opacity, markup}) => `<g transform="translate(${x} ${y})" opacity="${opacity}">${markup}</g>`);
  return svg(id, layout, [...rows, ...marks].join(''));
}

const requested = process.argv.slice(2);
for (const id of requested) {
  if (!experienceAssets.some(([name]) => name === id)) throw new Error(`Unknown experience: ${id}`);
}
await mkdir(posters, {recursive: true});
for (const [id, draw, name = 'standard', duration = 5, fps = 24] of experienceAssets) {
  if (requested.length && !requested.includes(id)) continue;
  const layout = layouts[name];
  const frames = Array.from({length: duration * fps}, (_, frame) => drawFrame(draw, layout, frame / fps));
  await writeFile(new URL(`${id}.svg`, output), animatedSvg(id, layout, frames, duration));
  await writeFile(new URL(`${id}.svg`, posters), stillSvg(id, layout, frames[frames.length - Math.ceil(fps * .7)]));
  console.log(`Exported ${id}.svg`);
}
