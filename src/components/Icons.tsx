import type { SVGProps } from 'react';

export function StribeMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <rect width="32" height="32" rx="7" fill="var(--brand-mark)" />
      <path d="M8 9.5h16l-3 4H8v-4Z" fill="#ffffff" />
      <path d="M8 15h12.5l-2.5 3.5H8V15Z" fill="#ffffff" fillOpacity="0.88" />
      <path d="M8 20.5h9l-2 3H8v-3Z" fill="#ffffff" fillOpacity="0.72" />
      <rect x="21" y="19.5" width="3.5" height="4" rx="0.75" fill="#ffffff" />
    </svg>
  );
}

export function AndroidGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M7.6 5.2 6.2 3M16.4 5.2 17.8 3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M5 13.5a7 7 0 0 1 14 0v1.25a1.25 1.25 0 0 1-1.25 1.25H6.25A1.25 1.25 0 0 1 5 14.75V13.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="9.25" cy="11.25" r="1" fill="currentColor" />
      <circle cx="14.75" cy="11.25" r="1" fill="currentColor" />
      <path
        d="M7.5 19.5h9"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AppleGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M15.1 4.2c-.8.95-2.05 1.65-3.25 1.55-.15-1.2.45-2.45 1.2-3.25.8-.9 2.1-1.55 3.2-1.6.15 1.25-.35 2.45-1.15 3.3Z"
        fill="currentColor"
      />
      <path
        d="M18.45 12.65c-.03-2.1 1.72-3.12 1.8-3.17-.99-1.44-2.52-1.63-3.06-1.65-1.29-.13-2.53.77-3.19.77-.66 0-1.67-.75-2.76-.73-1.41.02-2.72.83-3.44 2.1-1.48 2.56-.38 6.34 1.05 8.42.7 1.01 1.54 2.15 2.64 2.11 1.06-.04 1.46-.68 2.75-.68 1.28 0 1.64.68 2.76.66 1.14-.02 1.86-1.03 2.55-2.05.81-1.18 1.14-2.32 1.16-2.38-.03-.01-2.23-.86-2.26-3.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function HarmonyGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <circle cx="12" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.85" />
      <path
        d="M7.75 19.75h8.5"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <circle cx="12" cy="11" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function GitHubGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.55 2 12.164c0 4.49 2.865 8.299 6.839 9.644.5.093.682-.22.682-.49 0-.24-.009-.877-.014-1.722-2.782.615-3.369-1.363-3.369-1.363-.455-1.174-1.11-1.486-1.11-1.486-.908-.632.069-.619.069-.619 1.003.072 1.531 1.048 1.531 1.048.892 1.553 2.341 1.104 2.91.844.091-.657.349-1.105.635-1.359-2.22-.257-4.555-1.129-4.555-5.025 0-1.11.39-2.018 1.03-2.729-.103-.257-.447-1.292.098-2.693 0 0 .84-.273 2.75 1.043a9.42 9.42 0 0 1 2.504-.342c.85.004 1.705.117 2.504.342 1.909-1.316 2.748-1.043 2.748-1.043.546 1.401.202 2.436.1 2.693.64.711 1.028 1.619 1.028 2.729 0 3.906-2.339 4.765-4.566 5.017.359.314.679.935.679 1.884 0 1.36-.012 2.456-.012 2.79 0 .272.18.588.688.488C19.138 20.459 22 16.652 22 12.164 22 6.55 17.523 2 12 2Z"
      />
    </svg>
  );
}

/** Deterministic crisp vector QR specimen representing https://apps.example.com/s/acme */
const QR_MATRIX: readonly string[] = [
  '111111101011001111111',
  '100000100110101000001',
  '101110101100001011101',
  '101110100011101011101',
  '101110101001001011101',
  '100000101110101000001',
  '111111101010101111111',
  '000000001101000000000',
  '101101110010110110101',
  '010010011101001001010',
  '110101100110111010110',
  '001010011001000111001',
  '101110101101101001101',
  '000000001010101100110',
  '111111100101101011001',
  '100000101110001101010',
  '101110100011100110111',
  '101110101100101001001',
  '101110100110101110110',
  '100000101001000011001',
  '111111101101110100111',
];

export function SpecimenQrSvg({ className, label }: { className?: string; label: string }) {
  return (
    <svg
      viewBox="0 0 23 23"
      className={className}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width="23" height="23" fill="#ffffff" rx="1.5" />
      {QR_MATRIX.map((row, y) =>
        row.split('').map((cell, x) =>
          cell === '1' ? (
            <rect key={`${x}-${y}`} x={x + 1} y={y + 1} width="1" height="1" fill="#0f172a" />
          ) : null,
        ),
      )}
    </svg>
  );
}
