import { readPixels, request } from '@/lib/wasm';

type Planet = {
  hue: number;
  radius: number;
  rotation: number;
  rings: { back: number[]; front: number[] } | null;
};

export function planet(ctx: CanvasRenderingContext2D, index: number) {
  const { hue, radius, rotation, rings } = request<Planet>('planet', index);

  const pixels = readPixels();

  const side = 2 * radius + 1;

  // putImageData ignores transforms, so rotate the completed surface via drawImage.
  const surface = document.createElement('canvas');

  surface.width = surface.height = side;

  const layer = surface.getContext('2d');

  if (!layer) return;

  layer.putImageData(new ImageData(pixels, side, side), 0, 0);

  ctx.save();
  ctx.translate(160, 120);
  ctx.rotate(rotation);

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

  function drawRings(opacities: number[], start: number) {
    ctx.lineWidth = 1.3;

    opacities.forEach((opacity, offset) => {
      const r = 88 + offset;

      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.24, 0, start, start + Math.PI);
      ctx.strokeStyle = 'hsla(' + hue + ',75%,82%,' + opacity + ')';
      ctx.stroke();
    });
  }

  if (rings) drawRings(rings.back, Math.PI);

  ctx.drawImage(surface, -radius, -radius);

  if (rings) drawRings(rings.front, 0);

  ctx.restore();
}
