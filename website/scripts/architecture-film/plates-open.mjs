const ink = '#28251f';
const paper = '#f0e7d5';
const red = '#a64730';
const bronze = '#946a37';
const moss = '#4d633e';
const indigo = '#475a71';
const serif = 'Liberation Serif, Georgia, serif';
const mono = 'Liberation Mono, monospace';

const clamp = value => Math.max(0, Math.min(1, value));
const lerp = (a, b, p) => a + (b - a) * p;
const ease = value => {
  const p = clamp(value);
  return p * p * (3 - 2 * p);
};
const cue = (t, begin, end) => ease((t - begin) / (end - begin));
const num = value => Number(value.toFixed(3));
const opacity = value => `opacity="${num(clamp(value))}"`;

function coordinate(points, p) {
  const a = 1 - p;
  return [0, 1].map(axis => num(a ** 3 * points[0][axis]
    + 3 * a ** 2 * p * points[1][axis]
    + 3 * a * p ** 2 * points[2][axis] + p ** 3 * points[3][axis]));
}

function guide(points) {
  return `M${points[0].join(' ')} C${points.slice(1).map(point => point.join(' ')).join(' ')}`;
}

function inscription(options) {
  const { x, y, label, color = ink, size = 16, anchor = 'start', tracking = 2 } = options;
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${mono}" font-size="${size}" letter-spacing="${tracking}" fill="${color}">${label}</text>`;
}

function radialMarks(x, y, radius, count, color) {
  const marks = Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * 2 * Math.PI;
    const inner = radius - (index % 5 === 0 ? 11 : 6);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return `M${num(x + c * inner)} ${num(y + s * inner)}L${num(x + c * radius)} ${num(y + s * radius)}`;
  }).join('');
  return `<path d="${marks}" fill="none" stroke="${color}" stroke-width=".85"/>`;
}

function thread(points, color, t, start, end) {
  const p = clamp((t - start) / (end - start));
  const bead = coordinate(points, p);
  const trails = [0.095, 0.18, 0.29].filter(delta => p >= delta && p <= 1).map((delta, index) => {
    const [x, y] = coordinate(points, p - delta);
    return `<circle cx="${x}" cy="${y}" r="${3 - index * 0.6}" fill="${color}" opacity="${num((1 - index * 0.19) * (1 - cue(p, 0.94, 1)))}"/>`;
  }).join('');
  return `<g fill="none" stroke="${color}">
    <path d="${guide(points)}" stroke-width="1" stroke-dasharray="2 6" opacity=".58"/>
    <path d="${guide(points)}" pathLength="100" stroke-width="1.8" stroke-dasharray="${num(100 * p)} 100" opacity="${num(cue(t, start, start + 0.16))}"/>
    ${trails}
    ${p > 0 && p < 1 ? `<circle cx="${bead[0]}" cy="${bead[1]}" r="5" fill="${paper}" stroke-width="2"/><circle cx="${bead[0]}" cy="${bead[1]}" r="2" fill="${color}"/>` : ''}
  </g>`;
}

function waveform(t) {
  const points = Array.from({ length: 119 }, (_, index) => {
    const pos = index / 118;
    const x = 754 + 190 * pos;
    const envelope = Math.sin(Math.PI * pos) ** 1.2;
    const sample = Math.sin(index * 0.47 + t * 6.5) * 16 + Math.sin(index * 0.8 - t * 3.4) * 10;
    return `${index === 0 ? 'M' : 'L'}${num(x)} ${num(306 + envelope * sample)}`;
  }).join('');
  return `<g ${opacity(cue(t, 0.06, 0.57))}>
    ${inscription({ x: 753, y: 239, label: 'TASK REQUEST', color: red, size: 16 })}
    <text x="750" y="273" fill="${ink}" font-family="${serif}" font-style="italic" font-size="28">“Lift the red cube”</text>
    <path d="M752 306h196" stroke="${red}" stroke-width=".7" opacity=".5"/>
    <path d="${points}" fill="none" stroke="${red}" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="946" cy="306" r="4.5" fill="${red}"/>
  </g>`;
}

function opticalField(t) {
  const sweep = 242 + 92 * ((t * 0.42) % 1);
  const dots = Array.from({ length: 9 }, (_, row) => Array.from({ length: 12 }, (_, col) => {
    const x = 1214 + col * 11.5 + (row % 2) * 3;
    const y = 246 + row * 11;
    const delta = Math.abs((y - sweep) / 35);
    const silhouette = col > 3 && col < 8 && row > 1 && row < 7;
    return `<circle cx="${x}" cy="${y}" r="${silhouette ? 2.35 : 1.2}" fill="${silhouette ? red : indigo}" opacity="${num(clamp((1 - delta) * 0.56 + (silhouette ? 0.36 : 0.21)))}"/>`;
  }).join('')).join('');
  return `<g ${opacity(cue(t, 0.44, 1.04))}>
    ${inscription({ x: 1201, y: 200, label: 'PUBLIC RGB-D', color: indigo })}
    <ellipse cx="1279" cy="291" rx="88" ry="62" fill="${indigo}" opacity=".09"/>
    <path d="M1186 291h186M1279 220v143" stroke="${indigo}" stroke-width=".8" opacity=".55"/>
    <ellipse cx="1279" cy="291" rx="88" ry="62" fill="none" stroke="${indigo}" stroke-width="1.15"/>
    <ellipse cx="1279" cy="291" rx="94" ry="67" fill="none" stroke="${indigo}" stroke-width=".75" opacity=".66"/>
    <g clip-path="url(#open-intake-field)">${dots}<path d="M1186 ${num(sweep)}h186" stroke="${indigo}" opacity=".6" stroke-width="1.4"/></g>
    <circle cx="1193" cy="319" r="4.5" fill="${indigo}"/>
  </g>`;
}

function tcpField(t) {
  const pose = [[1194, 602], [1238, 572], [1249, 536], [1298, 532]];
  const p = (t * 0.61) % 1;
  const [tipX, tipY] = coordinate(pose, p);
  return `<g ${opacity(cue(t, 0.78, 1.3))}>
    <path d="M1172 626h160m-138-4v-120" stroke="${moss}" stroke-width="1.2" opacity=".78"/>
    <path d="M1194 626l-46 28m46-28v-28" stroke="${moss}" stroke-width="1.2" opacity=".78"/>
    <path d="M1194 626h133m-133-120v100" stroke="${moss}" stroke-width=".85" stroke-dasharray="2 8" opacity=".67"/>
    <path d="${guide(pose)}" stroke="${moss}" stroke-width="2.1" fill="none"/>
    <path d="M1298 532v94m0-94h-104" stroke="${moss}" stroke-width=".9" stroke-dasharray="3 5" opacity=".8"/>
    <circle cx="1194" cy="602" r="4.5" fill="${moss}"/>
    <circle cx="${tipX}" cy="${tipY}" r="6.2" fill="${paper}" stroke="${moss}" stroke-width="1.5"/>
    <circle cx="${tipX}" cy="${tipY}" r="2.4" fill="${moss}"/>
    <circle cx="1298" cy="532" r="4.5" fill="${moss}"/>
    ${inscription({ x: 1166, y: 684, label: 'MEASURED TCP', color: moss })}
  </g>`;
}

function goalCube(t) {
  const reveal = cue(t, 2.19, 3.3);
  const seal = cue(t, 3.18, 3.95);
  const approach = 28 * (1 - reveal);
  const contours = Array.from({ length: 7 }, (_, index) => {
    const r = 130 + index * 8;
    return `<ellipse cx="1041" cy="453" rx="${r}" ry="${num(r * 0.73)}" transform="rotate(-24 1041 453)" fill="none" stroke="${red}" stroke-width=".72" opacity="${num((0.19 - index * 0.019) * seal)}"/>`;
  }).join('');
  return `<g>${contours}
    <g ${opacity(reveal)}>
      <ellipse cx="1043" cy="530" rx="101" ry="19" fill="url(#open-intake-hatch)" opacity=".6"/>
      <path d="M955 415l88-43 86 43-87 44z" transform="translate(0 ${num(-approach)})" fill="#c57052" stroke="${red}" stroke-width="1.5"/>
      <path d="M955 415l87 44v79l-87-45z" transform="translate(${num(-approach)} ${num(approach / 3)})" fill="#ab4d36" stroke="${red}" stroke-width="1.5"/>
      <path d="M1042 459l87-44v78l-87 45z" transform="translate(${num(approach)} ${num(approach / 3)})" fill="#783223" stroke="${red}" stroke-width="1.5"/>
      <path d="M955 415l87 44v79l-87-45zM1042 459l87-44v78l-87 45z" fill="url(#open-intake-cube-grain)" opacity="${num(seal * 0.58)}"/>
      <path d="M955 415l87 44 87-44m-87 44v79" fill="none" stroke="#ebac83" stroke-width="1.25" opacity="${num(seal * 0.85)}"/>
    </g>
    <g ${opacity(cue(t, 3.62, 4.18))}>
      <path d="M1041 557v22m-16 0h32" stroke="${red}" stroke-width="1" opacity=".76"/>
      ${inscription({ x: 1041, y: 602, label: 'TASK CONTEXT', color: red, anchor: 'middle', size: 15 })}
    </g>
  </g>`;
}

export function intake(t, length = 6) {
  const time = t * 6 / length;
  const rotate = num(7 + 8 * ease(time / 6));
  return `<g>
    <defs>
      <clipPath id="open-intake-field"><ellipse cx="1279" cy="291" rx="88" ry="62"/></clipPath>
      <pattern id="open-intake-hatch" width="5" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(19)"><path d="M0 0h5" stroke="${red}" stroke-width=".75" opacity=".61"/></pattern>
      <pattern id="open-intake-cube-grain" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-36)"><path d="M0 0h6" stroke="${paper}" stroke-width=".85" opacity=".45"/></pattern>
      <radialGradient id="open-intake-glow"><stop offset="0" stop-color="#e2b37d" stop-opacity=".36"/><stop offset="1" stop-color="#e2b37d" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="1046" cy="441" rx="354" ry="324" fill="url(#open-intake-glow)"/>
    <g ${opacity(cue(time, 0, 0.7))} transform="rotate(${rotate} 1050 447)">
      <circle cx="1050" cy="447" r="344" fill="none" stroke="${bronze}" stroke-opacity=".27" stroke-width="1"/>
      <circle cx="1050" cy="447" r="328" fill="none" stroke="${bronze}" stroke-opacity=".28" stroke-width=".7"/>
      <circle cx="1050" cy="447" r="273" fill="none" stroke="${bronze}" stroke-opacity=".20" stroke-width=".8" stroke-dasharray="1.1 4"/>
      <g opacity=".5">${radialMarks(1050, 447, 344, 100, bronze)}</g>
      <path d="M734 577Q1018 867 1337 580M755 285Q1008 55 1328 234M786 216Q936 53 1136 110" fill="none" stroke="${bronze}" stroke-width=".95" opacity=".36"/>
      <circle cx="807" cy="690" r="4" fill="${bronze}" opacity=".63"/><circle cx="1328" cy="234" r="4" fill="${bronze}" opacity=".63"/>
    </g>
    ${thread([[946, 306], [985, 291], [994, 374], [1027, 432]], red, time, 0.85, 3.20)}
    ${thread([[1193, 319], [1143, 320], [1149, 361], [1057, 438]], indigo, time, 1.22, 3.48)}
    ${thread([[1194, 602], [1145, 613], [1103, 555], [1063, 465]], moss, time, 1.48, 3.69)}
    ${waveform(time)}${opticalField(time)}${tcpField(time)}${goalCube(time)}
  </g>`;
}

function pageRuling() {
  return Array.from({ length: 9 }, (_, index) => {
    const y = 362 + index * 22;
    return `<path d="M778 ${y} Q916 ${y - 24} 1041 ${y + 4} M1054 ${y + 4} Q1186 ${y - 21} 1322 ${y + 1}" fill="none" stroke="${bronze}" stroke-width=".8" opacity=".49"/>`;
  }).join('');
}

function ledger(commit) {
  const sheet = 'M752 312Q920 266 1047 319Q1168 272 1349 318L1342 576Q1191 542 1052 595Q905 551 752 584Z';
  return `<g>
    <ellipse cx="1051" cy="603" rx="303" ry="41" fill="url(#open-durable-shadow)" opacity=".56"/>
    <path d="M740 331Q899 272 1045 320Q1192 276 1357 338L1362 603Q1185 566 1050 617Q897 579 739 613Z" fill="#5a4a33" stroke="${ink}" stroke-width="2.5"/>
    <path d="M744 328Q915 283 1047 327Q1173 290 1350 333L1349 594Q1206 559 1051 609Q898 569 744 602Z" fill="#dac4a1" stroke="${bronze}" stroke-width="1.6"/>
    <path d="M748 322Q915 278 1047 323Q1173 286 1349 330L1346 585Q1206 550 1051 602Q898 559 748 595Z" fill="#e2ceaf" stroke="${bronze}" stroke-width="1.1"/>
    <path d="${sheet}" fill="url(#open-durable-paper)" stroke="${ink}" stroke-width="1.4"/>
    <path d="M1047 320q-12 109 5 275 M1037 322q-11 112 6 268 M1057 321q-13 111 4 268" fill="none" stroke="${bronze}" stroke-width=".92" opacity=".54"/>
    ${pageRuling()}
    <path d="M821 348q-12 108-4 198 M967 341q-9 103 3 199 M1129 341q-10 102 0 200 M1268 340q-3 99-4 184" fill="none" stroke="${red}" stroke-width=".74" opacity=".46"/>
    <path d="M754 578Q900 536 1047 591Q1196 537 1338 569" stroke="${bronze}" opacity=".42" stroke-width="1.2" fill="none"/>
    ${inscription({ x: 784, y: 344, label: 'PLAN REGISTER', color: bronze, size: 15 })}
    ${inscription({ x: 1091, y: 348, label: 'NODE JOURNAL', color: bronze, size: 15 })}
    <g ${opacity(commit)}>
      ${inscription({ x: 1100, y: 399, label: 'r1', color: moss, size: 13, tracking: 1 })}
      ${inscription({ x: 1145, y: 395, label: 'PLAN', color: moss, size: 13, tracking: 1 })}
      <path d="M1100 420q106-19 203-3 M1100 450q104-17 199-3 M1100 470q60-9 109-5" fill="none" stroke="${moss}" stroke-width="1.2" opacity=".66"/>
    </g>
    <path d="M1042 594l-4 43 12-6 12 8-9-43z" fill="${red}" opacity=".92"/>
    <text x="1050" y="674" text-anchor="middle" font-family="${serif}" font-size="31" fill="${ink}">SQLite</text>
    ${inscription({ x: 1050, y: 701, label: 'DURABLE LEDGER', color: bronze, anchor: 'middle', size: 14, tracking: 3 })}
  </g>`;
}

function folio(t) {
  const p = cue(t, 0.48, 2.72);
  const lifted = 80 * Math.sin(Math.PI * p);
  const x = lerp(823, 905, p);
  const y = lerp(210, 445, p) - lifted;
  const theta = lerp(-23, -7, p) + 13 * Math.sin(Math.PI * p);
  const scale = lerp(0.83, 0.75, p);
  const appear = cue(t, 0.17, 0.78) * (1 - cue(t, 2.63, 2.96));
  return `<g ${opacity(appear)} transform="translate(${num(x)} ${num(y)}) rotate(${num(theta)}) scale(${num(scale)})">
    <path d="M-116-99h184l31 34v174h-215z" transform="translate(9 12)" fill="#7d4c32" opacity=".16"/>
    <path d="M-116-99h184l31 34v174h-215z" fill="#f5ead2" stroke="${bronze}" stroke-width="2"/>
    <path d="M68-99v33h31" fill="#ddc39a" stroke="${bronze}" stroke-width="1.3"/>
    <path d="M-98-73v155m0-77h179M-89 30h154m-154 25h144m-144 25h86" fill="none" stroke="${bronze}" stroke-width=".9" opacity=".67"/>
    ${inscription({ x: -86, y: -62, label: 'PLAN / r1', color: red, size: 14 })}
    <text x="-87" y="-24" font-family="${serif}" font-size="26" fill="${ink}">TaskPlan</text>
    ${inscription({ x: -86, y: 23, label: 'nodes[]', color: moss, size: 13, tracking: 1 })}
    ${inscription({ x: -86, y: 49, label: 'depends_on[]', color: moss, size: 13, tracking: 1 })}
    <circle cx="70" cy="77" r="10" fill="none" stroke="${red}" stroke-width=".8"/>
    <path d="M65 78l3 4 8-10" fill="none" stroke="${red}" stroke-width="1.8"/>
  </g>`;
}

function commitSeal(t) {
  const p = cue(t, 2.57, 3.02);
  const inkSpread = Math.sin(Math.PI * p);
  return `<g ${opacity(p)} transform="translate(903 446) rotate(-9) scale(${num(0.70 + p * 0.30 + inkSpread * 0.058)})">
    <ellipse rx="84" ry="35" fill="${moss}" opacity="${num(0.05 + inkSpread * 0.09)}"/>
    <ellipse rx="76" ry="29" fill="none" stroke="${moss}" stroke-width="1.7"/>
    <ellipse rx="70" ry="23" fill="none" stroke="${moss}" stroke-width=".75"/>
    ${inscription({ x: 0, y: 5, label: 'COMMITTED', color: moss, size: 14, anchor: 'middle', tracking: 1.3 })}
    <path d="M-79-4l-24-10m28 7 6-7m151 19 10 5m-3-11 12 1" fill="none" stroke="${moss}" stroke-width="1.2" opacity="${num(0.6 * inkSpread)}"/>
  </g>`;
}

const nodes = [
  { x: 1036, y: 447, label: 'Observe', at: 5.03, unlocked: 5.52, align: 'lower' },
  { x: 1145, y: 346, label: 'Locate', at: 5.62, unlocked: 6.22, align: 'upper' },
  { x: 1145, y: 548, label: 'Reach', at: 5.72, unlocked: 6.4, align: 'lower' },
  { x: 1262, y: 447, label: 'Grasp', at: 6.65, unlocked: 7.32, align: 'lower' },
  { x: 1384, y: 447, label: 'Lift', at: 7.48, unlocked: 8.14, align: 'lower' },
];

const branches = [
  { points: [[1054, 447], [1089, 447], [1089, 346], [1127, 346]], start: 5.47, end: 6.08 },
  { points: [[1054, 447], [1089, 447], [1089, 548], [1127, 548]], start: 5.51, end: 6.23 },
  { points: [[1163, 346], [1200, 346], [1207, 447], [1244, 447]], start: 6.19, end: 6.81 },
  { points: [[1163, 548], [1200, 548], [1207, 447], [1244, 447]], start: 6.36, end: 6.91 },
  { points: [[1280, 447], [1321, 447], [1325, 447], [1366, 447]], start: 7.24, end: 8.03 },
];

function graphNode({ x, y, label, at, unlocked, align }, time) {
  const born = cue(time, at, at + 0.22);
  const check = cue(time, unlocked, unlocked + 0.31);
  const ping = Math.sin(Math.PI * cue(time, unlocked - 0.08, unlocked + 0.46));
  const color = check > 0.5 ? moss : red;
  const textY = align === 'upper' ? y - 34 : y + 49;
  return `<g ${opacity(0.22 + 0.78 * born)}>
    <circle cx="${x}" cy="${y}" r="${num(25 + 8 * ping)}" fill="none" stroke="${color}" stroke-width=".8" opacity="${num(0.30 + 0.28 * ping)}"/>
    <circle cx="${x}" cy="${y}" r="19" fill="${paper}" stroke="${color}" stroke-width="${born > 0.5 ? 2 : 1}"/>
    <circle cx="${x}" cy="${y}" r="4" fill="${red}" ${opacity(1 - check)}/>
    <path d="M${x - 8} ${y}l5 6 11-13" fill="none" stroke="${moss}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" stroke-dasharray="${num(check * 30)} 40" ${opacity(check)}/>
    <text x="${x}" y="${textY}" text-anchor="middle" font-family="${serif}" font-size="25" fill="${ink}">${label}</text>
  </g>`;
}

function dependencyGraph(t) {
  return `<g ${opacity(cue(t, 4.1, 5.03))}>
    <path d="M965 303Q1155 253 1408 318M968 596Q1191 669 1416 599" fill="none" stroke="${bronze}" stroke-width=".85" stroke-dasharray="2 7" opacity=".5"/>
    <path d="M964 588Q1155 650 1416 591" fill="none" stroke="${bronze}" stroke-width=".68" opacity=".34"/>
    <text x="1195" y="252" text-anchor="middle" font-family="${serif}" fill="${ink}" font-size="33">Dependency graph</text>
    ${inscription({ x: 1195, y: 282, label: 'READY NODES ADVANCE', color: bronze, anchor: 'middle', size: 13, tracking: 2 })}
    ${thread([[942, 440], [974, 436], [986, 421], [1017, 447]], moss, t, 4.38, 5.13)}
    ${branches.map(branch => thread(branch.points, moss, t, branch.start, branch.end)).join('')}
    ${nodes.map(node => graphNode(node, t)).join('')}
    ${inscription({ x: 1195, y: 678, label: 'STATE AND RECEIPTS PERSIST', color: moss, anchor: 'middle', size: 13, tracking: 1.6 })}
  </g>`;
}

export function durable(t, length = 9) {
  const time = t * 9 / length;
  const pull = cue(time, 3.52, 4.72);
  const scale = lerp(1, 0.48, pull);
  const move = lerp(0, -245, pull);
  const highlight = cue(time, 2.45, 3.08) * (1 - cue(time, 3.34, 4.02));
  return `<g>
    <defs>
      <linearGradient id="open-durable-paper" x1="0" y1="0" x2="1" y2=".05" gradientUnits="objectBoundingBox"><stop stop-color="#ead9b7"/><stop offset=".40" stop-color="#f6ead0"/><stop offset=".50" stop-color="#cdb385"/><stop offset=".55" stop-color="#f4e7c9"/><stop offset="1" stop-color="#e4cea7"/></linearGradient>
      <pattern id="open-durable-shadow" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><path d="M0 0h5" stroke="${bronze}" stroke-width=".8" opacity=".58"/></pattern>
      <radialGradient id="open-durable-ink"><stop stop-color="#849153" stop-opacity=".4"/><stop offset="1" stop-color="#849153" stop-opacity="0"/></radialGradient>
    </defs>
    <g transform="translate(${num(1050 + move)} 447) scale(${num(scale)}) translate(-1050 -447)">
      ${ledger(cue(time, 2.62, 3.15))}
      ${folio(time)}
      <ellipse cx="903" cy="446" rx="${num(36 + 109 * cue(time, 2.45, 3.34))}" ry="51" fill="url(#open-durable-ink)" ${opacity(highlight)}/>
      ${commitSeal(time)}
    </g>
    ${dependencyGraph(time)}
  </g>`;
}
