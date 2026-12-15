import { sha256 } from '@noble/hashes/sha2.js';

type Point = { x: number; y: number };

// The hash keeps the scene reproducible without using raw recovery bits as coordinates.
export function farmLayout(entropy: string) {
  const count = (entropy.length / 32) * 3;

  const width = 1000;

  const height = 480 + (count - 12) * 24;

  const seed = sha256(new TextEncoder().encode('farm-v1/' + entropy));

  const points: Point[] = [];

  let spacing = 160;

  for (let position = 0; position < count; position++) {
    let best = { x: 0, y: 0 };

    let bestDistance = -1;

    // Keep the candidate with the most room around it, including the field edges.
    for (let batch = 0; batch < 8; batch++) {
      const bytes = sha256(Uint8Array.of(...seed, position, batch));

      const samples = new DataView(
        bytes.buffer,
        bytes.byteOffset,
        bytes.byteLength,
      );

      for (let offset = 0; offset < bytes.length; offset += 4) {
        const x = 64 + (samples.getUint16(offset) / 65535) * (width - 128);

        const y = 64 + (samples.getUint16(offset + 2) / 65535) * (height - 128);

        const distance = Math.min(
          220,
          ...points.map((p) => Math.hypot(p.x - x, p.y - y)),
        );

        if (distance > bestDistance) {
          best = { x, y };

          bestDistance = distance;
        }
      }
    }

    spacing = Math.min(spacing, bestDistance);

    points.push(best);
  }

  return { width, height, points, size: Math.min(106, spacing * 0.65) };
}
