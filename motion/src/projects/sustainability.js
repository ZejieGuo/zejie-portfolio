import {footer, ink, ramp} from './grid.js';

const page = '#8594a2';
const rule = '#495767';

function reportPage(grid, pageNumber) {
  grid.path([[7, 4], [7, 23], [42, 23], [42, 6]], rule);
  grid.path([[5, 3], [5, 22], [41, 22], [41, 5], [38, 2], [5, 2], [5, 3]], page);
  grid.path([[38, 2], [38, 5], [41, 5]], page);
  grid.text(8, 4, 'SUSTAINABILITY REPORT', ink.paper);
  grid.text(8, 5, 'EXAMPLE PDF / PAGE ' + pageNumber, ink.quiet);
  grid.line(8, 6, 38, 6, rule);
  grid.text(34, 21, String(pageNumber), ink.quiet);
}

function report(grid, time) {
  reportPage(grid, 12);
  const chunked = time >= 0.68;
  const enriched = time >= 1.55;
  const found = time >= 3.6;
  if (chunked) grid.paint(8, 7, 30, 3, '#171322');
  grid.text(8, 7, 'CLIMATE DISCLOSURES', chunked ? ink.lavender : ink.slate);
  grid.text(8, 8, '------------  -------', rule);
  grid.text(8, 9, '--------------------------', rule);

  grid.box(8, 11, 30, 7, enriched ? ink.mint : rule);
  grid.text(10, 12, 'EMISSIONS       UNIT   FY', ink.slate);
  grid.line(9, 13, 36, 13, rule, '.');
  grid.text(10, 14, 'SCOPE 1         tCO2e  23', ink.quiet);
  if (found) grid.paint(9, 15, 28, 1, '#19332c');
  grid.text(10, 15, 'SCOPE 2         tCO2e  23', found ? ink.sage : ink.slate);
  grid.text(10, 16, 'SCOPE 3         tCO2e  23', ink.quiet);

  grid.line(9, 20, 37, 20, rule, '.');
  grid.text(9, 19, 'TREND', ink.quiet);
  grid.text(18, 19, '.-.__.---..--', rule);
}

function tableExample(grid, time) {
  report(grid, time);
  const question = 'IS SCOPE 2 DISCLOSED?';
  grid.box(47, 2, 32, 5, rule);
  grid.text(49, 3, 'TCFD QUESTION', ink.lavender);
  if (time >= 2.15) {
    const typed = Math.ceil(ramp(time, 2.15, 2.93) * question.length);
    grid.text(49, 5, question.slice(0, typed), ink.paper);
  } else {
    grid.text(49, 5, '_', ink.quiet);
  }

  const retriever = time >= 2.93;
  const found = time >= 3.6;
  grid.box(47, 8, 32, 11, rule);
  if (time < 1.55) {
    grid.text(49, 10, 'SEMANTIC CHUNKING', ink.lavender);
    grid.text(49, 12, '[ TEXT ]', time >= 0.68 ? ink.lavender : ink.quiet);
    grid.text(59, 12, '[ TABLE ]   [ CHART ]', ink.slate);
    grid.text(49, 15, 'SEPARATE REPORT ELEMENTS', ink.quiet);
  } else if (!retriever) {
    grid.text(49, 10, 'TABLE ENRICHMENT', ink.mint);
    grid.text(49, 12, '| Scope 2 | tCO2e | FY23 |', ink.sage);
    grid.text(49, 13, '|---------|-------|------|', rule);
    grid.text(49, 15, '+ EMISSIONS TABLE CONTEXT', ink.slate);
  } else if (!found) {
    grid.text(49, 10, 'PINECONE SEMANTIC SEARCH', ink.lavender);
    grid.text(49, 12, '> QUERY EMBEDDING', ink.slate);
    grid.text(49, 14, '.'.repeat(Math.floor(ramp(time, 2.93, 3.6) * 22)), ink.lavender);
  } else {
    grid.text(49, 10, 'LLM DISCLOSURE SUMMARY', ink.sage);
    grid.text(49, 12, 'YES. SCOPE 2 IS DISCLOSED.', ink.paper);
    grid.text(49, 15, 'EMISSIONS TABLE / PAGE 12', ink.sage);
    grid.text(42, 15, '<----', ink.mint);
  }

  footer(grid, 'SUSTAINABILITY RAG', found ? 'ANSWER GROUNDED IN RETRIEVED EVIDENCE' : 'PDF TABLES AND CHARTS', ink.lavender);
}

const energy = [
  {year: 2021, value: 48, x: 15},
  {year: 2022, value: 30, x: 23},
  {year: 2023, value: 60, x: 31},
];
const lowest = energy.reduce((min, bar) => bar.value < min.value ? bar : min);

function chartExample(grid, time) {
  reportPage(grid, 18);
  const found = time >= 4.95;
  const question = 'WHICH YEAR USED LEAST ENERGY?';
  const visible = Math.max(0, Math.floor((time - 1.5) / 0.42));

  grid.text(8, 7, 'ENERGY USE (GWh)', ink.paper);
  grid.line(12, 9, 12, 19, page);
  grid.line(12, 19, 36, 19, page);
  for (const [row, tick] of [[9, '60'], [14, '30'], [19, ' 0']]) {
    if (row < 19) grid.line(13, row, 36, row, rule, '.');
    grid.text(9, row, tick + ' +', ink.slate);
  }
  for (const [index, {year, value, x}] of energy.entries()) {
    const selected = found && year === lowest.year;
    const read = index < visible;
    const top = 19 - value / 6;
    const color = selected ? ink.sage : read ? ink.cyan : '#7793aa';
    grid.paint(x, top, 4, 19 - top, selected ? '#173429' : read ? '#142a3a' : '#111b28');
    for (let row = top; row < 19; row++) grid.text(x, row, row === top ? '++++' : '::::', color);
    grid.text(x + 1, top - 1, String(value), color);
    grid.text(x, 20, String(year), selected ? ink.sage : ink.slate);
  }
  if (time > 0.4 && time < 1.62) {
    const row = 9 + Math.floor(ramp(time, 0.4, 1.62) * 9);
    grid.text(13, row, '>', ink.cyan);
    grid.text(36, row, '<', ink.cyan);
  }

  grid.box(47, 2, 32, 5, rule);
  grid.text(49, 3, 'QUESTION / ENERGY USE', ink.lavender);
  const typed = Math.ceil(ramp(time, 2.25, 3.55) * question.length);
  grid.text(49, 5, question.slice(0, typed) || '_', typed ? ink.paper : ink.quiet);

  grid.box(47, 8, 32, 8, rule);
  grid.text(49, 9, visible > 0 ? 'EXTRACTED CHART DATA' : 'READING CHART', ink.cyan);
  for (const [index, {year, value}] of energy.entries()) {
    if (index >= visible) break;
    const selected = found && year === lowest.year;
    if (selected) grid.paint(48, 11 + index, 29, 1, '#19332c');
    grid.text(49, 11 + index, year + '  |  ' + value + ' GWh', selected ? ink.sage : ink.paper);
  }

  grid.box(47, 17, 32, 6, rule);
  grid.text(49, 18, found ? 'ANSWER FROM CHART' : time >= 3.55 ? 'RETRIEVING CHART EVIDENCE' : 'SOURCE / PAGE 18', found ? ink.sage : ink.quiet);
  if (found) {
    grid.text(49, 20, lowest.year + ' WAS LOWEST: ' + lowest.value + ' GWh.', ink.paper);
    grid.text(49, 21, 'ENERGY USE CHART / PAGE 18', ink.sage);
    grid.text(42, 12, '<----', ink.mint);
  }

  footer(grid, 'SUSTAINABILITY RAG', found ? 'CHART VALUES SUPPORT THE ANSWER' : 'EXTRACTING VALUES FROM A PDF CHART', ink.lavender);
}

export function sustainability(grid, time) {
  const chartStarts = 6.65;
  if (time < chartStarts) tableExample(grid, time * 5 / chartStarts);
  else chartExample(grid, time - chartStarts);
}
