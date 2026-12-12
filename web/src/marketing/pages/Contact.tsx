import {
  ArrowRight,
  Bug,
  CheckCircle2,
  Lock,
  Mail,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { useSeo } from '../../site/seo';
import { APK, site } from '../../site/config';
import { PageHero } from '../components/PageHero';
import { Github } from '../components/BrandIcons';

const channels = [
  {
    icon: Mail,
    tone: '',
    title: 'Email the developer',
    body: 'Best for account help, data deletion, privacy questions, partnerships or anything that does not fit an issue tracker. It goes straight to one inbox.',
    action: `mailto:${site.email}`,
    actionLabel: site.email,
    external: false,
  },
  {
    icon: Bug,
    tone: 'mk-icon--amber',
    title: 'Report a bug on GitHub',
    body: 'Best for reproducible bugs and feature proposals. Public issues help other users search for the same problem, and the fix is visible when it ships.',
    action: site.issues,
    actionLabel: 'Open an issue',
    external: true,
  },
  {
    icon: Lock,
    tone: 'mk-icon--rose',
    title: 'Privacy or security request',
    body: 'For data access, correction or deletion, or to report a vulnerability privately, use email with “Privacy” or “Security” in the subject.',
    action: `mailto:${site.email}?subject=Privacy%20request%20%E2%80%94%20TripSync`,
    actionLabel: 'Send a private request',
    external: false,
  },
];

export const Contact = () => {
  useSeo({ key: 'contact' });

  return (
    <>
      <PageHero
        breadcrumb="Contact"
        eyebrow={
          <>
            <MessageSquare aria-hidden="true" /> Contact
          </>
        }
        title="One developer. One inbox. No ticket maze."
        lead="TripSync is built and supported by one person, so there is no support tier, chatbot or ticket queue. Email reaches me directly, and GitHub is the right place for reproducible bugs."
      >
        <div className="mk-actions">
          <a className="mk-btn mk-btn--primary mk-btn--lg" href={`mailto:${site.email}`}>
            <Mail aria-hidden="true" /> {site.email}
          </a>
          <a className="mk-btn mk-btn--ghost-light mk-btn--lg" href={site.github} target="_blank" rel="noreferrer noopener">
            <Github aria-hidden="true" /> GitHub repository
          </a>
        </div>
      </PageHero>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-grid mk-grid--3">
            {channels.map((channel) => {
              const Icon = channel.icon;
              return (
                <div className="mk-card mk-card--hover" key={channel.title}>
                  <div className={`mk-icon ${channel.tone}`.trim()}>
                    <Icon aria-hidden="true" />
                  </div>
                  <h2 className="mk-h4">{channel.title}</h2>
                  <p>{channel.body}</p>
                  <a
                    className="mk-textlink"
                    href={channel.action}
                    {...(channel.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                    style={{ marginTop: 15 }}
                  >
                    {channel.actionLabel} <ArrowRight aria-hidden="true" />
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--alt">
        <div className="mk-container">
          <div className="mk-split" style={{ alignItems: 'start' }}>
            <div className="mk-panel">
              <div className="mk-panel__label">
                <CheckCircle2 aria-hidden="true" /> Make it fixable
              </div>
              <h2 className="mk-h3">A good bug report saves a week.</h2>
              <p className="mk-note" style={{ marginTop: 8 }}>
                For anything reproducible, include:
              </p>
              <ul className="mk-check-list">
                <li>
                  <CheckCircle2 aria-hidden="true" /> What you expected and what actually happened.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> App version ({APK.version}) and Android version.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> The exact steps, in order, that reproduce it.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> A screenshot if it does not expose other people's data.
                </li>
                <li>
                  <CheckCircle2 aria-hidden="true" /> Whether it happens on the Android app, the web dashboard, or both.
                </li>
              </ul>
            </div>

            <div className="mk-panel mk-panel--bad">
              <div className="mk-panel__label">
                <ShieldCheck aria-hidden="true" /> Keep it safe
              </div>
              <h2 className="mk-h3">Never send secrets.</h2>
              <p className="mk-note" style={{ marginTop: 8 }}>
                I will never ask for any of the following, and you should never send them:
              </p>
              <ul className="mk-check-list" style={{ color: 'var(--mk-ink-2)' }}>
                <li>
                  <ShieldCheck aria-hidden="true" /> Your password or a password-reset code.
                </li>
                <li>
                  <ShieldCheck aria-hidden="true" /> A UPI PIN, OTP, card number or CVV.
                </li>
                <li>
                  <ShieldCheck aria-hidden="true" /> Your Firebase ID token or full browser storage dump.
                </li>
              </ul>
              <p className="mk-note" style={{ marginTop: 14 }}>
                For account deletion, email from the address linked to your TripSync account so ownership can be
                confirmed.
              </p>
            </div>
          </div>

          <div className="mk-callout" style={{ maxWidth: 820, margin: '24px auto 0', textAlign: 'center' }}>
            <strong>What to expect</strong>
            <p className="mk-note" style={{ margin: '6px 0 0' }}>
              I read everything, usually within 2–3 days. This is a free, solo-maintained project, so complex requests
              may take longer. Security and data-deletion requests are prioritised.
            </p>
          </div>
        </div>
      </section>

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-cta">
            <h2 className="mk-h2">Found something? Say so.</h2>
            <p>Honest bug reports are how a solo project gets better. Email me or open an issue — both reach the same person.</p>
            <div className="mk-actions">
              <a className="mk-btn mk-btn--primary mk-btn--lg" href={`mailto:${site.email}`}>
                <Mail aria-hidden="true" /> Email the developer
              </a>
              <a className="mk-btn mk-btn--secondary mk-btn--lg" href={site.issues} target="_blank" rel="noreferrer noopener">
                <Bug aria-hidden="true" /> Open an issue
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
