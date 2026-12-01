import { copyFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const source = new URL('../../docs/assets/', import.meta.url);
const destination = new URL('../public/media/', import.meta.url);
mkdirSync(destination, { recursive: true });
const files = [
  ['go2-piper-combined.jpg', 'go2-piper-combined.jpg'],
  ['geek-mind-real-world-demo.mp4', 'geek-mind-real-world-demo.mp4'],
  ['geek-mind-real-world-poster.jpg', 'geek-mind-real-world-poster.jpg'],
  ['geek-mind-architecture.svg', 'geek-mind-architecture.svg'],
  ['geek-mind-architecture.png', 'geek-mind-architecture.png'],
  ['geek-mind-architecture.pdf', 'geek-mind-architecture.pdf'],
  ...['flow.mp4', 'flow.svg', 'en.vtt', 'zh.vtt'].map(suffix => {
    const filename = `geek-mind-architecture-${suffix}`;
    return [filename, filename];
  }),
  ['geek-mind-demo.mp4', 'geek-mind-demo.mp4'],
  ['geek-mind-demo-cover.jpg', 'geek-mind-demo-cover.jpg'],
  ['geek-mind-frontend-demo.gif', 'geek-mind-frontend-demo.gif'],
  ['stardojo-agent-demo.gif', 'stardojo-agent-demo.gif'],
  ['optimus-agent-demo.gif', 'optimus-agent-demo.gif'],
  ['optimus-agent-poster.png', 'optimus-agent-poster.png'],
  ['optimus-benchmark.json', 'optimus-benchmark.json'],
  ['microduck-interactive-preview.png', 'microduck-interactive-preview.png'],
  ['microduck-agent-demo.gif', 'microduck-agent-demo.gif'],
  ['microduck-agent-poster.png', 'microduck-agent-poster.png'],
  ['microduck-validation.json', 'microduck-validation.json'],
  ['microduck-recovery-case.json', 'microduck-recovery-case.json'],
  ['microduck-recovery-bathroom.jpg', 'microduck-recovery-bathroom.jpg'],
  ['microduck-recovery-plan.gif', 'microduck-recovery-plan.gif'],
  ['microduck-recovery-plan-poster.png', 'microduck-recovery-plan-poster.png'],
  ['microduck-recovery-rerun.gif', 'microduck-recovery-rerun.gif'],
  ['microduck-recovery-rerun-poster.png', 'microduck-recovery-rerun-poster.png'],
  ...['reel', 'franka', 'yam', 'piper'].flatMap(id => ['mp4', 'jpg'].map(ext => {
    const filename = `roboverse-${id}.${ext}`;
    return [filename, filename];
  })),
  ['roboverse-evidence.json', 'roboverse-evidence.json'],
  ['architecture-src/unitree-go2.png', 'unitree-go2.png'],
  ['architecture-src/arx-x5.png', 'arx-x5.png'],
  ['architecture-src/ATTRIBUTION.md', 'ATTRIBUTION.md'],
];
for (const [from, to] of files) copyFileSync(new URL(from, source), new URL(to, destination));
console.log(`Prepared ${files.length} existing project assets in ${fileURLToPath(destination)}`);
