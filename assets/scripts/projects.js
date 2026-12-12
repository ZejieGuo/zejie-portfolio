'use strict';

const portfolioProjects = {
  work: [
    {id: 'smart-filter', title: 'Smart Filter'},
    {id: 'sensor-fusion', title: 'Sensor Fusion'},
    {id: 'motion-detection', title: 'Motion Detection'},
    {id: 'camera-calibration', title: 'Camera Calibration'},
    {id: 'fire-watch', title: 'Fire Watch'},
    {id: 'predictive-maintenance', title: 'Predictive Maintenance'},
  ],
  'side-project': [
    {id: 'sustainability-rag', title: 'Sustainability Report RAG'},
  ],
};

const mediaVersion = new URL(document.currentScript.src).search;
const illustrationAsset = filename => `assets/illustrations/${filename}${mediaVersion}`;

const illustrations = [
  {
    title: 'Frightened Cat',
    image: illustrationAsset('frightened-cat.png'),
    animatedImage: illustrationAsset('frightened-cat.gif'),
    aspectRatio: 1,
    alt: 'A small black cat shelters beneath tall flowers in the rain.',
  },
  {title: 'Rainbow Dog', image: illustrationAsset('rainbow-dog.jpg'), aspectRatio: 1, alt: 'A dog outlined in rainbow colors against a yellow-green background.'},
  {title: 'Girl in Red', image: illustrationAsset('girl-in-red.jpg'), aspectRatio: 2388 / 1668, alt: 'A girl in a red shirt, with black hair blowing against a green background.'},
  {title: 'Autumn Mood', image: illustrationAsset('autumn-mood.jpg'), aspectRatio: 2388 / 1668, alt: 'A bundled-up figure, autumn leaves, and small characters on a pale yellow background.'},
];

const projectMedia = (id, kind) => kind === 'animation'
  ? `assets/projects/${id}.svg${mediaVersion}#preview`
  : `assets/projects/posters/${id}.svg${mediaVersion}`;
