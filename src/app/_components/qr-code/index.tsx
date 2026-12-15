import type { ReactNode } from 'react';
import { request } from '@/lib/wasm';

export function QRCodeSVG({
  value,
  size,
  title,
}: {
  value: string;
  size: number;
  title: string;
}): ReactNode {
  const matrix = request<{ size: number; path: string }>('qr', value);

  const side = matrix.size + 8;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`-4 -4 ${side} ${side}`}
      role="img"
      aria-label={title}
      shapeRendering="crispEdges"
    >
      <title>{title}</title>
      <rect x={-4} y={-4} width={side} height={side} fill="white" />
      <path d={matrix.path} fill="black" />
    </svg>
  );
}
