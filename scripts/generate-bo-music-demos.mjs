import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sampleRate = 22050;
const seconds = 24;
const length = sampleRate * seconds;
const tracks = [
  { id: 'midnight-echo', root: 45, chords: [[0, 3, 7, 10], [0, 5, 8, 12], [-2, 2, 5, 9], [-5, -1, 2, 7]], melody: [0, 3, 7, 10, 7, 3, 5, 8], type: 'warm' },
  { id: 'ocean-drive', root: 52, chords: [[0, 4, 7, 11], [-5, -1, 2, 7], [-3, 0, 4, 7], [-8, -5, -1, 2]], melody: [0, 4, 7, 11, 7, 4, 2, 7], type: 'air' },
  { id: 'purple-sky', root: 48, chords: [[0, 3, 7, 10], [-3, 0, 4, 7], [-5, -1, 2, 7], [-8, -5, -1, 3]], melody: [0, 3, 7, 10, 8, 7, 3, 5], type: 'soft' },
];

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const envelope = (time, duration, attack = 0.1, release = 0.4) => Math.min(1, time / attack, (duration - time) / release, 1);

await mkdir(path.join(root, 'public/demo/bo-music/audio'), { recursive: true });
await mkdir(path.join(root, 'src/data'), { recursive: true });
const waveformData = {};

for (const track of tracks) {
  const pcm = new Int16Array(length);
  for (let i = 0; i < length; i += 1) {
    const t = i / sampleRate;
    const barLength = 3;
    const bar = Math.floor(t / barLength) % track.chords.length;
    const local = t % barLength;
    let value = 0;
    for (const [index, interval] of track.chords[bar].entries()) {
      const base = hz(track.root + interval);
      const slow = Math.sin(2 * Math.PI * 0.06 * t + index) * 0.02;
      value += Math.sin(2 * Math.PI * (base + slow) * t) * (index === 0 ? 0.048 : 0.022) / (index * 0.55 + 1);
      value += Math.sin(2 * Math.PI * base * 2.002 * t) * 0.006;
    }
    const step = 0.75;
    const stepIndex = Math.floor(t / step) % track.melody.length;
    const noteTime = t % step;
    const note = hz(track.root + 12 + track.melody[stepIndex]);
    const pluck = Math.exp(-noteTime * (track.type === 'air' ? 3.2 : 4.6)) * (0.14 * Math.sin(2 * Math.PI * note * noteTime) + 0.025 * Math.sin(2 * Math.PI * note * 2 * noteTime));
    const pulse = Math.exp(-local * 1.9) * Math.sin(2 * Math.PI * hz(track.root - 12) * local) * 0.05;
    value += pluck + pulse;
    value *= envelope(t, seconds, 1.3, 1.6) * (0.88 + 0.12 * Math.sin(2 * Math.PI * 0.12 * t));
    pcm[i] = Math.max(-32767, Math.min(32767, Math.round(value * 32767)));
  }

  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + pcm.byteLength, 4); header.write('WAVE', 8);
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22); header.writeUInt32LE(sampleRate, 24); header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34); header.write('data', 36); header.writeUInt32LE(pcm.byteLength, 40);
  const bytes = Buffer.concat([header, Buffer.from(pcm.buffer)]);
  await writeFile(path.join(root, `public/demo/bo-music/audio/${track.id}.wav`), bytes);

  const bars = 96;
  waveformData[track.id] = Array.from({ length: bars }, (_, barIndex) => {
    const start = Math.floor(barIndex * length / bars);
    const end = Math.floor((barIndex + 1) * length / bars);
    let square = 0;
    for (let index = start; index < end; index += 4) square += (pcm[index] / 32768) ** 2;
    const rms = Math.sqrt(square / Math.max(1, Math.ceil((end - start) / 4)));
    return Math.round(8 + Math.min(1, rms * 10) * 40);
  });
}

await writeFile(path.join(root, 'src/data/boMusicWaveforms.json'), `${JSON.stringify(waveformData, null, 2)}\n`);
