import { writeFileSync } from 'node:fs';

const [output, secondsText] = process.argv.slice(2);
const duration = Number(secondsText);
if (!output || !Number.isFinite(duration) || duration <= 0 || duration > 300) {
  throw new Error('Usage: node score.mjs OUTPUT.wav SECONDS');
}

const rate = 44100;
const samples = Math.round(rate * duration);
const left = new Float32Array(samples);
const right = new Float32Array(samples);
const tau = Math.PI * 2;

function voice(at, length, hz, level, pan, soft) {
  const begin = Math.round(at * rate);
  const end = Math.min(samples, begin + Math.round(length * rate));
  const leftGain = Math.sqrt((1 - pan) / 2) * level;
  const rightGain = Math.sqrt((1 + pan) / 2) * level;
  for (let i = begin; i < end; i++) {
    const t = (i - begin) / rate;
    const phase = tau * hz * t;
    const envelope = soft
      ? Math.sin(Math.PI * t / length) ** 1.9
      : (1 - Math.exp(-t / .031)) * Math.exp(-t / .78) * Math.min(1, (length - t) * 7);
    const tone = envelope * (Math.sin(phase) + .24 * Math.sin(2.003 * phase + .52) + .10 * Math.sin(3.007 * phase));
    left[i] += tone * leftGain;
    right[i] += tone * rightGain;
  }
}

for (const [at, seconds, tone, third, fifth] of [
  [0, 10, 146.83, 174.61, 220.00],
  [6, 13, 130.81, 164.81, 196.00],
  [15, 13, 110.00, 146.83, 174.61],
  [24, 12, 130.81, 155.56, 196.00],
  [32, 11, 146.83, 174.61, 220.00],
  [39, 5, 174.61, 220.00, 261.63],
]) {
  voice(at, seconds, tone, .024, -.24, true);
  voice(at + .22, seconds - .22, third, .013, .31, true);
  voice(at + .36, seconds - .36, fifth, .012, .06, true);
}

for (const [at, hz, pan] of [
  [.45, 440, .04], [2.65, 587.33, -.28], [5.83, 349.23, .14], [8.16, 523.25, .36],
  [11.10, 392.00, -.26], [14.91, 440.00, .14], [18.75, 523.25, -.30], [21.50, 587.33, .21],
  [23.93, 392.00, -.10], [28.41, 466.16, .32], [31.80, 349.23, -.16], [35.57, 440.00, .25],
  [38.73, 587.33, -.23], [41.08, 523.25, .04], [41.58, 659.26, .24],
]) {
  voice(at, 2.25, hz, .055, pan, false);
  voice(at + .22, 2.03, hz, .009, -pan, false);
}

const wave = Buffer.alloc(44 + samples * 4);
wave.write('RIFF', 0);
wave.writeUInt32LE(wave.length - 8, 4);
wave.write('WAVEfmt ', 8);
wave.writeUInt32LE(16, 16);
wave.writeUInt16LE(1, 20);
wave.writeUInt16LE(2, 22);
wave.writeUInt32LE(rate, 24);
wave.writeUInt32LE(rate * 4, 28);
wave.writeUInt16LE(4, 32);
wave.writeUInt16LE(16, 34);
wave.write('data', 36);
wave.writeUInt32LE(samples * 4, 40);
for (let i = 0; i < samples; i++) {
  const fade = Math.min(1, i / (rate * .2), (samples - i) / (rate * 1.35));
  wave.writeInt16LE(Math.round(left[i] * fade * 32767), 44 + i * 4);
  wave.writeInt16LE(Math.round(right[i] * fade * 32767), 46 + i * 4);
}
writeFileSync(output, wave);
