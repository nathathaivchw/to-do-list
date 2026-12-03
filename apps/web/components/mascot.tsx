import { useId } from 'react';
import { cn } from '@/lib/utils';

export type MascotKind = 'hedgehog' | 'fox' | 'squirrel';

const LABEL: Record<MascotKind, string> = {
  hedgehog: 'เม่นถือใบงาน',
  fox: 'หมาจิ้งจอกถือธง',
  squirrel: 'กระรอกกอดนาฬิกา',
};

const INK = '#2f2a22';
const CREAM = '#fffaf0';

function Eyes({ cx, cy, gap, r = 5 }: { cx: number; cy: number; gap: number; r?: number }) {
  return (
    <>
      {[cx - gap / 2, cx + gap / 2].map((x) => (
        <g key={x}>
          <circle cx={x} cy={cy} r={r} fill={INK} />
          <circle cx={x + 1.5} cy={cy - 1.5} r={r * 0.32} fill="#fff" />
        </g>
      ))}
    </>
  );
}

function Hedgehog() {
  return (
    <>
      <path
        d="M38 150c-8-30 2-62 28-80l-4-14 14 8 6-16 10 12 10-16 8 15 13-12 3 17 15-6-4 16 14 2-10 12c10 16 12 38 4 62z"
        fill="#7a5638"
      />
      <ellipse cx="132" cy="128" rx="38" ry="34" fill="#ecd9bd" />
      <ellipse cx="92" cy="152" rx="52" ry="28" fill="#ecd9bd" />
      <Eyes cx={136} cy={118} gap={24} />
      <ellipse cx="137" cy="132" rx="7" ry="5.5" fill={INK} />
      <ellipse cx="116" cy="132" rx="7" ry="4" fill="#e7a993" opacity=".8" />
      <ellipse cx="158" cy="132" rx="6" ry="4" fill="#e7a993" opacity=".8" />
      <path d="M84 140c14 8 46 8 66 0l-2 12c-20 8-46 8-62 0z" fill="#5b7f4f" />
      <g transform="rotate(-10 75 142)">
        <rect x="58" y="120" width="34" height="44" rx="4" fill={CREAM} />
        <path
          d="M64 132l3 3 6-6M64 144l3 3 6-6M64 156h14"
          stroke="#5b7f4f"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </g>
      <ellipse cx="92" cy="150" rx="9" ry="7" fill="#d8c2a2" />
    </>
  );
}

function Fox() {
  return (
    <>
      <path d="M130 150c30-6 52-30 46-56-12 18-28 24-44 26z" fill="#c8743a" />
      <path d="M168 104c6 10 4 22-4 30" stroke={CREAM} strokeWidth="10" fill="none" strokeLinecap="round" />
      <ellipse cx="100" cy="150" rx="42" ry="34" fill="#c8743a" />
      <ellipse cx="100" cy="158" rx="22" ry="22" fill={CREAM} />
      <path d="M62 60l14 38h-26zM138 60l-14 38h26z" fill="#c8743a" />
      <path d="M64 70l8 22h-14zM136 70l-8 22h14z" fill="#3d2a1e" />
      <ellipse cx="100" cy="104" rx="46" ry="38" fill="#c8743a" />
      <path d="M56 108c10 20 30 28 44 28s34-8 44-28c-14 6-30 8-44 2-14 6-30 4-44-2z" fill={CREAM} />
      <Eyes cx={100} cy={100} gap={32} />
      <ellipse cx="100" cy="118" rx="6" ry="4.5" fill={INK} />
      <path d="M52 150V60" stroke="#7a5638" strokeWidth="5" strokeLinecap="round" />
      <path d="M54 62l34 10-34 12z" fill="#e6b34a" />
      <ellipse cx="58" cy="150" rx="10" ry="8" fill="#3d2a1e" />
    </>
  );
}

function Squirrel() {
  return (
    <>
      <path d="M118 170c50 4 66-40 50-72-14-28-50-30-56-4 20-6 38 6 34 26-4 22-28 26-40 20z" fill="#a8683f" />
      <path d="M150 106c8 10 8 26-2 36" stroke="#d9a47a" strokeWidth="8" fill="none" strokeLinecap="round" />
      <ellipse cx="92" cy="150" rx="36" ry="32" fill="#a8683f" />
      <ellipse cx="90" cy="156" rx="20" ry="20" fill="#ecd9bd" />
      <path d="M66 74l6 26-20-10zM110 72l-4 26 18-12z" fill="#a8683f" />
      <ellipse cx="88" cy="104" rx="34" ry="30" fill="#a8683f" />
      <ellipse cx="88" cy="114" rx="20" ry="14" fill="#ecd9bd" />
      <Eyes cx={88} cy={100} gap={24} r={4.5} />
      <ellipse cx="88" cy="112" rx="5" ry="3.8" fill={INK} />
      <circle cx="60" cy="150" r="20" fill="#e6b34a" />
      <circle cx="60" cy="150" r="14" fill={CREAM} />
      <path d="M60 142v8l6 4" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="48" cy="128" r="6" fill="#c8743a" />
      <circle cx="72" cy="128" r="6" fill="#c8743a" />
    </>
  );
}

const BODY: Record<MascotKind, () => React.ReactElement> = { hedgehog: Hedgehog, fox: Fox, squirrel: Squirrel };

type Props = { kind: MascotKind; className?: string; decorative?: boolean };

export function Mascot({ kind, className, decorative = false }: Props) {
  const felt = useId();
  const Body = BODY[kind];
  return (
    <svg
      viewBox="0 0 200 200"
      className={cn('size-28 shrink-0', className)}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : LABEL[kind]}
    >
      <defs>
        <filter id={felt} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" />
        </filter>
      </defs>
      <ellipse cx="100" cy="186" rx="62" ry="9" fill="#000" opacity=".1" />
      <g filter={`url(#${felt})`}>
        <Body />
      </g>
    </svg>
  );
}
