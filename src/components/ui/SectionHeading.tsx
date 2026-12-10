/**
 * Section title in the save-the-date style: a spaced Spectral kicker, a
 * Parisienne heading, a thin gold flourish and an optional line of copy.
 */
export function SectionHeading({
  kicker,
  title,
  sub,
  align = 'center',
}: {
  kicker: string;
  title: string;
  sub?: string;
  align?: 'center' | 'left';
}) {
  const center = align === 'center';
  return (
    <div className={center ? 'text-center' : ''}>
      <p className="kicker">{kicker}</p>
      <h2 className="mt-3 font-display text-5xl leading-[1.15] text-ob-ink sm:text-6xl">
        {title}
      </h2>
      <div className={`flourish mt-4 ${center ? 'justify-center' : ''}`} aria-hidden="true">
        <span className="text-[8px]">◆</span>
      </div>
      {sub ? (
        <p
          className={`mt-5 max-w-xl text-base font-light leading-relaxed text-ob-muted sm:text-lg ${
            center ? 'mx-auto text-balance' : ''
          }`}
        >
          {sub}
        </p>
      ) : null}
    </div>
  );
}
