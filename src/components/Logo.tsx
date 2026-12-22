import Link from 'next/link';

/** Angelfish mark, after the shop's Instagram logo. Placeholder until the original file arrives. */
export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <defs>
        <clipPath id="aq-fish">
          <path d="M57 31c-5-7-11-11-18-12-3-7-6-12-10-18 0 7-1 13-4 18-5 3-10 7-14 11l-8-6 3 9-3 9 8-6c4 4 9 8 14 11 3 5 4 11 4 18 4-6 7-11 10-18 7-1 13-5 18-12z" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="31" fill="#fff" stroke="#d7dfe8" />
      <g transform="translate(3 1)">
        <g clipPath="url(#aq-fish)">
          <rect width="64" height="64" fill="#1f4aa8" />
          <path
            d="M16 0c3 20 3 44 0 64h5c3-20 3-44 0-64zM27 0c3 20 3 44 0 64h4.5c3-20 3-44 0-64zM38 0c2.5 20 2.5 44 0 64h4c2.5-20 2.5-44 0-64zM47 8c2 15 2 33 0 48h3c2-15 2-33 0-48z"
            fill="#fff"
          />
        </g>
        <circle cx="50" cy="28.5" r="2.1" fill="#fff" />
        <circle cx="50.3" cy="28.5" r="1.1" fill="#0d1d26" />
      </g>
    </svg>
  );
}

export function Logo({ href = '/', inverted = false }: { href?: string; inverted?: boolean }) {
  return (
    <Link
      className={`logo${inverted ? ' inv' : ''}`}
      href={href}
      aria-label="Aquanick – prima pagină"
    >
      <LogoMark />
      <span>
        <b>Aquanick</b>
        <small>Acvaristică · Constanța</small>
      </span>
    </Link>
  );
}
