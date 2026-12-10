import { copy } from '@/lib/copy';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function ScheduleSection({ tone = 'bg-ob-bg' }: { tone?: string }) {
  return (
    <section id="schedule" className={`scroll-mt-16 px-6 py-20 sm:py-28 ${tone}`}>
      <div className="mx-auto max-w-xl">
        <SectionHeading
          kicker={copy.scheduleKicker}
          title={copy.scheduleHeadline}
          sub={copy.scheduleSub}
        />
        <div className="mx-auto mt-12 max-w-sm border border-dashed border-ob-gold/30 px-6 py-12 text-center">
          <p className="font-display text-4xl text-ob-gold">To come</p>
          <p className="mt-3 font-light leading-relaxed text-ob-muted">{copy.scheduleBody}</p>
        </div>
      </div>
    </section>
  );
}
