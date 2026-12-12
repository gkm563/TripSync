import { Link } from 'react-router-dom';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { useSeo } from '../../site/seo';
import { site } from '../../site/config';
import { PageHero } from '../components/PageHero';

export const Privacy = () => {
  useSeo({ key: 'privacy' });

  return (
    <>
      <PageHero
        breadcrumb="Privacy"
        eyebrow={
          <>
            <ShieldCheck aria-hidden="true" /> Privacy policy
          </>
        }
        title="Your trip is not my business."
        lead="TripSync has no admin portal, no ad trackers and no data resale. This page explains exactly what is stored, who can see it, and how to remove it."
      />

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-prose">
            <div className="mk-meta">
              <span>
                <ShieldCheck aria-hidden="true" /> Effective 10 December 2026
              </span>
              <span>Last updated 10 December 2026</span>
              <span>Applies to the Android app and web dashboard</span>
            </div>

            <p>
              TripSync is operated by {site.legalName}, developed and maintained by Gautam Kumar Maurya ("I", "me").
              This policy covers the Android application, the web dashboard at <Link to="/app/">/app</Link> and this
              marketing website. It is written to be read, not to hide behind legal padding.
            </p>

            <div className="mk-callout">
              <strong>The short version</strong>
              <p style={{ margin: '6px 0 0' }}>
                There is no admin portal. Trip data is visible only to signed-in members of that trip. I do not run ad
                networks or sell data. Account and trip data live in Google Firebase. You can ask for deletion at any
                time by emailing {site.email}.
              </p>
            </div>

            <h2>1. What TripSync collects</h2>
            <p>Only what is needed to run a shared trip ledger:</p>
            <ul>
              <li>
                <strong>Account details</strong> — your name, email address and profile photo URL. With Google sign-in,
                these come from your Google account. With email sign-in, Firebase stores your email and an encrypted
                credential; I never see your password.
              </li>
              <li>
                <strong>Trip content</strong> — trip name, dates, description, member list, membership join times,
                expenses, amounts, categories, payers, participants, notes, votes, rejection reasons and the activity
                log.
              </li>
              <li>
                <strong>Optional profile data</strong> — a UPI ID and a short bio if you choose to add them. The UPI ID
                is shown to members of your trips so they can settle up.
              </li>
              <li>
                <strong>Device messaging token</strong> — a Firebase Cloud Messaging token used to deliver trip
                notifications to your device.
              </li>
              <li>
                <strong>Basic technical data</strong> — authentication events and error logs handled by Firebase to keep
                the service working and secure.
              </li>
            </ul>

            <h2>2. What TripSync does not collect</h2>
            <ul>
              <li>No advertising identifiers, ad SDKs or behavioural tracking pixels.</li>
              <li>No access to your contacts, SMS, call logs, photos or precise location.</li>
              <li>No bank account numbers, card numbers or UPI PINs. Payments happen inside your UPI app, not inside TripSync.</li>
              <li>No browsing history from other apps or sites.</li>
            </ul>

            <h2>3. Who can see your data</h2>
            <p>
              Trip data is scoped by trip membership. Firestore security rules only allow a signed-in member of a trip
              to read or write that trip's records. Members who join later can only see items created after they
              joined.
            </p>
            <p>
              <strong>There is no admin portal.</strong> No dashboard exists that lists user trips or exposes trip
              content. I do not browse user trips. As the operator of the Firebase project, infrastructure-level access
              exists to run and secure the service — for example, investigating a bug you explicitly report. It is not
              used to read trip content recreationally, and it is not sold or shared.
            </p>

            <h2>4. Where data is stored</h2>
            <p>
              Authentication, database and messaging services are provided by Google Firebase (Google LLC). Data may be
              processed on Google infrastructure outside India, subject to Google's security and data-processing terms.
              This marketing site and the APK are hosted on GitHub Pages (GitHub, Inc.). The site itself has no
              server-side database and does not receive your trip data.
            </p>

            <h2>5. Payments and tips</h2>
            <p>
              TripSync is free. Optional tips are made through UPI directly to the developer's UPI handle. TripSync does
              not process, see or store your payment credentials, UPI PIN or transaction history. Your UPI app and bank
              handle the payment under their own terms.
            </p>

            <h2>6. Cookies and local storage</h2>
            <p>
              This website stores your theme preference (light or dark) in your browser's local storage. The web
              dashboard uses Firebase authentication storage to keep you signed in. There are no advertising cookies
              and no third-party analytics cookies on this site.
            </p>

            <h2>7. Data retention and deletion</h2>
            <p>
              Account and trip data are kept while your account exists and the trip is active. To delete your account
              and personal profile data, email {site.email} from the address linked to your account. I will confirm and
              action the request within a reasonable period, normally within 30 days.
            </p>
            <p>
              Some trip records may be retained after account deletion where necessary to preserve the ledger integrity
              of other members (for example, an expense you paid for that the group still needs to settle). In that
              case, personal identifiers are removed or minimised. Backup copies may persist for a short period before
              rotating out.
            </p>

            <h2>8. Your rights</h2>
            <p>
              Subject to applicable law, including India's Digital Personal Data Protection Act, 2023, you may request:
              access to your personal data, correction of inaccurate data, deletion of your data, withdrawal of consent
              for optional processing, and a grievance review. Send requests to {site.email}. You can also stop using
              the service and delete the app at any time.
            </p>

            <h2>9. Children and young users</h2>
            <p>
              TripSync is not directed to children under 13. If you are between 13 and 18, use the app only with the
              consent and involvement of a parent or guardian. If I learn that data from a child under 13 has been
              collected, I will delete it.
            </p>

            <h2>10. Security</h2>
            <p>
              Data is transmitted over HTTPS. Access is controlled by Firebase Authentication and Firestore rules. The
              Android build is signed, and the SHA-256 fingerprint is published on the{' '}
              <Link to="/download/">download page</Link>. No system is perfectly secure; if you discover a
              vulnerability, please report it privately to {site.email} rather than posting it publicly.
            </p>

            <h2>11. Changes to this policy</h2>
            <p>
              If this policy changes materially, the effective date above will be updated and a note will appear in the{' '}
              <Link to="/changelog/">changelog</Link>. Continued use after a change means you accept the updated
              policy.
            </p>

            <h2>12. Contact and grievance officer</h2>
            <p>
              Data controller and grievance contact: Gautam Kumar Maurya, {site.legalName}. Email:{' '}
              <a href={`mailto:${site.email}`}>{site.email}</a>. Postal address available on request. I aim to respond
              to privacy requests within 30 days.
            </p>

            <div className="mk-callout">
              <strong>
                <Lock aria-hidden="true" style={{ width: 15, height: 15, verticalAlign: '-2px', marginRight: 6 }} />
                One more time, plainly
              </strong>
              <p style={{ margin: '6px 0 0' }}>
                No admin portal. No ads. No data sales. Trip members see the trip; nobody else does. Questions?{' '}
                <a href={`mailto:${site.email}`}>
                  <Mail aria-hidden="true" style={{ width: 14, height: 14, verticalAlign: '-2px', marginRight: 4 }} />
                  Email me
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
