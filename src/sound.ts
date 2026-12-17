import { Howl } from 'howler';

export function playNotification(volume = 0.7) {
  const sampleRate = 22_050;
  const sampleCount = Math.floor(sampleRate * 0.24);
  const bytes = new Uint8Array(44 + sampleCount);
  const header = new DataView(bytes.buffer);
  const writeText = (offset: number, value: string) => {
    for (let index = 0; index < value.length; index += 1) bytes[offset + index] = value.charCodeAt(index);
  };
  writeText(0, 'RIFF');
  header.setUint32(4, 36 + sampleCount, true);
  writeText(8, 'WAVE');
  writeText(12, 'fmt ');
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, sampleRate, true);
  header.setUint32(28, sampleRate, true);
  header.setUint16(32, 1, true);
  header.setUint16(34, 8, true);
  writeText(36, 'data');
  header.setUint32(40, sampleCount, true);
  for (let index = 0; index < sampleCount; index += 1) {
    const time = index / sampleRate;
    const frequency = time < 0.1 ? 660 : 880;
    const envelope = Math.min(1, time * 35) * Math.max(0, 1 - time / 0.24);
    bytes[44 + index] = 128 + Math.round(Math.sin(time * frequency * Math.PI * 2) * 28 * envelope);
  }
  const encoded = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  const audio = new Howl({
    src: [`data:audio/wav;base64,${btoa(encoded)}`],
    format: ['wav'],
    volume: Math.max(0, Math.min(1, volume)),
  });
  audio.once('end', () => audio.unload());
  audio.play();
}
