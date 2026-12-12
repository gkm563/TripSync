import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Download,
  FileSpreadsheet,
  Fingerprint,
  Globe2,
  Heart,
  History,
  Lock,
  ReceiptText,
  Scale,
  ScrollText,
  ShieldCheck,
  Smartphone,
  Vote,
  Wallet,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { useSeo } from '../../site/seo';
import { APK, journey, site, stats } from '../../site/config';
import { PhoneShot } from '../components/PhoneShot';
import { SettlementCalculator } from '../components/SettlementCalculator';
import { ScreenshotRail } from '../components/ScreenshotRail';
import { Github } from '../components/BrandIcons';
import { VideoSection } from '../components/VideoSection';
import { CreditsGrid } from '../components/CreditsGrid';
import { FAQList } from '../components/FAQList';

export const Home = () => {
  useSeo({ key: 'home' });

  return (
    <>
      <section className="mk-hero">
        <div className="mk-hero__bg" aria-hidden="true" />
        <div className="mk-container">
          <div className="mk-hero__inner">
            <div className="mk-hero__copy">
              <div className="mk-hero__badge">
                <b>v{APK.version}</b>
                <span>
                  <span className="mk-live-dot" aria-hidden="true" />
                  Android APK + web dashboard · free
                </span>
              </div>

              <h1 className="mk-h1">
                Group trips.
                <br />
                One shared ledger.
                <br />
                <span className="mk-grad">Zero awkward math.</span>
              </h1>

              <p className="mk-hero__lead">
                TripSync is the free expense tracker built for a <em>team</em>, not a stack of receipts. Everyone pays
                into the group, the group approves the spend, and settlement collapses into the fewest possible
                transfers.
              </p>

              <div className="mk-hero__actions">
                <a className="mk-btn mk-btn--primary mk-btn--lg" href={APK.url} download="TripSync.apk">
                  <Download aria-hidden="true" /> Download APK · {APK.mb} MB
                </a>
                <Link className="mk-btn mk-btn--secondary mk-btn--lg" to="/app/">
                  <Wallet aria-hidden="true" /> Open web dashboard
                </Link>
              </div>

              <div className="mk-hero__meta">
                <span>
                  <CheckCircle2 aria-hidden="true" /> Android {APK.minAndroid}+
                </span>
                <span>
                  <ShieldCheck aria-hidden="true" /> MIT licensed
                </span>
                <span>
                  <XCircle aria-hidden="true" /> No ads. No subscriptions.
                </span>
                <span>
                  <Lock aria-hidden="true" /> No admin portal
                </span>
              </div>
            </div>

            <div className="mk-hero__visual">
              <div className="mk-hero__halo" aria-hidden="true" />
              <div className="mk-hero__orbit" aria-hidden="true" />
              <PhoneShot
                id="07-settlement"
                alt="TripSync settlement screen showing net balances and the fewest transfers needed"
                eager
                width={810}
                className="mk-phone--hero"
              />
              <div className="mk-float mk-float--one">
                <span className="mk-float__icon">
                  <Scale aria-hidden="true" />
                </span>
                <span>
                  <strong>3 transfers</strong>
                  <span>clear the whole trip</span>
                </span>
              </div>
              <div className="mk-float mk-float--two">
                <span className="mk-float__icon">
                  <Vote aria-hidden="true" />
                </span>
                <span>
                  <strong>Approved by the group</strong>
                  <span>majority vote, logged</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-trust">
        <div className="mk-container mk-trust__inner">
          <span className="mk-trust__label">Built on the boring, reliable stuff</span>
          <div className="mk-trust__items">
            <span className="mk-trust__item">
              <Database aria-hidden="true" /> Firebase Auth + Firestore
            </span>
            <span className="mk-trust__item">
              <Smartphone aria-hidden="true" /> React Native + Expo
            </span>
            <span className="mk-trust__item">
              <WifiOff aria-hidden="true" /> Offline-first queue
            </span>
            <span className="mk-trust__item">
              <Globe2 aria-hidden="true" /> 7 Indian languages
            </span>
            <span className="mk-trust__item">
              <Fingerprint aria-hidden="true" /> UPI-native payouts
            </span>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-section-head">
            <div className="mk-eyebrow" style={{ marginBottom: 16 }}>
              The actual problem
            </div>
            <h2 className="mk-h2">Splitting bills isn't the hard part. Memory is.</h2>
            <p className="mk-lead">
              Most apps assume everyone splits every bill. Real trips don't work like that. One person pays for the cab,
              another covers dinner, someone else fronts the hotel, and three days later nobody agrees on what happened.
            </p>
          </div>

          <div className="mk-split">
            <div className="mk-panel mk-panel--bad">
              <div className="mk-panel__label">
                <XCircle aria-hidden="true" /> Group-chat accounting
              </div>
              <h3 className="mk-h3">A shared spreadsheet that nobody updates.</h3>
              <p className="mk-note" style={{ marginTop: 10 }}>
                The trip ends with screenshots, a half-filled sheet and an argument about a ₹400 auto ride.
              </p>
              <div className="mk-panel__list">
                <div className="mk-panel__row">
                  <ReceiptText aria-hidden="true" /> Receipts buried in four different chats
                </div>
                <div className="mk-panel__row">
                  <XCircle aria-hidden="true" /> One person remembers everything — or claims to
                </div>
                <div className="mk-panel__row">
                  <XCircle aria-hidden="true" /> Someone quietly pays more and never says it
                </div>
                <div className="mk-panel__row">
                  <XCircle aria-hidden="true" /> A dozen UPI pings and still a rounding mismatch
                </div>
              </div>
            </div>

            <div className="mk-panel mk-panel--good">
              <div className="mk-panel__label">
                <CheckCircle2 aria-hidden="true" /> The TripSync ledger
              </div>
              <h3 className="mk-h3">One shared record that the whole group approves.</h3>
              <p className="mk-note" style={{ marginTop: 10 }}>
                Contributions go into a group pool. Expenses are logged, voted on and only then counted. At the end,
                the math is already done.
              </p>
              <div className="mk-panel__list">
                <div className="mk-panel__row">
                  <CheckCircle2 aria-hidden="true" /> Every expense carries a payer, a split and a timestamp
                </div>
                <div className="mk-panel__row">
                  <CheckCircle2 aria-hidden="true" /> Majority approval before anything hits the total
                </div>
                <div className="mk-panel__row">
                  <CheckCircle2 aria-hidden="true" /> An append-only audit trail for every change
                </div>
                <div className="mk-panel__row">
                  <CheckCircle2 aria-hidden="true" /> Settlement reduced to the fewest possible transfers
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--alt" id="how-it-works">
        <div className="mk-container">
          <div className="mk-section-head mk-section-head--center">
            <div className="mk-eyebrow" style={{ marginBottom: 16 }}>
              How it works
            </div>
            <h2 className="mk-h2">Three steps between “let's go” and “settled”.</h2>
            <p className="mk-lead">
              No setup ritual, no spreadsheet template, no subscription wall. Create the trip and start logging.
            </p>
          </div>

          <div className="mk-steps">
            <div className="mk-step">
              <div className="mk-step__num">1</div>
              <h3 className="mk-h4">Create the trip, invite the group</h3>
              <p>
                Name the trip, add the dates and invite people by email or link. New members only see expenses created
                after they join — no retroactive debt surprises.
              </p>
            </div>
            <div className="mk-step">
              <div className="mk-step__num">2</div>
              <h3 className="mk-h4">Log what you paid, approve as a team</h3>
              <p>
                Add the expense, mark who paid and who participated. The group approves by majority; declined entries
                never touch the ledger. Everything is editable with a full version history.
              </p>
            </div>
            <div className="mk-step">
              <div className="mk-step__num">3</div>
              <h3 className="mk-h4">Settle in one screen</h3>
              <p>
                Open the settlement view for net balances and the smallest set of transfers that clears the trip. Copy
                a UPI handle and pay without leaving the room.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section" id="features">
        <div className="mk-container">
          <div className="mk-section-head">
            <div className="mk-eyebrow" style={{ marginBottom: 16 }}>
              What's inside
            </div>
            <h2 className="mk-h2">Built for the group's memory, not just the receipt.</h2>
            <p className="mk-lead">
              Every feature exists because a real trip needed it. Nothing is paywalled, and nothing is built to keep
              you in the app longer than the trip lasts.
            </p>
          </div>

          <div className="mk-grid mk-grid--3">
            <div className="mk-card mk-card--hover">
              <div className="mk-icon">
                <Vote aria-hidden="true" />
              </div>
              <h3 className="mk-h4">Majority-vote approvals</h3>
              <p>
                An expense is only counted once the group approves it. Votes, rejection reasons and the final decision
                stay visible to every member.
              </p>
            </div>
            <div className="mk-card mk-card--hover">
              <div className="mk-icon mk-icon--teal">
                <ScrollText aria-hidden="true" />
              </div>
              <h3 className="mk-h4">An audit trail that doesn't blink</h3>
              <p>
                Every create, edit, approval and rejection is timestamped and attributed. If a number changed, you can
                see who changed it and when.
              </p>
            </div>
            <div className="mk-card mk-card--hover">
              <div className="mk-icon mk-icon--green">
                <Scale aria-hidden="true" />
              </div>
              <h3 className="mk-h4">Settlement that minimises transfers</h3>
              <p>
                A greedy minimizer nets every balance, then clears the trip in as few payments as possible. No chains
                of “you pay them, then they pay me”.
              </p>
            </div>
            <div className="mk-card mk-card--hover">
              <div className="mk-icon mk-icon--amber">
                <WifiOff aria-hidden="true" />
              </div>
              <h3 className="mk-h4">Works when the hills don't</h3>
              <p>
                Expenses queue locally while you're offline and sync when the signal returns. The web dashboard shows
                exactly what is still pending.
              </p>
            </div>
            <div className="mk-card mk-card--hover">
              <div className="mk-icon mk-icon--sky">
                <FileSpreadsheet aria-hidden="true" />
              </div>
              <h3 className="mk-h4">Export to Excel or PDF</h3>
              <p>
                Take the ledger with you for reimbursement, accounting or a post-trip write-up. Approved expenses,
                contributions and settlements all export cleanly.
              </p>
            </div>
            <div className="mk-card mk-card--hover">
              <div className="mk-icon mk-icon--rose">
                <Bell aria-hidden="true" />
              </div>
              <h3 className="mk-h4">Updates that respect your day</h3>
              <p>
                Trip invites, approval requests, edits and end-of-trip votes arrive as notifications. Read them, act,
                leave. No re-engagement tricks.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-section-head">
            <div className="mk-eyebrow" style={{ marginBottom: 16 }}>
              A closer look
            </div>
            <h2 className="mk-h2">The ledger is the product.</h2>
            <p className="mk-lead">
              Contributions in, approved spend out, net balances at the end. Here's what that looks like inside the
              app.
            </p>
          </div>

          <div className="mk-bento">
            <div className="mk-ledger-preview span-7">
              <div className="mk-ledger-preview__head">
                <div>
                  <div className="mk-card__kicker" style={{ color: '#5eead4' }}>
                    Sample · Goa weekend
                  </div>
                  <h3 className="mk-h4">Trip settlement</h3>
                </div>
                <span className="mk-badge mk-badge--green">Balanced</span>
              </div>
              <div className="mk-ledger-preview__total">₹18,640</div>
              <div className="mk-ledger-preview__sub">4 members · 9 approved expenses · 2 offline syncs</div>
              <div style={{ marginTop: 20 }}>
                <div className="mk-balance">
                  <span className="mk-balance__who">
                    <span className="mk-balance__avatar">PS</span> Praveen
                  </span>
                  <span className="mk-balance__amount pos">+₹2,090</span>
                </div>
                <div className="mk-balance">
                  <span className="mk-balance__who">
                    <span className="mk-balance__avatar">You</span> You
                  </span>
                  <span className="mk-balance__amount pos">+₹1,240</span>
                </div>
                <div className="mk-balance">
                  <span className="mk-balance__who">
                    <span className="mk-balance__avatar">RP</span> Rohit
                  </span>
                  <span className="mk-balance__amount neg">−₹1,530</span>
                </div>
                <div className="mk-balance">
                  <span className="mk-balance__who">
                    <span className="mk-balance__avatar">R</span> Rahul
                  </span>
                  <span className="mk-balance__amount neg">−₹1,800</span>
                </div>
              </div>
              <p className="mk-note" style={{ color: '#93a3bb', marginTop: 16 }}>
                Three transfers clear the entire trip. Every approved rupee is accounted for.
              </p>
            </div>

            <div className="mk-card span-5">
              <div className="mk-icon mk-icon--teal">
                <ClipboardCheck aria-hidden="true" />
              </div>
              <h3 className="mk-h4">Approval, not assumption</h3>
              <p>Pending entries sit outside the total until the group votes. Reject with a reason; nothing disappears.</p>
              <div style={{ marginTop: 18 }}>
                <div className="mk-vote">
                  <div>
                    <strong>Cab to Anjuna</strong>
                    <span className="mk-balance__amount" style={{ display: 'block', color: 'var(--mk-muted)', fontWeight: 500, fontSize: '0.76rem' }}>
                      ₹640 · paid by Praveen
                    </span>
                  </div>
                  <div className="mk-vote__avatars" aria-label="Three of four members approved">
                    <span>PS</span>
                    <span>RP</span>
                    <span>GKM</span>
                  </div>
                </div>
                <div className="mk-vote">
                  <div>
                    <strong>Beach shack dinner</strong>
                    <span className="mk-balance__amount" style={{ display: 'block', color: 'var(--mk-muted)', fontWeight: 500, fontSize: '0.76rem' }}>
                      ₹2,180 · approved
                    </span>
                  </div>
                  <span className="mk-badge mk-badge--green">Approved</span>
                </div>
                <div className="mk-vote">
                  <div>
                    <strong>Fuel top-up</strong>
                    <span className="mk-balance__amount" style={{ display: 'block', color: 'var(--mk-muted)', fontWeight: 500, fontSize: '0.76rem' }}>
                      ₹1,450 · needs one more vote
                    </span>
                  </div>
                  <span className="mk-badge mk-badge--amber">Pending</span>
                </div>
              </div>
            </div>

            <div className="mk-card mk-card--hover span-6">
              <div className="mk-icon mk-icon--green">
                <Fingerprint aria-hidden="true" />
              </div>
              <h3 className="mk-h4">Duplicate guard</h3>
              <p>
                The same amount, payer and time window gets flagged before it reaches the ledger. It has saved more
                group dinners than any feature I've written.
              </p>
            </div>

            <div className="mk-card mk-card--hover span-6">
              <div className="mk-icon">
                <History aria-hidden="true" />
              </div>
              <h3 className="mk-h4">Versioned edits</h3>
              <p>
                Corrections are welcome; silent rewrites are not. Each edit bumps a version and keeps the prior state,
                so the group can always reconcile.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <SettlementCalculator />
        </div>
      </section>

      <section className="mk-section mk-section--alt" id="screenshots">
        <div className="mk-container">
          <ScreenshotRail />
        </div>
      </section>

      <VideoSection />

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-split">
            <div>
              <div className="mk-eyebrow" style={{ marginBottom: 16 }}>
                <Heart aria-hidden="true" /> The story
              </div>
              <h2 className="mk-h2">Built at night, tested on real trips.</h2>
              <p className="mk-lead">
                TripSync started as a frustration: every group I travelled with lost money to bad memory. Four months
                of research, six months of building, then a 15-day internship in Amroha and three hackathons where the
                app was the actual expense ledger.
              </p>
              <p className="mk-note" style={{ marginTop: 16 }}>
                No growth team, no seed round, no fake testimonials. One developer, a friend on logic, two testers, and
                a lot of late-night commits.
              </p>
              <div className="mk-actions" style={{ marginTop: 24 }}>
                <Link className="mk-btn mk-btn--secondary" to="/developers/">
                  Meet the maker <ArrowRight aria-hidden="true" />
                </Link>
                <a className="mk-btn mk-btn--ghost" href={site.github} target="_blank" rel="noreferrer noopener">
                  <Github aria-hidden="true" /> Source on GitHub
                </a>
              </div>
            </div>

            <div className="mk-timeline">
              {journey.map((phase) => (
                <div className="mk-timeline__item" key={phase.period}>
                  <span className="mk-timeline__dot" aria-hidden="true" />
                  <div className="mk-timeline__period">{phase.period}</div>
                  <h3>{phase.title}</h3>
                  <p>{phase.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mk-grid mk-grid--4" style={{ marginTop: 42 }}>
            {stats.map((stat) => (
              <div className="mk-card" key={stat.label} style={{ textAlign: 'center' }}>
                <div className="mk-h2" style={{ fontSize: '2rem' }}>
                  {stat.value}
                </div>
                <p style={{ marginTop: 4 }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-pledge">
            <div className="mk-eyebrow" style={{ marginBottom: 16, background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.16)', color: '#c7d2fe' }}>
              <ShieldCheck aria-hidden="true" /> The privacy promise
            </div>
            <h2 className="mk-h2">No admin portal. Not now, not later.</h2>
            <p className="mk-lead">
              Your trip ledger belongs to your trip. There is no back-office dashboard where the developer can browse
              trips, and there never will be one.
            </p>
            <div className="mk-pledge__grid">
              <div className="mk-pledge__item">
                <Lock aria-hidden="true" />
                <h3 className="mk-h4">Scoped by trip membership</h3>
                <p>Firestore rules only allow signed-in members of a trip to read or write its expenses.</p>
              </div>
              <div className="mk-pledge__item">
                <Database aria-hidden="true" />
                <h3 className="mk-h4">Firebase, not a data broker</h3>
                <p>Authentication and data live in Firebase. There are no ad networks, pixel trackers or resale feeds.</p>
              </div>
              <div className="mk-pledge__item">
                <ShieldCheck aria-hidden="true" />
                <h3 className="mk-h4">Leave whenever you want</h3>
                <p>Export the ledger, or email for account deletion. No dark patterns, no “are you sure” maze.</p>
              </div>
            </div>
            <div className="mk-actions" style={{ marginTop: 26 }}>
              <Link className="mk-btn mk-btn--secondary" to="/privacy/">
                Read the privacy policy <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--tight">
        <div className="mk-container">
          <div className="mk-section-head mk-section-head--center" style={{ marginBottom: 28 }}>
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              The people behind it
            </div>
            <h2 className="mk-h2">Small team. Real trips. Actual code.</h2>
          </div>
          <CreditsGrid />
          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <Link className="mk-textlink" to="/developers/">
              Read the full build story <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-section-head mk-section-head--center">
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              <Vote aria-hidden="true" /> Questions, answered
            </div>
            <h2 className="mk-h2">Everything you'd reasonably ask.</h2>
            <p className="mk-lead">
              If something isn't covered here, the contact page goes straight to the developer — no ticket queue.
            </p>
          </div>
          <FAQList limit={5} />
          <div style={{ textAlign: 'center', marginTop: 26 }}>
            <Link className="mk-textlink" to="/contact/">
              Ask something else <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-cta">
            <div className="mk-eyebrow" style={{ marginBottom: 16, background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.16)', color: '#c7d2fe' }}>
              <Download aria-hidden="true" /> Free forever, not free-until
            </div>
            <h2 className="mk-h2">Take the ledger on your next trip.</h2>
            <p>
              Install the Android APK in under a minute, or open the web dashboard and start a trip right now. No card,
              no trial, no subscription.
            </p>
            <div className="mk-actions">
              <a className="mk-btn mk-btn--primary mk-btn--lg" href={APK.url} download="TripSync.apk">
                <Download aria-hidden="true" /> Download · {APK.mb} MB
              </a>
              <Link className="mk-btn mk-btn--secondary mk-btn--lg" to="/app/">
                <Wallet aria-hidden="true" /> Open web app
              </Link>
            </div>
            <p className="mk-note" style={{ color: '#93a3bb', marginTop: 18 }}>
              It stays free either way. If it saved you a settlement argument, there's an optional tip on the{' '}
              <Link to="/support/" style={{ color: '#5eead4', fontWeight: 700 }}>
                support page
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
};
