import { once } from 'node:events';
import { intake, durable } from './plates-open.mjs';
import { routing, verification } from './plates-route.mjs';
import { recovery } from './plates-recovery.mjs';

export const WIDTH = 1600;
export const HEIGHT = 900;
export const FPS = 30;
export const DURATION = 44;

const ink = '#28251f';
const font = 'Georgia, Liberation Serif, serif';
const mono = 'Liberation Mono, monospace';
const origin = [1050, 447];
const closing = 40.8;
const radius = 394;
const chapter = [
  { start: 0, end: 6, title: ['A task takes', 'shape.'], label: 'External inputs', detail: 'Goal  /  RGB-D  /  live state', margin: '#eee4d1', plate: '#e8ddbd', accent: '#a64730', draw: intake },
  { start: 6, end: 15, title: ['A plan that', 'persists.'], label: 'Durable DAG', detail: 'SQLite  /  plan revision  /  DAG', margin: '#ede1ce', plate: '#eee0c1', accent: '#8e613e', draw: durable },
  { start: 15, end: 24, title: ['One action.', 'Many bodies.'], label: 'Embodiment routing', detail: 'Schema  /  gateway  /  ArmPort', margin: '#e8e5d8', plate: '#dfe3d6', accent: '#435970', draw: routing },
  { start: 24, end: 32, title: ['What actually', 'happened?'], label: 'Layered verification', detail: 'Action receipt  /  goal evidence', margin: '#eee1d5', plate: '#edddc2', accent: '#8f4b38', draw: verification },
  { start: 32, end: 44, title: ['Resume from', 'evidence.'], label: 'Failure recovery', detail: 'Re-observe  /  retry  /  verify', margin: '#e4e6d6', plate: '#233127', accent: '#506846', draw: recovery },
];

const limit = (value, a = 0, b = 1) => Math.max(a, Math.min(b, value));
const tween = (t, from, to) => {
  const x = limit((t - from) / (to - from));
  return x * x * (3 - 2 * x);
};

function hashed(n) {
  const x = Math.sin(n * 12.9898 + 87.47) * 43758.5453;
  return x - Math.floor(x);
}

const fibers = Array.from({ length: 238 }, (_, i) => {
  const x = (hashed(i * 3 + 1) * 151).toFixed(2);
  const y = (hashed(i * 3 + 2) * 143).toFixed(2);
  const size = (.23 + hashed(i * 3 + 3) * 1.11).toFixed(2);
  const whiten = i % 4 === 0;
  return `<circle cx="${x}" cy="${y}" r="${size}" fill="${whiten ? '#fffbed' : '#473523'}" opacity="${whiten ? '.52' : '.21'}"/>`;
}).join('');

const rimTicks = Array.from({ length: 120 }, (_, i) => {
  const length = i % 10 === 0 ? 10 : i % 5 === 0 ? 6 : 3.4;
  return `<path d="M 1050 49 v ${length}" opacity="${i % 10 === 0 ? '.59' : '.27'}" transform="rotate(${i * 3} 1050 447)"/>`;
}).join('');

const horizonLines = Array.from({ length: 22 }, (_, i) => {
  const y = 310 + i * 25;
  return `<path d="M -140 ${y + 70} C 198 ${y - 102}, 456 ${y + 176}, 803 ${y + 91} S 1377 ${y - 61}, 1790 ${y + 23}"/>`;
}).join('');

function baseDefs() {
  return `<defs>
    <pattern id="film-fiber" width="151" height="143" patternUnits="userSpaceOnUse">
      ${fibers}
    </pattern>
    <radialGradient id="film-glaze" cx=".54" cy=".40" r=".72">
      <stop offset=".21" stop-color="#fff9e7" stop-opacity=".12"/>
      <stop offset=".72" stop-color="#42351f" stop-opacity="0"/>
      <stop offset="1" stop-color="#292019" stop-opacity=".69"/>
    </radialGradient>
    <linearGradient id="film-rim" x2=".62" y2="1">
      <stop offset="0" stop-color="#524535"/><stop offset=".26" stop-color="#211f1b"/>
      <stop offset=".7" stop-color="#171919"/><stop offset="1" stop-color="#494233"/>
    </linearGradient>
    <linearGradient id="film-mist" x2="0" y2="1">
      <stop offset="0" stop-color="#ced8d3"/><stop offset=".46" stop-color="#dae3dd"/>
      <stop offset="1" stop-color="#ebddc7"/>
    </linearGradient>
    <radialGradient id="film-light" cx=".52" cy=".46" r=".66">
      <stop offset="0" stop-color="#fff9e8" stop-opacity=".8"/>
      <stop offset="1" stop-color="#fff9e8" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
}

function svg(content, title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="film-title"><title id="film-title">${title}</title>${baseDefs()}${content}</svg>`.replaceAll('\n', '');
}

function paper(color) {
  return `<rect width="1600" height="900" fill="${color}"/>
    <rect width="1600" height="900" fill="url(#film-light)" opacity=".58"/>
    <rect width="1600" height="900" fill="url(#film-fiber)" opacity=".61"/>
    <path d="M 74 68 h 35 m -35 0 v 35 M 1526 68 h -35 m 35 0 v35
             M 74 830 h35 m -35 0 v-35 M 1526 830 h-35 m35 0 v-35"
          stroke="#675642" stroke-width="1" opacity=".26" fill="none"/>`;
}

const focusBeats = {
  0: [[1.15, 1.85, 2.45, 3.19, 1168, 361, .19]],
  6: [[.91, 1.80, 2.78, 3.85, 1038, 432, .21]],
  15: [[1.88, 2.70, 3.55, 4.22, 906, 527, .17], [5.10, 5.82, 6.48, 7.47, 1186, 522, .20]],
  24: [[3.66, 4.32, 5.75, 6.73, 1087, 451, .18]],
  32: [[.62, 1.37, 1.93, 2.65, 1040, 423, .19]],
};

function closeup(start, time) {
  const motion = { x: 0, y: 0, zoom: 0 };
  for (const [begin, hold, leave, end, x, y, zoom] of focusBeats[start]) {
    const amount = tween(time, begin, hold) * (1 - tween(time, leave, end));
    motion.x += (origin[0] - x) * amount * .52;
    motion.y += (origin[1] - y) * amount * .52;
    motion.zoom += zoom * amount;
  }
  return motion;
}

function lenses(layers, t, rush, isPoster = false) {
  const [cx, cy] = origin;
  const opening = isPoster ? 1 : tween(t, 0, .74);
  const size = radius * (.86 + opening * .14) + 16 * rush;
  const roll = isPoster ? 0 : Math.sin(t * .67) * 1.20;
  const sceneMarkup = layers.map(({ record, time, weight }, index) => {
    const motion = isPoster ? { x: 0, y: 0, zoom: 0 } : closeup(record.start, time);
    const zoom = isPoster ? 1 : 1.015 + .03 * Math.sin(time * .68) + rush * .11 + motion.zoom;
    const lift = isPoster ? 0 : Math.sin(t * .46) * 4;
    const paperLayer = `<rect x="560" y="-18" width="995" height="950" fill="${record.plate}"/>`;
    return `<g opacity="${weight}" transform="translate(${cx + motion.x} ${cy + lift + motion.y}) scale(${zoom}) translate(${-cx} ${-cy})">${index === 0 || weight > .01 ? paperLayer + record.draw(time, record.end - record.start) : ''}</g>`;
  }).join('');
  return `<defs><clipPath id="film-aperture"><circle cx="${cx}" cy="${cy}" r="${size}"/></clipPath></defs>
    <circle cx="${cx + 4}" cy="${cy + 6}" r="${size + 21}" fill="#302720" opacity=".085"/>
    <circle cx="${cx}" cy="${cy}" r="${size + 18}" fill="url(#film-rim)"/>
    <g clip-path="url(#film-aperture)" transform="rotate(${roll} ${cx} ${cy})">
      ${sceneMarkup}
      <rect x="560" y="-16" width="1000" height="946" fill="url(#film-glaze)"/>
      <rect x="560" y="-16" width="1000" height="946" fill="url(#film-fiber)" opacity=".42"/>
    </g>
    <circle cx="${cx - 1.5}" cy="${cy}" r="${size + 2}" fill="none" stroke="#a25b40" opacity=".59" stroke-width="1.8"/>
    <circle cx="${cx + .7}" cy="${cy + 1.5}" r="${size + 5}" fill="none" stroke="#88929a" opacity=".53" stroke-width="1.3"/>
    <circle cx="${cx}" cy="${cy}" r="${size + 14}" fill="none" stroke="#c9ac80" opacity=".43" stroke-width=".9"/>
    <g fill="none" stroke="#e3c99e" stroke-width=".8" transform="translate(${cx} ${cy}) scale(${(size + 14) / 398}) translate(${-cx} ${-cy}) rotate(${t * .24} ${cx} ${cy})">${rimTicks}</g>`;
}

function eyebrow(text) {
  return `<text x="111" y="121" font-family="${mono}" font-size="18" fill="${ink}" letter-spacing="3.3">${text}</text>
    <path d="M 112 143 H 522" stroke="${ink}" stroke-width="1" opacity=".32"/>`;
}

function heading(record, time, opacity = 1) {
  const amount = tween(time, 0, .62);
  const secondLine = tween(time, .13, .76);
  const footer = tween(time, .36, 1);
  return `<g opacity="${opacity}">
    <text x="111" y="277" opacity="${footer}" font-family="${mono}" font-size="21" letter-spacing="1.6" fill="${record.accent}">${record.label}</text>
    <g font-family="${font}" font-size="75" fill="${ink}" letter-spacing="-3.1">
      <text x="107" y="${376 + 13 * (1 - amount)}" opacity="${amount}">${record.title[0]}</text>
      <text x="107" y="${467 + 13 * (1 - secondLine)}" opacity="${secondLine}">${record.title[1]}</text>
    </g>
    <g opacity="${footer}" transform="translate(0 ${10 * (1 - footer)})">
      <path d="M 113 517 h44" stroke="${record.accent}" stroke-width="1.4"/>
      <text x="111" y="566" fill="#534839" font-family="${mono}" font-size="19" letter-spacing="-.25">${record.detail}</text>
    </g>
  </g>`;
}

function iconCube(x, y, scale = 1, opacity = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" opacity="${opacity}" fill="none" stroke="#536249" stroke-width="1.7" stroke-linejoin="round">
    <path d="m 0 -28 25 14 v 27 L 0 28 -25 13 v-27 Z M -25 -14 0 0 25 -14 M 0 0 v28"/>
    <path d="M -18 5 L -5 13 M -18 -2 L -5 6 M -18 -9 L -5 -1" stroke-width=".95" opacity=".52"/>
  </g>`;
}

function endCard(t) {
  const open = tween(t, closing, closing + 1.18);
  const text = tween(t, closing + .42, closing + 1.54);
  const drift = 31 * (1 - open);
  return `<g opacity="${open}">
    <rect width="1600" height="900" fill="url(#film-mist)"/>
    <rect width="1600" height="900" fill="url(#film-light)" opacity=".92"/>
    <g opacity=".24" fill="none" stroke="#6d887b" stroke-width="1.15" transform="translate(${drift} ${-drift * .38})">${horizonLines}</g>
    <rect width="1600" height="900" fill="url(#film-fiber)" opacity=".42"/>
    <g opacity="${text}">
      ${iconCube(800, 349 - drift * .28, .79)}
      <text x="800" y="465" fill="#26382f" text-anchor="middle" font-family="${font}" font-size="100" letter-spacing="-5">Geek Mind</text>
      <text x="800" y="522" fill="#43544b" text-anchor="middle" font-family="${mono}" font-size="22" letter-spacing="1.8">An agent runtime for robots</text>
    </g>
  </g>`;
}

export function frame(time) {
  const t = limit(time, 0, DURATION);
  const index = chapter.findLastIndex(item => t >= item.start);
  const current = chapter[index];
  const local = t - current.start;
  const crossfade = index > 0 ? tween(local, 0, .74) : 1;
  const rush = index > 0 && local < 1.2 ? Math.sin(Math.PI * limit(local / 1.2)) * .84 : 0;
  const layers = crossfade < 1 ? [
    { record: chapter[index - 1], time: chapter[index - 1].end - chapter[index - 1].start, weight: 1 },
    { record: current, time: local, weight: crossfade },
  ] : [{ record: current, time: local, weight: 1 }];
  const previousHeading = crossfade < 1 ? heading(chapter[index - 1], 3, 1 - crossfade) : '';
  const body = paper(current.margin) + lenses(layers, t, rush) + eyebrow('GEEK MIND  /  HARNESS') +
    previousHeading + heading(current, local, crossfade) + (t > closing ? endCard(t) : '');
  return svg(body, `Geek Mind — ${current.label}`);
}

export function poster() {
  const stages = [{ record: chapter[0], time: 4.92, weight: 1 }];
  return svg(paper('#eee5d3') + lenses(stages, 0, 0, true) + eyebrow('GEEK MIND  /  HARNESS') + `
    <text x="111" y="267" font-family="${mono}" font-size="19" letter-spacing="1.25" fill="#894b37">Architecture film</text>
    <g font-family="${font}" font-size="72" letter-spacing="-3" fill="${ink}">
      <text x="108" y="370">From intent</text><text x="108" y="458">to action.</text>
    </g>
    <path d="M 113 512 h45" stroke="#894b37" stroke-width="1.4"/>
    <text x="112" y="557" font-family="${mono}" font-size="17.5" fill="#594d3f">44 seconds · captions in EN / 中文</text>
  `, 'Geek Mind architecture film — From intent to action');
}

async function write(value) {
  if (!process.stdout.write(value)) await once(process.stdout, 'drain');
}

const [mode, argument, lastFrame] = process.argv.slice(2);
if (mode === '--poster') {
  await write(poster() + '\n');
} else if (mode === '--info') {
  await write(`${WIDTH} ${HEIGHT} ${FPS} ${DURATION}\n`);
} else if (mode === '--frame' && Number.isFinite(Number(argument))) {
  await write(frame(Number(argument)) + '\n');
} else if (mode === '--frames') {
  const first = Number(argument ?? 0);
  const end = Number(lastFrame ?? FPS * DURATION);
  if (!Number.isInteger(first) || !Number.isInteger(end) || first < 0 || end <= first || end > FPS * DURATION) {
    throw new Error('Frame bounds must describe a nonempty range inside the film.');
  }
  for (let i = first; i < end; i++) await write(frame(i / FPS) + '\n');
} else {
  process.stderr.write('Usage: node film.mjs --poster | --info | --frame SECONDS | --frames [FIRST END]\n');
  process.exitCode = 2;
}
