import type { ReactNode } from 'react';
import { type Phrase } from '@/engine/bip39/phrase';
import { randomStream } from '@/lib/planet';

// Coordinates depend only on the word index. Repeated words revisit the same star.
const stars = Array.from({ length: 2048 }, (_, index) => {
  const random = randomStream(index * 5171);

  return { cx: 12 + random() * 876, cy: 12 + random() * 266 };
});

const sky = (
  <g fill="#a4baff" opacity=".45">
    {stars.map((star, index) => (
      <circle key={index} {...star} r={index % 5 === 0 ? 1 : 0.55} />
    ))}
  </g>
);

export function Constellation({ words }: Phrase): ReactNode {
  const points = words.map(({ index, word }) => {
    const star = stars[index];

    if (!star) throw Error('Unknown star');

    return { ...star, word };
  });

  return (
    <svg
      className="sky"
      viewBox="0 0 900 290"
      role="img"
      aria-label="Stars connected in phrase order"
    >
      {sky}
      <polyline
        points={points.map((p) => p.cx + ',' + p.cy).join(' ')}
        stroke="#aea4fa"
        strokeWidth="1.5"
        fill="none"
      />
      {points.map((point, i) => (
        <circle
          key={i}
          {...{ cx: point.cx, cy: point.cy }}
          r={i === 0 ? 6 : 4}
          fill={i === 0 ? '#ffd587' : 'white'}
        >
          <title>{point.word}</title>
        </circle>
      ))}
    </svg>
  );
}
