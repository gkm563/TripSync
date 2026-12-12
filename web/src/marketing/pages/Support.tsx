import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bug,
  CheckCircle2,
  Download,
  Heart,
  Server,
  ShieldCheck,
  Smartphone,
  Star,
} from 'lucide-react';
import { useSeo } from '../../site/seo';
import { APK, site, support } from '../../site/config';
import { PageHero } from '../components/PageHero';
import { DonateCard } from '../components/DonateCard';
import { FAQList } from '../components/FAQList';
import { Github } from '../components/BrandIcons';

export const Support = () => {
  useSeo({ key: 'support' });

  return (
    <>
      <PageHero
        breadcrumb="Support"
        eyebrow={
          <>
            <Heart aria-hidden="true" /> Optional support
          </>
        }
        title={
          <>
            Free is the product. <span className="mk-grad">Tips are a thank-you.</span>
          </>
        }
        lead="TripSync has no ads, no subscriptions and no locked features. If you want to help cover the real costs of shipping it — starting with the one-time Google Play fee — there's a simple UPI tip below. If not, the app still works exactly the same."
      >
        <div className="mk-actions">
          <a className="mk-btn mk-btn--primary mk-btn--lg" href="#tip">
            <Heart aria-hidden="true" /> Leave an optional tip
          </a>
          <a className="mk-btn mk-btn--ghost-light mk-btn--lg" href={site.github} target="_blank" rel="noreferrer noopener">
            <Github aria-hidden="true" /> Help on GitHub instead
          </a>
        </div>
      </PageHero>

      <section className="mk-section" id="tip">
        <div className="mk-container">
          <div className="mk-section-head">
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              The tip jar
            </div>
            <h2 className="mk-h2">Pay what a settled trip was worth to you.</h2>
            <p className="mk-lead">
              ₹99 is a round of chai. ₹499 helps with the store listing. Any amount is genuinely optional, and nothing
              on this page changes based on whether you pay.
            </p>
          </div>
          <DonateCard />
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-section-head">
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              Where it goes
            </div>
            <h2 className="mk-h2">A short, honest cost sheet.</h2>
            <p className="mk-lead">
              This isn't a company with a burn rate. It's one developer with a Firebase project and a store fee. Here's
              the actual money involved.
            </p>
          </div>

          <div className="mk-split" style={{ alignItems: 'start' }}>
            <div className="mk-card mk-card--pad-lg">
              <div className="mk-icon mk-icon--rose">
                <Smartphone aria-hidden="true" />
              </div>
              <h3 className="mk-h3">The one real bill</h3>
              <p>
                Google Play charges a one-time developer registration fee of about $25 (roughly ₹2,100, depending on
                the exchange rate). It is the only mandatory cost between the working APK and a public Play Store
                listing.
              </p>
              <div className="mk-cost">
                <div className="mk-cost__row">
                  <span>Google Play developer fee</span>
                  <b>~₹2,100 one-time</b>
                </div>
                <div className="mk-cost__row">
                  <span>Android APK hosting</span>
                  <b>₹0 · GitHub Pages</b>
                </div>
                <div className="mk-cost__row">
                  <span>Marketing site hosting</span>
                  <b>₹0 · GitHub Pages</b>
                </div>
                <div className="mk-cost__row">
                  <span>Firebase auth + database</span>
                  <b>₹0 · free tier</b>
                </div>
                <div className="mk-cost__row">
                  <span>Ads, trackers, data brokers</span>
                  <b>None</b>
                </div>
              </div>
            </div>

            <div className="mk-card mk-card--pad-lg">
              <div className="mk-icon mk-icon--teal">
                <Server aria-hidden="true" />
              </div>
              <h3 className="mk-h3">What a tip never buys</h3>
              <ul className="mk-check-list">
                <li>
                  <CheckCircle2 aria-hidden="true" /> It doesn't unlock features. Everything is already free.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> It doesn't remove ads. There are no ads.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> It doesn't buy priority support or special access.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> It doesn't give access to your trips. There is no admin portal.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> It isn't refundable as a purchase — it's a voluntary thank-you.
                </li>
              </ul>
              <div className="mk-callout" style={{ marginTop: 18 }}>
                <strong>UPI ID</strong>
                <p className="mk-note" style={{ margin: '6px 0 0', wordBreak: 'break-all' }}>
                  <span className="mk-code">{support.upiId}</span> · {support.payeeName}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-section-head mk-section-head--center">
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              Better than money
            </div>
            <h2 className="mk-h2">Three ways to help that cost ₹0.</h2>
            <p className="mk-lead">
              Honestly, these are more useful than a tip. A bug report from a real trip is worth more than a coffee.
            </p>
          </div>

          <div className="mk-grid mk-grid--3">
            <div className="mk-card mk-card--hover">
              <div className="mk-icon mk-icon--amber">
                <Bug aria-hidden="true" />
              </div>
              <h3 className="mk-h4">Break it on a real trip</h3>
              <p>
                Use TripSync with your group and report what felt wrong, confusing or slow. Open an issue with the steps
                and I'll fix it.
              </p>
              <a className="mk-textlink" href={site.issues} target="_blank" rel="noreferrer noopener" style={{ marginTop: 14 }}>
                Open an issue <ArrowRight aria-hidden="true" />
              </a>
            </div>
            <div className="mk-card mk-card--hover">
              <div className="mk-icon mk-icon--teal">
                <Star aria-hidden="true" />
              </div>
              <h3 className="mk-h4">Share it with one group</h3>
              <p>
                Not a campaign — just the next trip group that's about to start a spreadsheet. One link is enough.
              </p>
              <Link className="mk-textlink" to="/download/" style={{ marginTop: 14 }}>
                Get the download link <ArrowRight aria-hidden="true" />
              </Link>
            </div>
            <div className="mk-card mk-card--hover">
              <div className="mk-icon">
                <Github aria-hidden="true" />
              </div>
              <h3 className="mk-h4">Read or star the code</h3>
              <p>
                The repository is public under the MIT licence. Code review, issues and pull requests are all welcome.
              </p>
              <a className="mk-textlink" href={site.github} target="_blank" rel="noreferrer noopener" style={{ marginTop: 14 }}>
                View on GitHub <ArrowRight aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-section-head mk-section-head--center">
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              <ShieldCheck aria-hidden="true" /> Support questions
            </div>
            <h2 className="mk-h2">No pressure, no tricks.</h2>
          </div>
          <FAQList />
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-cta">
            <h2 className="mk-h2">Use the app first. Decide later.</h2>
            <p>
              Download TripSync, run one real trip, and see whether it earned anything. The tip jar isn't going
              anywhere.
            </p>
            <div className="mk-actions">
              <a className="mk-btn mk-btn--primary mk-btn--lg" href={APK.url} download="TripSync.apk">
                <Download aria-hidden="true" /> Download · {APK.mb} MB
              </a>
              <Link className="mk-btn mk-btn--secondary mk-btn--lg" to="/contact/">
                Send feedback instead <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
