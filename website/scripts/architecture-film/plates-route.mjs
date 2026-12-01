const ink = '#28251f';
const paper = '#f0e7d5';
const forest = '#4d633e';
const rust = '#a64730';
const bronze = '#946a37';
const indigo = '#475a71';
const geometry = { x: 1050, y: 447 };

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const smooth = value => {
  const p = clamp(value);
  return p * p * (3 - 2 * p);
};
const phase = (time, from, to) => smooth((time - from) / (to - from));
const rad = degrees => degrees * Math.PI / 180;
const polar = (x, y, r, a) => [x + r * Math.cos(a), y + r * Math.sin(a)];

function line(x1, y1, x2, y2, stroke = ink, width = 1, opacity = 1) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`;
}

function point(x, y, r, fill, extra = '') {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
}

function label(x, y, text, options = {}) {
  const { size = 13, color = ink, tracking = 1.7, style = 'sans', align = 'middle', opacity = 1 } = options;
  const family = style === 'serif' ? 'Liberation Serif,serif' : 'Liberation Sans,sans-serif';
  return `<text x="${x}" y="${y}" fill="${color}" font-family="${family}" font-size="${size}" letter-spacing="${tracking}" text-anchor="${align}" opacity="${opacity}">${text}</text>`;
}

function orbit(x, y, r, color, opacity, dashed = '', width = 1) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}" ${dashed ? `stroke-dasharray="${dashed}"` : ''}/>`;
}

function rimTicks(x, y, r, count, color, opacity) {
  return Array.from({ length: count }, (_, index) => {
    const angle = index * 2 * Math.PI / count;
    const outer = polar(x, y, r, angle);
    const inner = polar(x, y, r - (index % 5 === 0 ? 12 : 4), angle);
    return line(...inner, ...outer, color, index % 5 === 0 ? 1.1 : .6, opacity);
  }).join('');
}

function copperBolt(x, y, radius, color, angle = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <circle r="${radius}" fill="#e9dfc7" stroke="${color}" stroke-width="1.9"/>
    <circle r="${radius - 3}" fill="none" stroke="${color}" opacity=".43"/>
    <path d="M -3 0 h 6" fill="none" stroke="${color}" stroke-width="1.1"/>
  </g>`;
}

function cube(x, y, size, main = rust) {
  return `<g transform="translate(${x} ${y}) scale(${size / 20})" stroke="${ink}" stroke-width="1.15" stroke-linejoin="round">
    <path d="M -20 -4 L 0 -14 20 -4 0 7 Z" fill="#d69473"/>
    <path d="M -20 -4 L 0 7 0 28 -20 16 Z" fill="${main}"/>
    <path d="M 0 7 L 20 -4 20 16 0 28 Z" fill="#7f382a"/>
    <path d="M 4 8 l 12 -7 m -12 12 l 12 -7 m -12 12 l 12 -7 m -12 12 l 12 -7" fill="none" stroke="#eab899" stroke-width=".7" opacity=".55"/>
    </g>`;
}

function link(from, to, width, color, type) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const theta = Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
  const half = width / 2;
  const contour = type === 'forged'
    ? `M 0 ${-half} C ${length * .3} ${-half * 1.26} ${length * .56} ${-half * .6} ${length} ${-half * .68} L ${length} ${half * .68} C ${length * .6} ${half * 1.02} ${length * .27} ${half * .62} 0 ${half} Z`
    : `M 0 ${-half} L ${length * .22} ${-half * .76} ${length * .76} ${-half * .76} ${length} ${-half} V ${half} L ${length * .76} ${half * .76} ${length * .22} ${half * .76} 0 ${half} Z`;
  return `<g transform="translate(${from.join(' ')}) rotate(${theta})">
    <path d="${contour}" fill="${type === 'forged' ? 'url(#route-ivory)' : 'url(#route-silica)'}" stroke="${color}" stroke-width="2.1"/>
    <path d="${contour}" fill="url(#route-hatch)" opacity=".32"/>
    <path d="M 7 ${-half * .34} H ${length - 8} M 9 ${half * .38} H ${length - 10}" fill="none" stroke="${color}" stroke-width=".9" opacity=".5"/>
    <path d="M ${length * .29} -2 H ${length * .72}" fill="none" stroke="${color}" stroke-width=".95" stroke-dasharray="2 3" opacity=".72"/>
  </g>`;
}

function robot(t, start, x, y, side, type) {
  const ivory = type === 'forged';
  const color = ivory ? forest : indigo;
  const approach = phase(t, start, start + 1.15);
  const grasp = phase(t, start + 1.08, start + 1.65);
  const rise = phase(t, start + 1.60, start + 2.70);
  const active = phase(t, start - .65, start - .1) * (1 - phase(t, start + 2.76, start + 3.24));
  const drawAlpha = .78 + .22 * active;
  const wrist = [107 + 24 * approach + (ivory ? 0 : 3), -150 + 94 * approach - 63 * rise];
  const shoulder = [0, ivory ? -50 : -43];
  const upper = ivory ? 112 : 101;
  const forearm = ivory ? 107 : 118;
  const dx = wrist[0] - shoulder[0];
  const dy = wrist[1] - shoulder[1];
  const distance = Math.hypot(dx, dy);
  const elbowAngle = Math.atan2(dy, dx) - Math.acos(clamp((upper ** 2 + distance ** 2 - forearm ** 2) / (2 * upper * distance), -1, 1));
  const elbow = polar(...shoulder, upper, elbowAngle);
  const jaw = 29 - 10 * grasp;
  const carried = rise > 0 ? wrist[1] + 30 : -26;
  const jointOuter = ivory ? 25 : 21;
  const pedestal = ivory
    ? '<path d="M-46 0 L-39 -20 -27 -25 -25 -42 H21 L32 -26 40 -20 45 0 Z" fill="url(#route-ivory)" stroke-width="2.2"/>'
    : '<path d="M-46 0 V-11 L-22 -24 -18 -45 H17 L24 -24 46 -11 V0 Z" fill="url(#route-silica)" stroke-width="2.2"/>';
  return `<g>
    <ellipse cx="${x + side * 54}" cy="${y + 2}" rx="115" ry="15" fill="${color}" opacity=".07"/>
    <g transform="translate(${x} ${y}) scale(${side} 1)" opacity="${drawAlpha}" fill="none" stroke="${color}">
      <path d="M-57 2 H166 M-50 7 H177 M-52 14 H171" stroke-width=".7" opacity=".55"/>
      <path d="M-54 2 L-79 28 H172 L200 2 M-65 16 H187" stroke-width=".7" opacity=".34"/>
      <path d="M-43 3 l -20 25 M-15 3 l -18 25 M18 3 l -16 25 M52 3 l -14 25 M86 3 l -12 25 M120 3 l -10 25 M154 3 l -8 25" stroke-width=".45" opacity=".48"/>
      ${pedestal}
      <path d="M -41 -18 H39 M-45 -6 H44" stroke-width="1.1" opacity=".65"/>
      ${link(shoulder, elbow, ivory ? 45 : 34, color, type)}
      ${link(elbow, wrist, ivory ? 35 : 29, color, type)}
      ${point(...shoulder, jointOuter, '#e3d6ba', `stroke="${color}" stroke-width="2.2"`)}
      ${orbit(...shoulder, jointOuter - 5, color, .72, '', 1.2)}
      ${copperBolt(...shoulder, ivory ? 11 : 8, color, -30)}
      ${point(...elbow, jointOuter - 4, '#eae0c9', `stroke="${color}" stroke-width="2"`)}
      ${orbit(...elbow, jointOuter - 8, color, .72, '2 2')}
      ${copperBolt(...elbow, 7.8, color, elbowAngle * 180 / Math.PI)}
      ${point(...wrist, ivory ? 13 : 11, '#d7cdae', `stroke="${color}" stroke-width="2"`)}
      ${copperBolt(...wrist, 5.5, color, 90)}
      <g transform="translate(${wrist.join(' ')})">
        <path d="M -10 4 L-14 12 -18 12 V21 H18 V12 H14 L10 4" fill="#e3dac4" stroke-width="1.7"/>
        <path d="M -15 19 L${-jaw} 28 V43 h 7 v -11 l ${jaw - 15} -7 M 15 19 L${jaw} 28 V43 h -7 v -11 l ${15 - jaw} -7" fill="#dacdb2" stroke-width="2" stroke-linejoin="round"/>
      </g>
      ${line(wrist[0], wrist[1] + 48, wrist[0], wrist[1] + 66, color, .7, active * .8)}
      ${orbit(wrist[0], wrist[1] + 47, 13 + 6 * (1 - grasp), color, active * .51, '2 2')}
      ${cube(133, carried, 15.7)}
      <path d="M -38 -20 h 13 M25 -20 h10" stroke-width="1.2" />
    </g>
  </g>`;
}

const leftTrace = [[1043, 332], [1040, 418], [865, 439], [846, 555]];
const rightTrace = [[1057, 332], [1060, 418], [1235, 439], [1260, 555]];

function tracePath(points) {
  return `M ${points[0].join(' ')} C ${points.slice(1).map(p => p.join(' ')).join(' ')}`;
}

function tracePacket(time, at, duration, points, color) {
  const t = (time - at) / duration;
  if (t < 0 || t > 1) return '';
  const [p0, p1, p2, p3] = points;
  const inv = 1 - t;
  const onAxis = index => inv ** 3 * p0[index] + 3 * inv ** 2 * t * p1[index] + 3 * inv * t ** 2 * p2[index] + t ** 3 * p3[index];
  const x = onAxis(0);
  const y = onAxis(1);
  const tail = phase(t, 0, .1) * (1 - phase(t, .89, 1));
  return `<g opacity="${tail}">${point(x, y, 4.8, color)}${orbit(x, y, 11, color, .58, '', 1.3)}${orbit(x, y, 18, color, .18)}</g>`;
}

function pressRelay(t) {
  const x = 1050;
  const y = 309;
  const arrive = phase(t, 0, 1.54);
  const leadIn = phase(t, 1.33, 1.86);
  const second = phase(t, 4.36, 5.05);
  const shift = t < 4.34 ? 69 * (1 - arrive) : 12 * Math.sin(second * Math.PI);
  const tokenOpacity = .2 + .8 * phase(t, .25, .85);
  const color = t < 4.60 ? forest : indigo;
  const lever = -22 * leadIn + 44 * second;
  return `<g>
    ${line(x, 195, x, 287, bronze, 1, .52)}
    ${orbit(x, y, 38, bronze, .48, '1 5')}
    ${orbit(x, y, 31, color, .78)}
    ${point(x, y, 22, '#e4d7b8', `stroke="${ink}" stroke-opacity=".48"`)}
    <path d="M-14 0 H14" transform="translate(${x} ${y}) rotate(${lever})" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
    ${point(x, y, 4.2, color)}
    <g transform="translate(${x} ${262 - shift})" opacity="${tokenOpacity}">
      <path d="M -101 -19 H94 L103 -10 V18 H-103 V-13 Z" fill="#f3e8d1" stroke="${bronze}" stroke-width="1.1"/>
      <path d="M -96 13 H96" stroke="${bronze}" opacity=".33" stroke-width=".7"/>
      ${label(0, 4, 'move_tcp  ·  set_gripper', { size: 16, style: 'serif', tracking: .1 })}
    </g>
    ${label(x, 365, 'ArmPort', { size: 16, tracking: .6, style: 'serif' })}
  </g>`;
}

function routingPlate() {
  const { x, y } = geometry;
  return `<defs>
    <radialGradient id="route-wash" cx="51%" cy="48%" r="55%"><stop offset="0" stop-color="#e9ddbf" stop-opacity=".35"/><stop offset=".69" stop-color="#e2ceb3" stop-opacity=".15"/><stop offset="1" stop-color="#cfb594" stop-opacity=".46"/></radialGradient>
    <linearGradient id="route-ivory" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0e9d4"/><stop offset=".44" stop-color="#d9d8bb"/><stop offset=".75" stop-color="#c1c7a6"/><stop offset="1" stop-color="#e1dcc2"/></linearGradient>
    <linearGradient id="route-silica" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe8d3"/><stop offset=".44" stop-color="#cbd0c1"/><stop offset=".74" stop-color="#a3b1ab"/><stop offset="1" stop-color="#d8d3be"/></linearGradient>
    <pattern id="route-hatch" width="3.8" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(34)"><path d="M 0 0 v 4" stroke="#52624f" stroke-opacity=".45" stroke-width=".58"/></pattern>
  </defs>
  ${point(x, y, 320, 'url(#route-wash)')}
  ${orbit(x, y, 323, bronze, .49)}
  ${orbit(x, y, 334, ink, .26, '', .8)}
  ${orbit(x, y, 306, bronze, .35, '1 7')}
  ${rimTicks(x, y, 327, 105, bronze, .48)}
  <path d="M 756 447 H 1344 M 1050 145 V 748 M 782 336 H1318 M 765 559 H1335" stroke="${bronze}" opacity=".24" stroke-width=".8" stroke-dasharray="2 5" fill="none"/>
  ${orbit(x, y, 164, bronze, .24, '4 8')}
  ${label(x, 189, 'ARM ACTION SCHEMA', { color: '#655043', size: 14, tracking: 3.3 })}
  ${label(x, 739, 'ONE CONFIGURED BINDING PER RUN', { color: '#655043', size: 12, tracking: 2.8 })}`;
}

export function routing(t, length = 9) {
  const time = t * 9 / length;
  const forLeft = phase(time, 1.53, 2.0) * (1 - phase(time, 4.54, 5.15));
  const forRight = phase(time, 4.83, 5.36) * (1 - phase(time, 8.01, 8.64));
  return `<g stroke-linecap="round" stroke-linejoin="round">
    ${routingPlate()}
    ${[leftTrace, rightTrace].map((shape, index) => {
      const color = index ? indigo : forest;
      const focus = index ? forRight : forLeft;
      const d = tracePath(shape);
      const offset = index ? 4.86 : 1.57;
      return `<path d="${d}" fill="none" stroke="${bronze}" stroke-opacity=".35" stroke-width="1.1"/>
        <path d="${d}" fill="none" stroke="${color}" stroke-opacity="${focus * .86}" stroke-width="1.9" stroke-dasharray="3 5"/>
        ${[0, .27, .54].map(delay => tracePacket(time, offset + delay, 1.10, shape, color)).join('')}`;
    }).join('')}
    ${pressRelay(time)}
    ${robot(time, 2.19, 837, 610, 1, 'forged')}
    ${robot(time, 5.34, 1263, 610, -1, 'braced')}
    ${line(807, 663, 967, 663, forest, 1, .50 + forLeft * .42)}
    ${line(1133, 663, 1293, 663, indigo, 1, .50 + forRight * .42)}
    ${label(887, 688, 'RoboVerse', { color: forest, size: 22, style: 'serif', tracking: .65 })}
    ${label(887, 709, 'JOINT TARGETS', { color: forest, size: 12, tracking: 1.8 })}
    ${label(1213, 688, 'LIBERO-Agent', { color: indigo, size: 22, style: 'serif', tracking: .55 })}
    ${label(1213, 709, 'METRIC OSC', { color: indigo, size: 12, tracking: 1.8 })}
  </g>`;
}

const inspectionCenter = { x: 1050, y: 433 };
const lensRadius = 238;

function sector(x, y, radius, a0, a1) {
  const p0 = polar(x, y, radius, a0);
  const p1 = polar(x, y, radius, a1);
  return `M ${x} ${y} L ${p0.join(' ')} A ${radius} ${radius} 0 0 1 ${p1.join(' ')} Z`;
}

function dialHousing() {
  const { x, y } = inspectionCenter;
  return `<defs>
    <radialGradient id="route-vrf-glass" cx="46%" cy="38%" r="60%">
      <stop offset="0" stop-color="#f2efdb"/>
      <stop offset=".69" stop-color="#cfceb1"/>
      <stop offset="1" stop-color="#8d9780"/>
    </radialGradient>
    <linearGradient id="route-vrf-brass" x1="0" y1="0" x2=".75" y2="1">
      <stop offset="0" stop-color="#e8d6ae"/>
      <stop offset=".37" stop-color="#ede0c0"/>
      <stop offset=".72" stop-color="#ad9166"/>
      <stop offset="1" stop-color="#f2e2c3"/>
    </linearGradient>
    <pattern id="route-vrf-hatch" width="3.3" height="3.3" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M 0 0 v 4.5" fill="none" stroke="#654e3b" stroke-width=".67" opacity=".5"/></pattern>
    <pattern id="route-vrf-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill="#537354" opacity=".48"/></pattern>
    <clipPath id="route-vrf-clip"><circle cx="${x}" cy="${y}" r="${lensRadius - 4}"/></clipPath>
  </defs>
  <circle cx="${x}" cy="${y + 9}" r="271" fill="#5f4c35" opacity=".12"/>
  ${point(x, y, 270, 'url(#route-vrf-brass)', `stroke="${ink}" stroke-opacity=".64" stroke-width="1.85"`)}
  ${orbit(x, y, 265, bronze, .82, '', 1.6)}
  ${orbit(x, y, 261, bronze, .55, '', 1.0)}
  ${point(x, y, 255, 'url(#route-vrf-hatch)')}
  ${point(x, y, 242, '#ddcfae', `stroke="${ink}" stroke-opacity=".63" stroke-width="1.6"`)}
  ${point(x, y, lensRadius, 'url(#route-vrf-glass)', `stroke="${ink}" stroke-opacity=".84" stroke-width="1.5"`)}
  ${orbit(x, y, lensRadius - 5, paper, .84, '', 1.0)}
  ${rimTicks(x, y, 258, 120, ink, .55)}
  ${[-45, 45, 135, 225].map(a => copperBolt(...polar(x,y,264,rad(a)),5.4,bronze,a)).join('')}
  ${orbit(x, y, 280, bronze, .48, '1 5')}
  ${label(x, 131, 'OPTICAL EVIDENCE', { color: '#655043', size: 14, tracking: 3.4 })}`;
}

function evidenceMarks(time) {
  const { x, y } = inspectionCenter;
  const receipt = phase(time, 1.32, 2.18);
  const fail = phase(time, 4.55, 5.36);
  const sweep = rad(-140 + 340 * phase(time, .32, 7.50));
  const approach = phase(time, .42, 2.06);
  const beam = .46 * phase(time, 0, .68) * (1 - .40 * phase(time, 6.89, 7.9));
  const cubeX = x + 48;
  const actualY = 536 - 21 * approach;
  const targetY = 369;
  const scanColor = time < 4.83 ? forest : rust;
  return `<g clip-path="url(#route-vrf-clip)">
    ${point(x, y, lensRadius, 'url(#route-vrf-dots)')}
    ${[46, 88, 132, 181, 213].map(r => orbit(x, y, r, forest, .19, r === 213 ? '2 4' : '')).join('')}
    ${line(x - 221, y, x + 221, y, forest, .75, .43)}
    ${line(x, y - 219, x, y + 221, forest, .75, .43)}
    <path d="${sector(x, y, lensRadius, sweep - .38, sweep)}" fill="${scanColor}" opacity="${.13 * beam}"/>
    <path d="${sector(x, y, lensRadius, sweep - .15, sweep)}" fill="${scanColor}" opacity="${.28 * beam}"/>
    ${line(x, y, ...polar(x,y,lensRadius,sweep), scanColor, 1.6, beam)}
    <path d="M 851 571 H1257 M 855 572 L 818 621 H1284 L1246 572 M 838 598 H1265" fill="none" stroke="${ink}" stroke-width="1.1" opacity=".62"/>
    <path d="M 888 572 L865 621 M925 572 L909 621 M962 572 L951 621 M1000 572 L992 621 M1040 572 V621 M1078 572 L1085 621 M1115 572 L1127 621 M1152 572 L1169 621 M1189 572 L1212 621 M1226 572 L1254 621" fill="none" stroke="${ink}" stroke-width=".56" opacity=".35"/>
    ${line(cubeX, 571, cubeX, targetY - 22, forest, .8, .70)}
    ${line(930, targetY + 19, 1224, targetY + 19, rust, 1.25, .15 + fail * .68)}
    ${line(1188, targetY + 19, 1188, 571, ink, 1.1, .15 + fail * .56)}
    ${[0,1,2,3,4,5,6,7].map(i => line(1187, 571 - i * 26, i % 2 === 0 ? 1204 : 1196, 571 - i * 26, ink, .8, .25 + fail * .46)).join('')}
    <g transform="translate(${cubeX} ${targetY + 1})" opacity="${.12 + fail * .54}">
      <path d="M -24 -4 L0 -17 24 -4 24 18 0 33 -24 18 Z M -24 -4 L0 9 24 -4 M0 9 V33" fill="none" stroke="${rust}" stroke-width="1.5" stroke-dasharray="4 5"/>
    </g>
    ${cube(cubeX, actualY, 24)}
    ${orbit(cubeX, actualY + 10, 47, rust, fail * .57, '2 4')}
    ${line(cubeX + 42, actualY + 8, 1188, actualY + 8, rust, 1.3, fail * .82)}
    ${point(1188, actualY + 8, 4.2, rust, `opacity="${fail}"`)}
    ${label(1128, 375, 'required height', { color: rust, opacity: fail, size: 18, tracking: .1, style: 'serif' })}
    <g opacity="${receipt}" transform="translate(936 ${487 - receipt * 12})">
      <path d="M-16 0 l 12 12 21 -29" fill="none" stroke="${forest}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${orbit(0, 0, 31, forest, .73, '', 1.6)}
      ${orbit(0, 0, 35, forest, .38, '1 3')}
      ${label(0, 57, 'TCP within tolerance', { color: forest, size: 18, tracking: .15, style: 'serif' })}
    </g>
    <path d="M 878 335 C 933 245 1058 211 1122 235" fill="none" stroke="#faf4df" stroke-width="11" stroke-opacity=".26"/>
  </g>`;
}

function imprint(x, y, text, color, ok, alpha) {
  const rise = 6 * (1 - alpha);
  return `<g transform="translate(${x} ${y + rise})" opacity="${alpha}">
    ${line(-107, -16, 107, -16, color, 1.05, .69)}
    ${line(-102, 18, 102, 18, color, 1.05, .69)}
    ${orbit(-88, 1, 8.9, color, .8, '', 1.2)}
    <path d="${ok ? 'M -92 1 l 3 3 6 -7' : 'M -91 -2 l 6 6 m 0 -6 l -6 6'}" fill="none" stroke="${color}" stroke-width="1.45"/>
    ${label(-71, 6, text, { color, size: 13.6, tracking: 1.3, align: 'start' })}
  </g>`;
}

export function verification(t, length = 8) {
  const time = t * 8 / length;
  const receipt = phase(time, 1.45, 2.18);
  const fail = phase(time, 4.55, 5.36);
  const { x, y } = inspectionCenter;
  return `<g stroke-linecap="round">
    ${dialHousing()}
    ${evidenceMarks(time)}
    ${orbit(x, y, lensRadius - 4, ink, .43, '', 2.0)}
    ${orbit(x, y, lensRadius - 7, paper, .58, '', 1.0)}
    ${point(1050, 718, 3.1, bronze)}
    ${line(1042, 718, 1028, 718, bronze, 1, .7)}
    ${line(1058, 718, 1072, 718, bronze, 1, .7)}
    ${imprint(934, 748, 'ACTION PASSED', forest, true, receipt)}
    ${imprint(1166, 748, 'GOAL NOT MET', rust, false, fail)}
  </g>`;
}
