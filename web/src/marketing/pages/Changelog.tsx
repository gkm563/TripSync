import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Globe2,
  Rocket,
  ShieldCheck,
  Smartphone,
  Wrench,
} from 'lucide-react';
import { useSeo } from '../../site/seo';
import { APK, site } from '../../site/config';
import { PageHero } from '../components/PageHero';

const released = [
  {
    icon: Smartphone,
    tone: '',
    title: 'Ledger and approvals',
    items: [
      'Create trips, invite members by email or link, and track membership join times.',
      'Log shared expenses with payer, participants, category, date and notes.',
      'Majority-vote approvals with rejection reasons and full vote visibility.',
      'Duplicate detection, versioned edits and a timestamped activity trail.',
      'Members who join later are never charged for earlier expenses.',
    ],
  },
  {
    icon: ShieldCheck,
    tone: 'mk-icon--teal',
    title: 'Settlement and money flow',
    items: [
      'Net balance per member calculated from approved expenses only.',
      'Greedy settlement minimizer that clears the trip in the fewest transfers.',
      'Optional UPI ID on your profile so members can settle without asking for it.',
      'One-tap handoff to a UPI app; TripSync never touches payment credentials.',
    ],
  },
  {
    icon: Globe2,
    tone: 'mk-icon--sky',
    title: 'Web dashboard',
    items: [
      'Sign in with Google or email, reset a password and manage your profile.',
      'Create trips, add expenses, approve or reject, and view analytics in a browser.',
      'Export approved expenses and settlement summaries to Excel.',
      'Offline sync banner so pending changes are never a mystery.',
    ],
  },
  {
    icon: Wrench,
    tone: 'mk-icon--amber',
    title: 'Reliability and platform',
    items: [
      'Offline-first queue that reconciles when the connection returns.',
      'Firebase Cloud Messaging for approvals, edits and trip updates.',
      'Membership windows so new members only see what happened after they joined.',
      'Seven interface languages, dark mode, and Android 8.0+ support.',
    ],
  },
];

export const Changelog = () => {
  useSeo({ key: 'changelog' });

  return (
    <>
      <PageHero
        breadcrumb="Changelog"
        eyebrow={
          <>
            <Calendar aria-hidden="true" /> Release notes
          </>
        }
        title="What changed, and why it mattered."
        lead="TripSync is built in the open. This page records the features and fixes that made it into the ledger, plus what is actively being worked on next."
      >
        <div className="mk-actions">
          <a className="mk-btn mk-btn--primary" href={APK.url} download="TripSync.apk">
            <Smartphone aria-hidden="true" /> Download v{APK.version}
          </a>
          <a className="mk-btn mk-btn--ghost-light" href={site.github} target="_blank" rel="noreferrer noopener">
            <Rocket aria-hidden="true" /> Follow on GitHub
          </a>
        </div>
      </PageHero>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-card mk-card--pad-lg" style={{ marginBottom: 26 }}>
            <div className="mk-card__top" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
              <div>
                <div className="mk-eyebrow" style={{ marginBottom: 10 }}>
                  Current release
                </div>
                <h2 className="mk-h2" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)' }}>
                  Version {APK.version}
                </h2>
                <p className="mk-note" style={{ marginTop: 4 }}>
                  Released {APK.updated} · Android {APK.minAndroid}+ · {APK.mb} MB
                </p>
              </div>
              <span className="mk-badge mk-badge--green" style={{ fontSize: '0.72rem', padding: '7px 12px' }}>
                <CheckCircle2 aria-hidden="true" style={{ width: 14, height: 14 }} /> Stable beta
              </span>
            </div>
            <p className="mk-lead" style={{ marginTop: 18 }}>
              The first public Android build, paired with a working web dashboard. The core loop is complete: create a
              trip, log and approve expenses, then settle with the fewest transfers.
            </p>
          </div>

          <div className="mk-grid mk-grid--2">
            {released.map((group) => {
              const Icon = group.icon;
              return (
                <div className="mk-card" key={group.title}>
                  <div className={`mk-icon ${group.tone}`.trim()}>
                    <Icon aria-hidden="true" />
                  </div>
                  <h3 className="mk-h4">{group.title}</h3>
                  <ul className="mk-check-list">
                    {group.items.map((item) => (
                      <li key={item}>
                        <CheckCircle2 aria-hidden="true" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="mk-callout" style={{ marginTop: 26 }}>
            <strong>Earlier field builds</strong>
            <p className="mk-note" style={{ margin: '6px 0 0' }}>
              Before version 1.0.0, TripSync was tested across a 15-day internship in Amroha and three hackathons. Those
              builds fixed the membership-window logic, hardened offline sync, tuned notification routing and reduced
              duplicate entries. The 1.0.0 release is the result of those trips, not a rewrite.
            </p>
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-split">
            <div className="mk-panel mk-panel--good">
              <div className="mk-panel__label">
                <Rocket aria-hidden="true" /> What's next
              </div>
              <h2 className="mk-h3">The short, honest roadmap.</h2>
              <ul className="mk-check-list">
                <li>
                  <CheckCircle2 aria-hidden="true" /> Submit the app to Google Play once the one-time developer fee is
                  covered.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> Publish the launch film and a short walkthrough of a real trip.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> Keep fixing what real trips break, in priority order.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> Improve export formats based on actual reimbursement requests.
                </li>
              </ul>
              <p className="mk-note" style={{ marginTop: 14 }}>
                No dates are promised. A solo project with no funding should not pretend it has a release train.
              </p>
            </div>

            <div className="mk-panel">
              <div className="mk-panel__label">
                <Wrench aria-hidden="true" /> How fixes ship
              </div>
              <h2 className="mk-h3">Small, verifiable releases.</h2>
              <p className="mk-note">
                Every release is built, signed and checked against the same checklist: approvals, settlement math,
                offline replay, export integrity and the web dashboard. If a fix breaks a trip calculation, it does not
                ship.
              </p>
              <p className="mk-note" style={{ marginTop: 12 }}>
                The SHA-256 fingerprint of the current APK is published on the{' '}
                <Link to="/download/" style={{ color: 'var(--mk-indigo)', fontWeight: 600 }}>
                  download page
                </Link>
                . You can verify the file before installing.
              </p>
              <div className="mk-actions" style={{ marginTop: 18 }}>
                <Link className="mk-btn mk-btn--secondary mk-btn--sm" to="/contact/">
                  Request a fix <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-cta">
            <h2 className="mk-h2">Every release starts with a trip.</h2>
            <p>If you use TripSync and something feels wrong, report it. The next changelog entry could be your fix.</p>
            <div className="mk-actions">
              <a className="mk-btn mk-btn--primary mk-btn--lg" href={APK.url} download="TripSync.apk">
                <Smartphone aria-hidden="true" /> Download the current build
              </a>
              <a className="mk-btn mk-btn--secondary mk-btn--lg" href={site.issues} target="_blank" rel="noreferrer noopener">
                Report an issue <ArrowRight aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
