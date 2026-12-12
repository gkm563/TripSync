import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download as DownloadIcon,
  FileCheck2,
  Fingerprint,
  Monitor,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useSeo } from '../../site/seo';
import { APK, site } from '../../site/config';
import { PageHero } from '../components/PageHero';
import { DonateCard } from '../components/DonateCard';
import { FAQList } from '../components/FAQList';

export const Download = () => {
  useSeo({ key: 'download' });

  return (
    <>
      <PageHero
        breadcrumb="Download"
        eyebrow={
          <>
            <Smartphone aria-hidden="true" /> Android {APK.minAndroid}+ · v{APK.version}
          </>
        }
        title={
          <>
            Install TripSync in <span className="mk-grad">under a minute.</span>
          </>
        }
        lead="A signed APK, a direct download, and no store account required while the Play Store listing is being prepared. The web dashboard is available too if you're on a laptop."
      >
        <div className="mk-actions">
          <a className="mk-btn mk-btn--primary mk-btn--lg" href={APK.url} download="TripSync.apk">
            <DownloadIcon aria-hidden="true" /> Download APK · {APK.mb} MB
          </a>
          <Link className="mk-btn mk-btn--ghost-light mk-btn--lg" to="/app/">
            <Monitor aria-hidden="true" /> Use the web app instead
          </Link>
        </div>
      </PageHero>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-download">
            <div className="mk-download__card">
              <div className="mk-download__head">
                <div className="mk-download__icon">
                  <DownloadIcon aria-hidden="true" />
                </div>
                <h2 className="mk-h3">TripSync for Android</h2>
                <p className="mk-note" style={{ marginTop: 6 }}>
                  Signed release build · version {APK.version} · direct install
                </p>
                <div className="mk-actions" style={{ marginTop: 18 }}>
                  <a className="mk-btn mk-btn--primary mk-btn--block" href={APK.url} download="TripSync.apk">
                    <DownloadIcon aria-hidden="true" /> Download · {APK.mb} MB
                  </a>
                </div>
              </div>

              <div className="mk-download__facts">
                <div className="mk-fact">
                  <span>Version</span>
                  <b>{APK.version}</b>
                </div>
                <div className="mk-fact">
                  <span>File size</span>
                  <b>{APK.mb} MB</b>
                </div>
                <div className="mk-fact">
                  <span>Last updated</span>
                  <b>{APK.updated}</b>
                </div>
                <div className="mk-fact">
                  <span>Minimum Android</span>
                  <b>Android {APK.minAndroid} (Oreo)</b>
                </div>
                <div className="mk-fact">
                  <span>License</span>
                  <b>MIT · free to use</b>
                </div>
                <div className="mk-fact">
                  <span>Signature</span>
                  <b>Signed testing build</b>
                </div>
                <div className="mk-fact">
                  <span>SHA-256</span>
                  <b className="mk-code">{APK.sha256}</b>
                </div>
              </div>

              <div className="mk-download__body">
                <p className="mk-note">
                  <ShieldCheck aria-hidden="true" style={{ width: 14, height: 14, verticalAlign: '-2px', marginRight: 5 }} />
                  The APK is hosted on this site and on the GitHub repository. You can compare the SHA-256 fingerprint
                  after downloading to confirm the file is intact.
                </p>
                <p className="mk-note" style={{ marginTop: 10 }}>
                  <Fingerprint aria-hidden="true" style={{ width: 14, height: 14, verticalAlign: '-2px', marginRight: 5 }} />
                  Windows: <span className="mk-code">Get-FileHash .\TripSync.apk -Algorithm SHA256</span>
                  <br />
                  macOS/Linux: <span className="mk-code">shasum -a 256 TripSync.apk</span>
                </p>
              </div>
            </div>

            <div>
              <div className="mk-card mk-card--pad-lg">
                <div className="mk-icon mk-icon--teal">
                  <FileCheck2 aria-hidden="true" />
                </div>
                <h2 className="mk-h3">Before you install</h2>
                <ul className="mk-check-list">
                  <li>
                    <CheckCircle2 aria-hidden="true" /> An Android phone on Android {APK.minAndroid} or newer.
                  </li>
                  <li>
                    <CheckCircle2 aria-hidden="true" /> About {APK.mb} MB of free storage for the download and install.
                  </li>
                  <li>
                    <CheckCircle2 aria-hidden="true" /> A Google or email account for the shared trip ledger.
                  </li>
                  <li>
                    <CheckCircle2 aria-hidden="true" /> Permission to install apps from your browser or file manager.
                    Android will ask once.
                  </li>
                </ul>
                <div className="mk-callout" style={{ marginTop: 18 }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <AlertTriangle aria-hidden="true" style={{ width: 15, height: 15, color: 'var(--mk-amber)' }} />
                    Not on the Play Store yet
                  </strong>
                  <p className="mk-note" style={{ marginTop: 6, marginBottom: 0 }}>
                    This is a signed direct-install build while the paid Play Store listing is being funded. It is the
                    same app, minus the store review badge.
                  </p>
                </div>
              </div>

              <div className="mk-card mk-card--pad-lg" style={{ marginTop: 18 }}>
                <div className="mk-icon mk-icon--sky">
                  <Monitor aria-hidden="true" />
                </div>
                <h2 className="mk-h4">Laptop? Use the dashboard.</h2>
                <p>
                  The web app supports trip creation, shared expenses, approvals, analytics, exports and settlement.
                  Mobile remains the fully featured primary experience.
                </p>
                <Link className="mk-textlink" to="/app/" style={{ marginTop: 12 }}>
                  Open the web dashboard <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-section-head mk-section-head--center">
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              Install and sign in
            </div>
            <h2 className="mk-h2">Three steps. Then create a trip.</h2>
          </div>

          <div className="mk-steps">
            <div className="mk-step">
              <div className="mk-step__num">1</div>
              <h3 className="mk-h4">Download the APK</h3>
              <p>
                Tap the download button. When the browser warns about the file type, keep it — Android treats direct
                APKs as downloads, not store installs.
              </p>
            </div>
            <div className="mk-step">
              <div className="mk-step__num">2</div>
              <h3 className="mk-h4">Allow the install once</h3>
              <p>
                Open the downloaded file and allow installs from your browser or file manager when Android asks. This
                permission is per-source and can be revoked afterwards.
              </p>
            </div>
            <div className="mk-step">
              <div className="mk-step__num">3</div>
              <h3 className="mk-h4">Sign in and start the ledger</h3>
              <p>
                Use Google or email, create a trip, invite the group and log the first expense. The web dashboard uses
                the same account and data.
              </p>
            </div>
          </div>

          <div className="mk-callout" style={{ maxWidth: 820, margin: '28px auto 0' }}>
            <strong>Reset a password or verify an email?</strong>
            <p className="mk-note" style={{ margin: '6px 0 0' }}>
              Use the links on the web sign-in screen at{' '}
              <Link to="/app/" style={{ color: 'var(--mk-indigo)', fontWeight: 600 }}>
                /app
              </Link>
              . Firebase sends the recovery link to your registered email.
            </p>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-section-head">
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              Optional, after you've installed
            </div>
            <h2 className="mk-h2">The app is yours free. This stays optional.</h2>
            <p className="mk-lead">
              Downloading and using TripSync costs nothing and never will. If the ledger saved you an awkward
              settlement, there's a tip jar below. If not, close this tab and enjoy the trip.
            </p>
          </div>
          <DonateCard />
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-section-head mk-section-head--center">
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              Install questions
            </div>
            <h2 className="mk-h2">Before you tap install.</h2>
          </div>
          <FAQList />
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-cta">
            <h2 className="mk-h2">The group chat can wait.</h2>
            <p>
              Download the ledger, create the trip, and let the approvals do the arguing. Questions go straight to{' '}
              <a href={`mailto:${site.email}`} style={{ color: '#5eead4', fontWeight: 700 }}>
                {site.email}
              </a>
              .
            </p>
            <div className="mk-actions">
              <a className="mk-btn mk-btn--primary mk-btn--lg" href={APK.url} download="TripSync.apk">
                <DownloadIcon aria-hidden="true" /> Download · {APK.mb} MB
              </a>
              <Link className="mk-btn mk-btn--secondary mk-btn--lg" to="/contact/">
                Get help <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
