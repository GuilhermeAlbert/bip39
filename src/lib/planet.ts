export function randomStream(seed: number) {
  let state = seed + 1;

  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;

    return state / 4294967296;
  };
}

const hues = [19, 202, 274, 165, 350, 40, 219, 184, 9, 245, 93, 314];

export function planet(ctx: CanvasRenderingContext2D, index: number) {
  const random = randomStream(index * 7919);

  const hue = hues[index % hues.length];

  if (hue === undefined) throw Error('Invalid planet index');

  const ringed = random() < 0.32;

  const radius = ringed ? 68 : 84;

  const phase = random() * 20;

  const gas = random() < 0.55;

  ctx.save();
  ctx.translate(160, 120);
  ctx.rotate(random() * 1.3 - 0.65);

  const glow = ctx.createRadialGradient(
    0,
    0,
    radius * 0.9,
    0,
    0,
    radius * 1.45,
  );

  glow.addColorStop(0, 'hsla(' + hue + ',90%,65%,.23)');
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(-150, -150, 300, 300);

  function rings(front: boolean) {
    for (let r = 88; r < 145; r += 1) {
      ctx.beginPath();
      ctx.ellipse(
        0,
        0,
        r,
        r * 0.24,
        0,
        front ? 0 : Math.PI,
        front ? Math.PI : 2 * Math.PI,
      );
      ctx.lineWidth = 1.3;
      ctx.strokeStyle =
        'hsla(' +
        hue +
        ',75%,82%,' +
        (r > 126 && r < 131 ? 0.03 : random() * 0.6) +
        ')';
      ctx.stroke();
    }
  }

  if (ringed) rings(false);

  // Render in spherical coordinates so bands curve toward the limb.
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      const u = x / radius,
        v = y / radius;

      const z = Math.sqrt(1 - u * u - v * v);

      if (Number.isNaN(z)) continue;

      const a = Math.atan2(u, z) + phase;

      const b = v + 0.14 * z;

      const wave =
        Math.sin(5 * a + Math.sin(b * 9)) +
        Math.cos(b * 14 + 3 * a) +
        0.5 * Math.sin(16 * a + 24 * b);

      const lat = b * 45 + wave * (gas ? 0.85 : 5);

      const detail =
        Math.sin(lat) + 0.55 * Math.sin(2.8 * lat) + 0.3 * Math.cos(5 * lat);

      const terrain = gas ? detail : wave + detail * 0.48;

      const light = Math.max(0, 0.61 * z - 0.51 * u - 0.6 * v);

      const value =
        (52 + terrain * 13 + random() * 9) * (light + 0.13) + 18 * (1 - z) ** 4;

      ctx.fillStyle =
        'hsl(' +
        (hue + terrain * 9) +
        ' ' +
        (68 - 12 * terrain) +
        '% ' +
        value +
        '%)';
      ctx.fillRect(x, y, 1, 1);
    }
  }

  if (ringed) rings(true);

  ctx.restore();
}
