import { Link } from 'react-router-dom';
import { Scale, ShieldCheck } from 'lucide-react';
import { useSeo } from '../../site/seo';
import { site } from '../../site/config';
import { PageHero } from '../components/PageHero';

export const Terms = () => {
  useSeo({ key: 'terms' });

  return (
    <>
      <PageHero
        breadcrumb="Terms"
        eyebrow={
          <>
            <Scale aria-hidden="true" /> Terms of use
          </>
        }
        title="Plain terms for a free tool."
        lead="TripSync is provided as-is, free of charge, under the MIT licence. These terms cover acceptable use, the limits of the service and how optional tips work."
      />

      <section className="mk-section">
        <div className="mk-container">
          <div className="mk-prose">
            <div className="mk-meta">
              <span>
                <ShieldCheck aria-hidden="true" /> Effective 10 December 2026
              </span>
              <span>Last updated 10 December 2026</span>
            </div>

            <p>
              These terms govern your use of the TripSync Android application, the web dashboard and this website,
              operated by {site.legalName} and developed by Gautam Kumar Maurya. By using TripSync, you agree to these
              terms. If you do not agree, do not use the service.
            </p>

            <h2>1. What TripSync is</h2>
            <p>
              TripSync is a free group expense ledger. It lets trip members record contributions, log expenses, approve
              or reject them by majority vote, view analytics, export records and calculate settlement suggestions. It
              is a record-keeping and arithmetic tool, not a bank, wallet, payment processor or financial adviser.
            </p>

            <h2>2. Accounts</h2>
            <ul>
              <li>You need a Google or email account to use the shared ledger.</li>
              <li>You are responsible for activity performed through your account and for keeping your credentials secure.</li>
              <li>Provide accurate information and do not impersonate another person.</li>
              <li>You must be at least 13 years old. If you are under 18, use TripSync with parent or guardian consent.</li>
            </ul>

            <h2>3. Acceptable use</h2>
            <p>You agree not to:</p>
            <ul>
              <li>Use TripSync for unlawful, fraudulent or harassing activity.</li>
              <li>Attempt to access trips you are not a member of, or probe, scan or breach the service's security.</li>
              <li>Upload malicious code, spam or content that infringes someone else's rights.</li>
              <li>Interfere with the service, overload it, or scrape data at scale.</li>
              <li>Misrepresent expenses or votes to deceive other trip members.</li>
            </ul>

            <h2>4. Trip content is user-generated</h2>
            <p>
              Expenses, votes, notes and settlements are entered by trip members. I do not verify them. Disputes about
              who paid what are between the members of that trip. The settlement screen is a suggestion based on the
              data your group entered; it is not an instruction to transfer money and it does not move money itself.
            </p>

            <h2>5. No financial or legal advice</h2>
            <p>
              TripSync does not provide financial, tax, accounting or legal advice. Export files and settlement
              summaries are for your own records. Consult a qualified professional for formal reimbursement or tax
              treatment.
            </p>

            <h2>6. Free service and optional tips</h2>
            <ul>
              <li>TripSync is free. There are no subscriptions, ads or paid tiers.</li>
              <li>
                Tips are voluntary, non-refundable contributions made directly through UPI. They do not purchase
                features, priority support, data access or any ownership interest.
              </li>
              <li>Tips do not create an obligation to provide any particular future feature or release.</li>
            </ul>

            <h2>7. Open-source licence</h2>
            <p>
              The TripSync source code is released under the MIT License. You may use, copy, modify and distribute the
              code subject to that licence. The TripSync name, logo and this website's copy are not granted for
              misleading or endorsement purposes. Third-party libraries remain under their own licences.
            </p>

            <h2>8. Availability and changes</h2>
            <p>
              The service is provided on an “as is” and “as available” basis. Features may change, be suspended or be
              discontinued. I aim to keep data intact and give reasonable notice of material changes, but uptime is not
              guaranteed. Firebase outages, Android OS changes and hosting issues are outside my control.
            </p>

            <h2>9. Disclaimer of warranties</h2>
            <p>
              To the maximum extent permitted by law, TripSync is provided without warranties of any kind, express or
              implied, including merchantability, fitness for a particular purpose, accuracy and non-infringement. The
              settlement calculations depend entirely on the data entered by your group.
            </p>

            <h2>10. Limitation of liability</h2>
            <p>
              To the maximum extent permitted by law, the developer is not liable for any indirect, incidental, special,
              consequential or punitive damages, or for any loss of money, data, profits or goodwill arising from your
              use of TripSync. Where liability cannot be excluded, total liability is limited to the amount you paid
              for the service, which is ₹0 (tips excluded).
            </p>

            <h2>11. Termination</h2>
            <p>
              You may stop using TripSync at any time. I may suspend or terminate access for abuse, security risk or
              violation of these terms. On termination, data handling follows the{' '}
              <Link to="/privacy/">privacy policy</Link>.
            </p>

            <h2>12. Governing law</h2>
            <p>
              These terms are governed by the laws of India. Subject to applicable consumer protections, disputes are
              subject to the courts of Varanasi, Uttar Pradesh.
            </p>

            <h2>13. Changes to these terms</h2>
            <p>
              Updates will be posted on this page with a revised effective date. Material changes will be noted in the{' '}
              <Link to="/changelog/">changelog</Link>. Continued use after an update means you accept the revised terms.
            </p>

            <h2>14. Contact</h2>
            <p>
              Questions about these terms: <a href={`mailto:${site.email}`}>{site.email}</a>. For data requests, see the{' '}
              <Link to="/privacy/">privacy policy</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};
