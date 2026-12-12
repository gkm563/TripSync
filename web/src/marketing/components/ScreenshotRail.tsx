import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PhoneShot } from './PhoneShot';

const shots = [
  {
    id: '01-activity',
    title: 'A live audit trail',
    body: 'Every edit, approval and rejection, timestamped.',
    alt: 'TripSync activity feed showing timestamped trip edits and approved expenses',
  },
  {
    id: '03-new-expense',
    title: 'Add an expense in seconds',
    body: 'Who paid, who is included, and the majority vote.',
    alt: 'TripSync new expense screen with amount, category and split selection',
  },
  {
    id: '06-dashboard',
    title: 'Trip analytics, automatically',
    body: 'Category breakdown and daily spend. No spreadsheet.',
    alt: 'TripSync trip dashboard with total group expense and category donut chart',
  },
  {
    id: '07-settlement',
    title: 'Settle in the fewest transfers',
    body: 'Net balances and copy-ready UPI settlement paths.',
    alt: 'TripSync settlement screen with live net balances and optimized debt paths',
  },
  {
    id: '05-expenses',
    title: 'Every approved rupee',
    body: 'Status, payer and participants on one card.',
    alt: 'TripSync approved expenses list with amounts, categories and payers',
  },
  {
    id: '04-notifications',
    title: 'Approvals, without the chase',
    body: 'Push-style updates for votes, edits and trip changes.',
    alt: 'TripSync notifications screen with expense approvals and trip updates',
  },
  {
    id: '02-profile',
    title: 'Your ledger, your UPI',
    body: 'A profile with a linked payout handle for settling up.',
    alt: 'TripSync profile screen with linked UPI ID and trip statistics',
  },
];

export const ScreenshotRail = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = () => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 12);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 12);
  };

  const scroll = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.min(el.clientWidth * 0.8, 560), behavior: 'smooth' });
  };

  return (
    <div className="mk-rail">
      <div className="mk-rail__head">
        <div>
          <div className="mk-eyebrow" style={{ marginBottom: 14 }}>Real app. Real trips.</div>
          <h2 className="mk-h2">Seven screens, zero mystery.</h2>
          <p className="mk-lead">
            These are unedited captures from the Android app — the same ledger you get after installing the APK.
          </p>
        </div>
        <div className="mk-rail__nav">
          <button
            type="button"
            className="mk-rail__btn"
            onClick={() => scroll(-1)}
            disabled={atStart}
            aria-label="Previous screenshots"
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            className="mk-rail__btn"
            onClick={() => scroll(1)}
            disabled={atEnd}
            aria-label="Next screenshots"
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mk-rail__track" ref={trackRef} onScroll={update}>
        {shots.map((shot) => (
          <figure className="mk-rail__item" key={shot.id}>
            <PhoneShot id={shot.id} alt={shot.alt} sizes="264px" width={540} className="mk-phone--tilt-left" />
            <figcaption className="mk-rail__caption">
              {shot.title}
              <span>{shot.body}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
};
