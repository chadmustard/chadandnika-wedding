import { NotifySignup, type NotifyTheme } from './NotifySignup';
import { BAJA_PATH, BAJA_VIEWBOX, CABO } from './baja';

/**
 * Three design directions for the save-the-date landing page. Preview each
 * with `?v=gilded`, `?v=tide` or `?v=horizon`. Once one is picked, delete the
 * other two.
 */
export const VARIANTS = ['gilded', 'tide', 'horizon'] as const;
export type Variant = (typeof VARIANTS)[number];

export function isVariant(value: unknown): value is Variant {
  return typeof value === 'string' && (VARIANTS as readonly string[]).includes(value);
}

const GRAIN =
  'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")';

function Grain({ opacity = 0.08 }: { opacity?: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{ backgroundImage: GRAIN, opacity }}
    />
  );
}

/** The peninsula outline, drawn on with a stroke animation. */
function Peninsula({
  className,
  stroke,
  strokeWidth = 1.2,
  dash,
  pin,
}: {
  className?: string;
  stroke: string;
  strokeWidth?: number;
  dash?: string;
  pin?: string;
}) {
  return (
    <svg
      viewBox={BAJA_VIEWBOX}
      className={className}
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <path
        d={BAJA_PATH}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        strokeDasharray={dash}
        pathLength={dash ? undefined : 1}
        className={dash ? undefined : 'std-draw'}
      />
      {pin ? (
        <g>
          <circle cx={CABO.x} cy={CABO.y} r={10} fill={pin} className="std-pulse" />
          <circle cx={CABO.x} cy={CABO.y} r={3.2} fill={pin} />
        </g>
      ) : null}
    </svg>
  );
}

/* ------------------------------------------------------------------------ */
/* A — Gilded: black and gold, the date as the hero, coastline behind it.    */
/* ------------------------------------------------------------------------ */

const gildedTheme: NotifyTheme = {
  button:
    'inline-flex min-h-12 items-center justify-center rounded-full border border-[#d6b46a]/70 px-8 py-3 text-sm font-medium uppercase tracking-[0.2em] text-[#f1dfae] transition hover:bg-[#d6b46a] hover:text-[#0b0a08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d6b46a]',
  input:
    'mt-1.5 block w-full rounded-none border-0 border-b border-[#d6b46a]/40 bg-transparent px-0 py-2.5 text-base text-[#f4ecdc] placeholder:text-[#f4ecdc]/30 focus:border-[#d6b46a] focus:outline-none focus:ring-0',
  label: 'text-[11px] uppercase tracking-[0.22em] text-[#d6b46a]/80',
  muted: 'text-[#cbbfa8]/70',
  error: 'text-[#e8907c]',
  panel: '',
};

export function GildedVariant() {
  return (
    <main className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#0b0a08] text-[#f4ecdc]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 60% 50% at 70% 60%, rgba(214,180,106,0.16), transparent 70%), radial-gradient(ellipse 50% 40% at 15% 10%, rgba(120,98,62,0.18), transparent 70%)',
        }}
      />
      <Peninsula
        stroke="rgba(214,180,106,0.45)"
        pin="#d6b46a"
        className="pointer-events-none absolute -z-10 left-1/2 top-[8svh] h-[84svh] w-auto max-w-none -translate-x-1/2 opacity-45 sm:left-auto sm:right-[4vw] sm:top-[6svh] sm:h-[88svh] sm:translate-x-0 sm:opacity-100"
      />
      <Grain />

      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <p className="std-fade text-[11px] uppercase tracking-[0.5em] text-[#d6b46a]/90 sm:text-xs">
          Save the date
        </p>
        <h1 className="std-fade mt-6 font-display text-[clamp(4.5rem,22vw,13rem)] leading-[0.9] tracking-tight [animation-delay:150ms]">
          <span className="bg-gradient-to-b from-[#f7e6b5] via-[#d6b46a] to-[#8f6f35] bg-clip-text text-transparent">
            11/11/27
          </span>
        </h1>
        <div className="std-fade mt-8 flex items-center gap-4 [animation-delay:300ms]">
          <span className="h-px w-10 bg-[#d6b46a]/50" />
          <p className="font-display text-2xl italic text-[#f4ecdc]/90 sm:text-3xl">
            Chad &amp; Veronika
          </p>
          <span className="h-px w-10 bg-[#d6b46a]/50" />
        </div>
        <p className="std-fade mt-3 text-xs uppercase tracking-[0.35em] text-[#cbbfa8]/70 [animation-delay:400ms]">
          Cabo San Lucas · Mexico
        </p>

        <div className="std-fade mt-12 flex w-full justify-center [animation-delay:550ms]">
          <NotifySignup theme={gildedTheme} />
        </div>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------------ */
/* B — Tide: sea-glass and sand, a split layout with ripple contours.        */
/* ------------------------------------------------------------------------ */

const tideTheme: NotifyTheme = {
  button:
    'inline-flex min-h-12 items-center justify-center rounded-sm bg-[#e8d9bd] px-7 py-3 text-sm font-semibold tracking-wide text-[#0e1512] transition hover:bg-[#f4e9d4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8d9bd]',
  input:
    'mt-1.5 block w-full rounded-sm border border-[#9fb5a4]/30 bg-[#0e1512]/60 px-3.5 py-3 text-base text-[#efe6d3] placeholder:text-[#efe6d3]/30 focus:border-[#c9a46a] focus:outline-none focus:ring-1 focus:ring-[#c9a46a]',
  label: 'text-xs font-medium tracking-wide text-[#9fb5a4]',
  muted: 'text-[#b7c2b6]/70',
  error: 'text-[#e8907c]',
  panel: 'rounded-md border border-[#9fb5a4]/15 bg-[#121c18]/80 p-5 backdrop-blur-sm',
};

export function TideVariant() {
  return (
    <main className="relative isolate min-h-[100svh] overflow-hidden bg-[#0e1512] text-[#efe6d3]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 70% 60% at 25% 70%, rgba(95,130,112,0.25), transparent 70%), radial-gradient(ellipse 40% 30% at 85% 15%, rgba(201,164,106,0.12), transparent 70%)',
        }}
      />
      <Grain opacity={0.06} />

      <div className="mx-auto grid min-h-[100svh] max-w-6xl grid-cols-1 items-center gap-10 px-6 py-14 sm:px-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        {/* Coastline with ripple contours */}
        <div className="relative order-2 mx-auto h-[46svh] w-full max-w-md lg:order-1 lg:h-[80svh] lg:max-w-none">
          {[1.12, 1.06].map((s, i) => (
            <div
              key={s}
              className="absolute inset-0"
              style={{ transform: `scale(${s})`, transformOrigin: '91% 96%' }}
            >
              <Peninsula
                stroke={`rgba(159,181,164,${0.22 + i * 0.12})`}
                strokeWidth={1}
                dash="2 5"
                className="h-full w-full"
              />
            </div>
          ))}
          <Peninsula
            stroke="rgba(232,217,189,0.75)"
            strokeWidth={1.4}
            pin="#c9a46a"
            className="absolute inset-0 h-full w-full"
          />
          <p className="absolute bottom-0 right-0 translate-y-full pt-2 text-[10px] uppercase tracking-[0.3em] text-[#9fb5a4]/80 sm:text-[11px]">
            22.89° N · 109.91° W
          </p>
        </div>

        <div className="order-1 text-center lg:order-2 lg:text-left">
          <p className="std-fade text-xs font-medium uppercase tracking-[0.4em] text-[#c9a46a]">
            Save the date
          </p>
          <h1 className="std-fade mt-5 font-display leading-[0.85] tracking-tight [animation-delay:150ms]">
            <span className="block text-[clamp(4.25rem,19vw,10rem)] text-[#efe6d3]">
              11/11/27
            </span>
          </h1>
          <p className="std-fade mt-6 font-display text-3xl text-[#e8d9bd] sm:text-4xl [animation-delay:300ms]">
            Chad &amp; Veronika
          </p>
          <p className="std-fade mt-2 text-sm tracking-wide text-[#b7c2b6]/80 [animation-delay:400ms]">
            Getting married at the tip of Baja · Cabo San Lucas, Mexico
          </p>
          <div className="std-fade mt-10 flex justify-center lg:justify-start [animation-delay:550ms]">
            <NotifySignup theme={tideTheme} align="responsive" />
          </div>
        </div>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------------ */
/* C — Horizon: night sky over a Pacific sunset, the coast as a dotted path. */
/* ------------------------------------------------------------------------ */

const horizonTheme: NotifyTheme = {
  button:
    'inline-flex min-h-12 items-center justify-center rounded-full bg-gradient-to-r from-[#e2a65b] to-[#c9683f] px-8 py-3 text-sm font-semibold tracking-wide text-[#120d0b] shadow-[0_10px_40px_-10px_rgba(226,166,91,0.6)] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2a65b]',
  input:
    'mt-1.5 block w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-base text-[#f6ede2] placeholder:text-[#f6ede2]/30 focus:border-[#e2a65b]/70 focus:outline-none focus:ring-1 focus:ring-[#e2a65b]/70',
  label: 'text-xs font-medium text-[#f6ede2]/70',
  muted: 'text-[#e9d7c3]/60',
  error: 'text-[#ffb19a]',
  panel: 'rounded-2xl border border-white/10 bg-[#120d0b]/70 p-5 backdrop-blur-md',
};

/** Fixed star positions so server and client render the same sky. */
const STARS = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return { x: r(1) * 100, y: r(2) * 62, s: r(3) < 0.85 ? 1 : 2, o: 0.25 + r(4) * 0.6 };
});

export function HorizonVariant() {
  return (
    <main className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#08070a] text-[#f6ede2]">
      {/* Sky → sunset band at the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          backgroundImage:
            'linear-gradient(to bottom, #08070a 0%, #0d0a10 45%, #2a1418 70%, #6e2e22 84%, #c9683f 94%, #e2a65b 100%)',
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {STARS.map((st, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-[#f6ede2]"
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              width: st.s,
              height: st.s,
              opacity: st.o,
            }}
          />
        ))}
      </div>
      <Peninsula
        stroke="rgba(246,237,226,0.7)"
        strokeWidth={1.6}
        dash="2 5"
        pin="#e2a65b"
        className="pointer-events-none absolute -z-10 left-1/2 top-[4svh] h-[70svh] w-auto max-w-none -translate-x-1/2 opacity-45 sm:h-[82svh] sm:opacity-90"
      />
      <Grain opacity={0.07} />

      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <p className="std-fade font-display text-2xl italic text-[#f6ede2]/85 sm:text-3xl">
          Chad &amp; Veronika
        </p>
        <h1 className="std-fade mt-4 font-sans text-[clamp(3.75rem,17vw,10.5rem)] font-extralight leading-none tracking-[0.04em] [animation-delay:150ms]">
          11/11/27
        </h1>
        <p className="std-fade mt-5 text-[11px] font-medium uppercase tracking-[0.3em] text-[#e2a65b] sm:text-xs sm:tracking-[0.55em] [animation-delay:300ms]">
          Save the date · Cabo San Lucas
        </p>
        <div className="std-fade mt-12 flex w-full justify-center [animation-delay:450ms]">
          <NotifySignup theme={horizonTheme} />
        </div>
      </div>
    </main>
  );
}
