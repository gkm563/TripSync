import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Database,
  Download,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useSeo } from '../../site/seo';
import { APK, credits, developer, journey, site } from '../../site/config';
import { PageHero } from '../components/PageHero';
import { CreditsGrid } from '../components/CreditsGrid';
import { Github, Linkedin } from '../components/BrandIcons';

const stack = [
  { name: 'React Native + Expo', note: 'Android app, SDK 54', icon: Smartphone },
  { name: 'TypeScript', note: 'End to end, app and web', icon: Code2 },
  { name: 'Firebase', note: 'Auth, Firestore, messaging', icon: Database },
  { name: 'Zustand', note: 'Local state and sync queue', icon: Server },
  { name: 'React + Vite', note: 'Web dashboard', icon: Code2 },
  { name: 'GitHub Pages', note: 'This site and APK hosting', icon: Github },
];

export const Developers = () => {
  useSeo({ key: 'developers' });

  return (
    <>
      <PageHero
        breadcrumb="Developers"
        eyebrow={
          <>
            <Sparkles aria-hidden="true" /> The maker
          </>
        }
        title={
          <>
            Built from scratch. <span className="mk-grad">At night. On real trips.</span>
          </>
        }
        lead="TripSync is a solo-built product: Android app, web dashboard, settlement engine, this site and the release pipeline. No agency, no team of fifty, no growth hacks. Just a problem worth fixing."
      >
        <div className="mk-actions">
          <a className="mk-btn mk-btn--primary" href={site.githubUser} target="_blank" rel="noreferrer noopener">
            <Github aria-hidden="true" /> GitHub profile
          </a>
          <a className="mk-btn mk-btn--ghost-light" href={`mailto:${site.email}`}>
            <Mail aria-hidden="true" /> Email the developer
          </a>
        </div>
      </PageHero>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-split" style={{ alignItems: 'center' }}>
            <div className="mk-panel" style={{ display: 'grid', gap: 20, justifyItems: 'center', textAlign: 'center' }}>
              <img
                className="mk-dev-photo"
                src={developer.photo}
                alt={`${developer.name}, creator of TripSync`}
                width={320}
                height={320}
                loading="lazy"
                decoding="async"
              />
              <div>
                <h2 className="mk-h3">{developer.name}</h2>
                <p className="mk-note" style={{ marginTop: 4 }}>
                  {developer.role}
                </p>
              </div>
              <div className="mk-chip-row" style={{ justifyContent: 'center' }}>
                <span className="mk-chip">
                  <MapPin aria-hidden="true" /> Varanasi, India
                </span>
                <span className="mk-chip">
                  <GraduationCap aria-hidden="true" /> IIT (BHU) Varanasi
                </span>
                <span className="mk-chip">
                  <ShieldCheck aria-hidden="true" /> Cyber-security
                </span>
              </div>
              <div className="mk-actions" style={{ justifyContent: 'center' }}>
                <a className="mk-btn mk-btn--secondary mk-btn--sm" href={site.githubUser} target="_blank" rel="noreferrer noopener">
                  <Github aria-hidden="true" /> gkm563
                </a>
                <a className="mk-btn mk-btn--ghost mk-btn--sm" href={site.linkedin} target="_blank" rel="noreferrer noopener">
                  <Linkedin aria-hidden="true" /> LinkedIn
                </a>
                <a className="mk-btn mk-btn--ghost mk-btn--sm" href={site.portfolio} target="_blank" rel="noreferrer noopener">
                  <ArrowUpRight aria-hidden="true" /> Portfolio
                </a>
              </div>
            </div>

            <div>
              <div className="mk-eyebrow" style={{ marginBottom: 16 }}>
                The short version
              </div>
              <h2 className="mk-h2">I kept watching groups lose money to memory.</h2>
              <p className="mk-lead">
                Every trip had the same ending: a group chat full of receipts, one person who paid more than they
                remember, and a settlement conversation that took longer than the trip. Existing apps wanted to split
                bills one by one, or charged a subscription for the basics.
              </p>
              <p className="mk-lead" style={{ marginTop: 14 }}>
                So I built the ledger I wanted: contributions into a group pool, expenses approved by the group, and a
                settlement that ends in the fewest possible transfers. Then I used it on real trips until it stopped
                embarrassing me.
              </p>
              <p className="mk-note" style={{ marginTop: 16 }}>{developer.bio}</p>
              <div className="mk-actions" style={{ marginTop: 22 }}>
                <Link className="mk-btn mk-btn--secondary" to="/changelog/">
                  Read the changelog <ArrowRight aria-hidden="true" />
                </Link>
                <a className="mk-btn mk-btn--ghost" href={site.github} target="_blank" rel="noreferrer noopener">
                  <Github aria-hidden="true" /> Inspect the source
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-section-head">
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              The build
            </div>
            <h2 className="mk-h2">Ten months, four phases, zero shortcuts.</h2>
            <p className="mk-lead">
              The honest timeline: research, building, field testing, and now the slow, unglamorous work of shipping.
            </p>
          </div>
          <div className="mk-timeline" style={{ maxWidth: 760 }}>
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
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-section-head mk-section-head--center">
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              The small team
            </div>
            <h2 className="mk-h2">Credit where the logic and testing happened.</h2>
            <p className="mk-lead">
              The app is solo-built, but it wasn't tested in a vacuum. These are the people who pressure-tested the
              logic and took it on real trips.
            </p>
          </div>
          <CreditsGrid />
          <p className="mk-note" style={{ textAlign: 'center', maxWidth: 640, margin: '24px auto 0' }}>
            Roles reflect the actual work: {credits[0].name} wrote the app, {credits[1].name} helped with the logic,{' '}
            {credits[2].name} and {credits[3].name} ran QA and field testing during the internship and hackathons.
          </p>
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-section-head">
            <div className="mk-eyebrow" style={{ marginBottom: 14 }}>
              Under the hood
            </div>
            <h2 className="mk-h2">A deliberately boring stack.</h2>
            <p className="mk-lead">
              Boring here is a compliment. Every piece is chosen because it survives real usage without a team to
              babysit it.
            </p>
          </div>
          <div className="mk-grid mk-grid--3">
            {stack.map((item) => {
              const Icon = item.icon;
              return (
                <div className="mk-card" key={item.name}>
                  <div className="mk-icon mk-icon--teal">
                    <Icon aria-hidden="true" />
                  </div>
                  <h3 className="mk-h4">{item.name}</h3>
                  <p>{item.note}</p>
                </div>
              );
            })}
          </div>
          <div className="mk-callout" style={{ marginTop: 22 }}>
            <strong>Why no admin portal?</strong>
            <p className="mk-note" style={{ margin: '6px 0 0' }}>
              Because there shouldn't be one. Trip data is scoped to trip membership in Firestore. The developer has no
              back-office view of user trips, and adding one would create exactly the kind of target I don't want on
              this project.
            </p>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-pledge">
            <div className="mk-eyebrow" style={{ marginBottom: 16, background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.16)', color: '#c7d2fe' }}>
              <Lock aria-hidden="true" /> Principles
            </div>
            <h2 className="mk-h2">What I won't do with TripSync.</h2>
            <p className="mk-lead">
              These aren't aspirations. They're constraints I've designed around, even when the easy version would have
              shipped faster.
            </p>
            <div className="mk-pledge__grid">
              <div className="mk-pledge__item">
                <Lock aria-hidden="true" />
                <h3 className="mk-h4">No admin portal</h3>
                <p>No developer dashboard, no “view any trip”, no hidden back door.</p>
              </div>
              <div className="mk-pledge__item">
                <ShieldCheck aria-hidden="true" />
                <h3 className="mk-h4">No ads or trackers</h3>
                <p>No ad SDKs, no analytics pixels, no resale of trip data. Ever.</p>
              </div>
              <div className="mk-pledge__item">
                <Github aria-hidden="true" />
                <h3 className="mk-h4">No closed core</h3>
                <p>The code is MIT licensed. If I disappear, the ledger keeps working.</p>
              </div>
            </div>
            <div className="mk-actions" style={{ marginTop: 26 }}>
              <a className="mk-btn mk-btn--secondary" href={`mailto:${site.email}`}>
                <Mail aria-hidden="true" /> {site.email}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-cta">
            <h2 className="mk-h2">The best review is a real trip.</h2>
            <p>Install it, use it with your group, and tell me what breaks. That's the whole feedback loop.</p>
            <div className="mk-actions">
              <a className="mk-btn mk-btn--primary mk-btn--lg" href={APK.url} download="TripSync.apk">
                <Download aria-hidden="true" /> Download · {APK.mb} MB
              </a>
              <Link className="mk-btn mk-btn--secondary mk-btn--lg" to="/contact/">
                Send feedback <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
