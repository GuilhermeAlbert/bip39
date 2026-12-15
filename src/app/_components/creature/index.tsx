import type { ReactNode } from 'react';

const ears = [
  ['  x', '  xx', '  xxx', '  xoxx', '  xooox'],
  ['', '   xxxx', '  xoooox', '  xooox', '   xox'],
  ['    xx', '    xx', '    xx', '    xxx', '    xxx'],
  [' x    x', ' xx   x', '  x  xx', '  xxxx', '    xx'],
];

const markings = ['    xxxoo', '   xxooxx', '   ooooxx', '   xxxxxo'];

// The 11 index bits select ears, markings, eye shape, fur, cheeks and feet.
export function Creature({ index: i }: { index: number }): ReactNode {
  const hue = ((i >> 5) & 15) * 22.5;

  const colors: Record<string, string> = {
    x: 'hsl(' + hue + ' 78% 67%)',
    o: 'hsl(' + hue + ' 90% 84%)',
    s: 'hsl(' + hue + ' 48% 42%)',
    w: '#fffaf2',
    b: '#151527',
    p: '#fa8482',
  };

  const ear = ears[i & 3],
    marking = markings[(i >> 2) & 3];

  if (!ear || !marking) return null;

  const half = [
    ...ear,
    marking,
    '  xxxxxoo',
    '  xxoooxx',
    ' xxoowwoo',
    i & 16 ? ' xxobbbow' : ' xxowbbow',
    ' xxobbbob',
    i & 512 ? ' xxppoooo' : ' xxsooooo',
    '  xxooobo',
    '   sxoooo',
    '  xxsxooo',
    '  xsxxooo',
    '   ssxxxx',
    i & 1024 ? '   xxs ss' : '    sss  ',
  ];

  return (
    <svg aria-hidden="true" viewBox="0 0 32 24" shapeRendering="crispEdges">
      {half.map((row, y) =>
        [...row.padEnd(9)].map((pixel, x) =>
          pixel === ' ' ? null : (
            <path
              key={x}
              fill={colors[pixel]}
              d={
                'M' +
                (7 + x) +
                ' ' +
                (3 + y) +
                'h1v1h-1z M' +
                (24 - x) +
                ' ' +
                (3 + y) +
                'h1v1h-1z'
              }
            />
          ),
        ),
      )}
    </svg>
  );
}
