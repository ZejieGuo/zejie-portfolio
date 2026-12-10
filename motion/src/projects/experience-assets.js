import {fireWatch, maintenance} from './systems.js';
import {sustainability} from './sustainability.js';
import {smartFilter} from './vision.js';
import {calibration} from './calibration.js';
import {fusion} from './fusion.js';
import {motion} from './motion.js';

export const fontFamily = '"Menlo", "DejaVu Sans Mono", monospace';

export const layouts = {
  standard: {columns: 84, rows: 27, size: 17, rowHeight: 16, left: 50},
  detailed: {columns: 110, rows: 35, size: 13.2, rowHeight: 12.5, left: 43},
};

export const experienceAssets = [
  ['camera-calibration', calibration, 'detailed', 10],
  ['sensor-fusion', fusion, 'detailed'],
  ['motion-detection', motion, 'detailed', 12, 60],
  ['smart-filter', smartFilter, 'detailed', 14],
  ['fire-watch', fireWatch],
  ['sustainability-rag', sustainability, 'standard', 14],
  ['predictive-maintenance', maintenance],
];
