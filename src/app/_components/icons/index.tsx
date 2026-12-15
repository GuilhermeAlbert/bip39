import type { ReactNode, SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
  title?: string;
};

function icon(drawing: ReactNode) {
  return function Icon({ size = 24, title, ...props }: IconProps): ReactNode {
    const labeled = title || props['aria-label'] || props['aria-labelledby'];

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={labeled ? undefined : true}
        {...props}
      >
        {title && <title>{title}</title>}
        {drawing}
      </svg>
    );
  };
}

export const Binary = icon(
  <>
    <rect x="4" y="6" width="10" height="20" rx="5" />
    <path d="m19 10 5-4v20m-4 0h8" />
  </>,
);

export const Check = icon(<path d="m4 16 8 8L28 7" />);

export const ChevronDown = icon(<path d="m7 12 9 9 9-9" />);

export const Copy = icon(
  <>
    <rect x="10" y="10" width="17" height="19" rx="3.5" />
    <path d="M5 21q-1-1-1-3V7q0-4 4-4h9q3 0 4 2" />
  </>,
);

export const Eye = icon(
  <>
    <path d="M2 16Q16-5 30 16 16 37 2 16Z" />
    <circle cx="16" cy="16" r="4.5" />
  </>,
);

export const EyeOff = icon(
  <path d="m5 4 22 24M10 9q-4 2-8 7 8 12 19 9m-6-19q8-1 15 10l-4 5M12 13a5 5 0 0 0 7 7" />,
);

export const House = icon(<path d="M3 14 16 3l13 11m-23-2v16h7v-9h6v9h7V12" />);

export const Info = icon(
  <>
    <circle cx="16" cy="16" r="13" />
    <circle cx="16" cy="9.5" r="1.7" stroke="none" fill="currentColor" />
    <path d="M13.5 15H16v8m-2.5 0h5" />
  </>,
);

export const KeyRound = icon(
  <>
    <circle cx="10.5" cy="20.5" r="7.5" />
    <path d="M16 15 28 3m-3 3 4 4m-9 1 3 3" />
  </>,
);

export const Orbit = icon(
  <>
    <circle cx="16" cy="16" r="9.5" />
    <path d="M6.5 17Q-5 31 17 20T24 10" />
  </>,
);

export const PawPrint = icon(
  <>
    <path d="M16 14c-4 0-10 7-10 11 0 6 7 2 10 2s10 4 10-2c0-4-6-11-10-11Z" />
    <g stroke="none" fill="currentColor">
      <ellipse
        cx="4.5"
        cy="13"
        rx="2.8"
        ry="3.8"
        transform="rotate(-25 4.5 13)"
      />
      <ellipse cx="12" cy="7" rx="3" ry="4.5" />
      <ellipse cx="20" cy="7" rx="3" ry="4.5" />
      <ellipse
        cx="27.5"
        cy="13"
        rx="2.8"
        ry="3.8"
        transform="rotate(25 27.5 13)"
      />
    </g>
  </>,
);

export const Plus = icon(<path d="M5 16h22M16 5v22" />);

export const QrCode = icon(
  <>
    <rect x="3.5" y="3.5" width="9" height="9" rx="1.5" />
    <rect x="19.5" y="3.5" width="9" height="9" rx="1.5" />
    <rect x="3.5" y="19.5" width="9" height="9" rx="1.5" />
    <path d="M19 19h4v5h5v4m0-9h.5M19 27v1" />
  </>,
);

export const RefreshCw = icon(
  <path d="M4 15A12 12 0 0 1 27 11m0-7v8h-8m9 5A12 12 0 0 1 5 21m0 7v-8h8" />,
);

export const Sparkles = icon(
  <path d="M13 6Q14 16 24 18 14 20 13 30 11 20 2 18 11 16 13 6ZM25 2v8m-4-4h8m-3 17v6m-3-3h6" />,
);

export const Star = icon(
  <path d="M16 2.5 20.4 11l9.4 1.6-6.7 6.9 1.4 9.4-8.5-4.3-8.5 4.3 1.4-9.4-6.7-6.9 9.4-1.6Z" />,
);

export const X = icon(<path d="m7.5 7.5 17 17m0-17-17 17" />);
