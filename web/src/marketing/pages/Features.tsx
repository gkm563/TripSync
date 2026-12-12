import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  Fingerprint,
  History,
  Scale,
  ScrollText,
  ShieldCheck,
  Vote,
  Wallet,
  WifiOff,
} from 'lucide-react';
import { useSeo } from '../../site/seo';
import { APK } from '../../site/config';
import { PageHero } from '../components/PageHero';
import { PhoneShot } from '../components/PhoneShot';
import { FAQList } from '../components/FAQList';

const coreFeatures = [
  {
    icon: Vote,
    tone: '',
    title: 'Majority-vote approvals',
    body: 'Nothing counts until the group agrees. Approve, reject with a reason, or edit and re-submit. The required majority is floor(n/2)+1 of the trip.',
  },
  {
    icon: ScrollText,
    tone: 'mk-icon--teal',
    title: 'An immutable audit trail',
    body: 'Every action — created, edited, approved, rejected — is written with a timestamp and an author. The activity feed is the trip’s memory.',
  },
  {
    icon: Scale,
    tone: 'mk-icon--green',
    title: 'Minimum-transfer settlement',
    body: 'Net balances are computed from approved expenses only, then the greedy minimizer clears the trip in the fewest possible payments.',
  },
  {
    icon: WifiOff,
    tone: 'mk-icon--amber',
    title: 'Offline-first by design',
    body: 'Add expenses in a basement, on a train, or in the hills. Changes queue locally and reconcile when the connection returns.',
  },
  {
    icon: FileSpreadsheet,
    tone: 'mk-icon--sky',
    title: 'Excel and PDF exports',
    body: 'Approved expenses, contributions, participants and final settlements export in formats your accountant or HR portal will actually accept.',
  },
  {
    icon: Fingerprint,
    tone: 'mk-icon--rose',
    title: 'Duplicate and drift guards',
    body: 'Similar entries get flagged, edits are versioned, and members who joined later are never charged for earlier spend.',
  },
];

export const Features = () => {
  useSeo({ key: 'features' });

  return (
    <>
      <PageHero
        breadcrumb="Features"
        eyebrow="Feature tour"
        title={
          <>
            Everything the group needs. <span className="mk-grad">Nothing it doesn't.</span>
          </>
        }
        lead="TripSync is deliberately narrow: a contribution pool, a team-approved expense log, and a settlement that ends the conversation. No social feed, no ads, no upsell."
      >
        <div className="mk-actions">
          <a className="mk-btn mk-btn--primary" href={APK.url} download="TripSync.apk">
            <Download aria-hidden="true" /> Download APK
          </a>
          <Link className="mk-btn mk-btn--secondary" to="/app/">
            <Wallet aria-hidden="true" /> Try the web dashboard
          </Link>
        </div>
      </PageHero>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-grid mk-grid--3">
            {coreFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <div className="mk-card mk-card--hover" key={feature.title}>
                  <div className={`mk-icon ${feature.tone}`.trim()}>
                    <Icon aria-hidden="true" />
                  </div>
                  <h2 className="mk-h4">{feature.title}</h2>
                  <p>{feature.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-split" style={{ alignItems: 'center' }}>
            <div>
              <div className="mk-eyebrow" style={{ marginBottom: 16 }}>
                <ClipboardCheck aria-hidden="true" /> Approval flow
              </div>
              <h2 className="mk-h2">The group decides what enters the ledger.</h2>
              <p className="mk-lead">
                One person not remembering an expense is normal. One person remembering it differently is how trips end
                badly. TripSync makes the group the source of truth.
              </p>
              <ul className="mk-check-list">
                <li>
                  <CheckCircle2 aria-hidden="true" /> Any member can log an expense; it stays pending until the majority
                  approves.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> A rejection always carries a reason, visible to everyone.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> Edits create a new version, so the previous amount is never
                  silently overwritten.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> Only approved expenses affect contributions, balances and
                  settlement.
                </li>
              </ul>
              <p className="mk-note" style={{ marginTop: 18 }}>
                Majority required: <strong>floor(n/2) + 1</strong> of the trip's members. For a group of four, that's
                three approvals.
              </p>
            </div>
            <div style={{ display: 'grid', placeItems: 'center' }}>
              <PhoneShot
                id="03-new-expense"
                alt="TripSync expense entry screen with amount, category, payer and participant options"
                sizes="(max-width: 900px) 62vw, 300px"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-split" style={{ alignItems: 'center' }}>
            <div style={{ display: 'grid', placeItems: 'center', order: 0 }}>
              <PhoneShot
                id="07-settlement"
                alt="TripSync settlement screen with minimised transfers between trip members"
                sizes="(max-width: 900px) 62vw, 300px"
              />
            </div>
            <div>
              <div className="mk-eyebrow" style={{ marginBottom: 16 }}>
                <Scale aria-hidden="true" /> Settlement
              </div>
              <h2 className="mk-h2">Fewer transfers. Less friction. Done.</h2>
              <p className="mk-lead">
                Splitting apps usually stop at “who owes whom”. TripSync goes one step further: it nets the debt graph
                and produces the smallest practical set of payments.
              </p>
              <ul className="mk-check-list">
                <li>
                  <CheckCircle2 aria-hidden="true" /> Net balance per member, recalculated from every approved expense.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> Debtors and creditors sorted largest-first to avoid rounding
                  leftovers.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> Every suggested payer's UPI handle is one tap away.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> Members who joined mid-trip are excluded from expenses created
                  before they arrived.
                </li>
              </ul>
              <Link className="mk-textlink" to="/#settlement-calculator" style={{ marginTop: 20 }}>
                Try the settlement logic yourself <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-section-head">
            <div className="mk-eyebrow" style={{ marginBottom: 16 }}>
              Honest comparison
            </div>
            <h2 className="mk-h2">What changes when the ledger is shared.</h2>
            <p className="mk-lead">
              No competitor names, no marketing sleight of hand. This is simply how the three common options behave on
              a group trip.
            </p>
          </div>

          <div className="mk-table-wrap">
            <table className="mk-table">
              <thead>
                <tr>
                  <th scope="col">On a real trip</th>
                  <th scope="col">TripSync</th>
                  <th scope="col">Shared spreadsheet</th>
                  <th scope="col">Typical split-bill app</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Group contribution pool</td>
                  <td className="yes">Built-in</td>
                  <td className="no">Manual formulas</td>
                  <td className="no">Usually bill-by-bill</td>
                </tr>
                <tr>
                  <td>Team approval before counting</td>
                  <td className="yes">Majority vote</td>
                  <td className="no">Whoever owns the sheet</td>
                  <td className="no">Not a workflow</td>
                </tr>
                <tr>
                  <td>Audit trail for edits</td>
                  <td className="yes">Timestamped</td>
                  <td className="no">Version history, if lucky</td>
                  <td className="no">Limited</td>
                </tr>
                <tr>
                  <td>Settlement in fewest transfers</td>
                  <td className="yes">Optimised</td>
                  <td className="no">Manual reasoning</td>
                  <td className="no">Simplified nets</td>
                </tr>
                <tr>
                  <td>Works offline</td>
                  <td className="yes">Queued + synced</td>
                  <td className="no">Depends on the sheet app</td>
                  <td className="no">Rarely</td>
                </tr>
                <tr>
                  <td>Cost to use</td>
                  <td className="yes">₹0</td>
                  <td className="no">Free, but hours of upkeep</td>
                  <td className="no">Often subscription</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mk-note" style={{ marginTop: 14 }}>
            <ShieldCheck aria-hidden="true" style={{ width: 14, height: 14, verticalAlign: '-2px', marginRight: 6 }} />
            TripSync is free with no ads. The Android APK and the web dashboard include the same core features.
          </p>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-split" style={{ alignItems: 'center' }}>
            <div>
              <div className="mk-eyebrow" style={{ marginBottom: 16 }}>
                <History aria-hidden="true" /> Trust & exports
              </div>
              <h2 className="mk-h2">When the trip ends, the record doesn't.</h2>
              <p className="mk-lead">
                Close the trip, export the ledger and settle up. Later, if anyone asks what happened to the money, the
                answer is already written down.
              </p>
              <ul className="mk-check-list">
                <li>
                  <CheckCircle2 aria-hidden="true" /> Activity feed for every create, edit, approval, rejection and
                  trip-end request.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> Excel export for reimbursement and accounting.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> PDF summary for the group chat that never believed the total.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> End-of-trip agreement by member vote, not one person's decision.
                </li>
              </ul>
            </div>
            <div style={{ display: 'grid', placeItems: 'center' }}>
              <PhoneShot
                id="01-activity"
                alt="TripSync activity feed with timestamped expense approvals and edits"
                sizes="(max-width: 900px) 62vw, 300px"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-section-head mk-section-head--center">
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              <Vote aria-hidden="true" /> Feature questions
            </div>
            <h2 className="mk-h2">Details worth knowing.</h2>
          </div>
          <FAQList limit={4} />
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-cta">
            <h2 className="mk-h2">See it with your own trip.</h2>
            <p>Install the APK or open the web dashboard. Create a trip, invite one person, and log the first expense.</p>
            <div className="mk-actions">
              <a className="mk-btn mk-btn--primary mk-btn--lg" href={APK.url} download="TripSync.apk">
                <Download aria-hidden="true" /> Download · {APK.mb} MB
              </a>
              <Link className="mk-btn mk-btn--secondary mk-btn--lg" to="/app/">
                <Wallet aria-hidden="true" /> Open web app
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
