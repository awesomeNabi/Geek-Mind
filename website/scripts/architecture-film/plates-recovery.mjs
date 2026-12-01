const cream = '#f0e7d5';
const moss = '#b8c38e';
const copper = '#e29473';
const amber = '#d0ad6d';

function unit(value) {
  return Math.max(0, Math.min(1, value));
}

function reveal(t, start, duration) {
  const x = unit((t - start) / duration);
  return x * x * (3 - 2 * x);
}

const contour = Array.from({ length: 18 }, (_, i) => {
  const d = 14 * i;
  return `<path d="M ${669 - d * .32} ${590 + d * .37} C ${781 + d * .28} ${624 + d * .31}, ${784 + d * .31} ${501 + d * .31}, ${898 + d * .46} ${510 + d * .43} S ${1046 + d * .56} ${700 + d * .23}, ${1209 + d * .54} ${614 + d * .38} S ${1377 + d * .74} ${413 + d * .55}, ${1477 + d * .34} ${448 + d * .71}"/>`;
}).join('');

const traces = {
  prefix: 'M 752 435 C 802 435 805 382 865 382 S 931 415 970 415',
  failed: 'M 970 415 C 1000 415 1008 423 1040 423',
  original: 'M 1040 423 C 1104 423 1115 474 1180 474 H 1292',
  resumed: 'M 970 415 C 1031 415 1012 321 1104 321 C 1186 321 1176 386 1244 386 H 1317',
  audit: 'M 1040 423 C 1040 529 1027 557 1083 557 H 1155',
};

const lengths = { prefix: 241, failed: 71, resumed: 407, audit: 236 };

function trace(name, color, progress, width = 2.4) {
  if (progress <= 0) return '';
  const length = lengths[name];
  return `<path d="${traces[name]}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none" stroke-dasharray="${progress * length} ${length}"/>`;
}

function node(x, y, color, amount, mode = 'ring') {
  const signs = {
    ring: `<circle cx="${x}" cy="${y}" r="3.4" fill="${color}"/>`,
    pass: `<path d="m ${x - 7},${y + 1} l 5,5 10,-11" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    fail: `<path d="m ${x - 5},${y - 5} l 10,10 m 0,-10 l -10,10" stroke="${color}" stroke-width="2.1" stroke-linecap="round"/>`,
  };
  return `<g opacity="${amount}"><circle cx="${x}" cy="${y}" r="14" fill="#27312a" stroke="${color}" stroke-width="1.1"/>${signs[mode]}</g>`;
}

function legend(x, y, label, color, opacity = 1) {
  return `<text x="${x}" y="${y}" text-anchor="middle" opacity="${opacity}" fill="${color}" font-family="Liberation Mono, monospace" font-size="17" letter-spacing=".5">${label}</text>`;
}

export function recovery(t) {
  const fail = reveal(t, .18, .75);
  const query = reveal(t, 2.3, 1.6);
  const replan = reveal(t, 4.15, 2.65);
  const end = reveal(t, 6.85, .95);
  const wobble = Math.sin(t * 2.2) * .14;
  const ringing = unit(t / 2.7);
  const flare = Math.sin(Math.PI * ringing) * .64;
  return `<defs>
    <radialGradient id="recovery-paper" cx=".46" cy=".40" r=".62">
      <stop offset="0" stop-color="#3b4935"/><stop offset=".70" stop-color="#28362e"/><stop offset="1" stop-color="#151e1b"/>
    </radialGradient>
    <pattern id="recovery-ink-grain" width="8" height="8" patternUnits="userSpaceOnUse">
      <path d="M 0 2 H 8 M 2 4 h1 M 5 7 h2" stroke="#f0e7d5" opacity=".22" stroke-width=".6"/>
    </pattern>
    <marker id="recovery-arrow" markerWidth="5" markerHeight="6" refX="4.3" refY="3" orient="auto">
      <path d="M .3 .3 L 4.8 3 L .3 5.7" fill="none" stroke="${moss}" stroke-width=".85"/>
    </marker>
  </defs>
  <rect x="624" y="17" width="862" height="860" fill="url(#recovery-paper)"/>
  <rect x="624" y="17" width="862" height="860" fill="url(#recovery-ink-grain)" opacity=".32"/>
  <g fill="none" stroke="#c4cb96" stroke-width="1" opacity=".22" transform="rotate(${wobble} 1050 447)">${contour}</g>
  <g fill="none" stroke="#c4cb96" opacity=".21">
    <circle cx="1051" cy="443" r="287"/><circle cx="1051" cy="443" r="276" stroke-dasharray="2 6"/>
    <circle cx="1051" cy="443" r="233" stroke-dasharray="2 7"/>
    <path d="M 744 443 H 1358 M 1051 135 V 749" stroke-dasharray="3 9"/>
    <path d="M 1042 156 h18 m-9-9 v18 M 1042 729 h18 m-9-9 v18 M 741 443 h18 m-9-9 v18 M 1337 443 h18 m-9-9 v18"/>
  </g>
  ${legend(1050, 240, 'RECOVERY JOURNAL', cream, .86)}
  ${trace('prefix', '#58684e', 1, 11)}
  ${trace('prefix', moss, 1, 3.6)}
  ${trace('failed', copper, fail, 2.8)}
  <path d="${traces.original}" stroke="#d3b09a" stroke-opacity=".41" stroke-dasharray="3 7" stroke-width="2" fill="none"/>
  <path d="${traces.resumed}" stroke="#a5b18c" stroke-opacity=".43" stroke-dasharray="3 7" fill="none"/>
  ${trace('audit', amber, query)}
  ${trace('resumed', '#718558', replan, 10)}
  ${trace('resumed', moss, replan, 3.4)}
  <path d="M 1276 386 H 1300" opacity="${end}" fill="none" stroke="${moss}" stroke-width="2" marker-end="url(#recovery-arrow)"/>
  ${node(752, 435, moss, 1)}
  ${node(865, 382, moss, 1, 'pass')}
  ${node(970, 415, moss, 1, 'pass')}
  <circle cx="1040" cy="423" r="${16 + 55 * ringing}" fill="none" opacity="${flare}" stroke="${copper}" stroke-width="1.2"/>
  ${node(1040, 423, copper, fail, 'fail')}
  ${node(1155, 557, amber, query)}
  ${node(1104, 321, moss, reveal(t, 4.9, .6))}
  ${node(1317, 386, moss, end, 'pass')}
  ${legend(865, 347, 'confirmed', moss)}
  ${legend(1046, 466, 'target missed', copper, fail)}
  ${legend(1155, 601, 'query original command', amber, query)}
  ${legend(1104, 282, 'fresh observation', cream, reveal(t, 4.35, .8))}
  ${legend(1268, 348, 'goal verified', moss, end)}
  <g opacity="${end * .66}" stroke="${moss}" fill="none">
    <circle cx="1317" cy="386" r="24"/><circle cx="1317" cy="386" r="29" stroke-dasharray="2 5"/>
  </g>`;
}
