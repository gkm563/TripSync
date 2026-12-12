import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Download } from 'lucide-react';
import { useSeo } from '../../site/seo';
import { APK } from '../../site/config';

export const NotFound = () => {
  useSeo({
    key: 'notfound',
    path: '/404',
    title: 'Page not found — TripSync',
    description: 'That page does not exist. Head back to TripSync to download the app or open the web dashboard.',
    noindex: true,
  });

  return (
    <section className="mk-page-hero" style={{ minHeight: '78vh', display: 'grid', alignItems: 'center' }}>
      <div className="mk-page-hero__bg" aria-hidden="true" />
      <div className="mk-container" style={{ textAlign: 'center' }}>
        <div className="mk-404__code">404</div>
        <h1 className="mk-h2" style={{ marginTop: 8 }}>
          This route is off the map.
        </h1>
        <p className="mk-lead" style={{ margin: '14px auto 0', color: '#b7c4d8', textAlign: 'center' }}>
          The page you followed doesn't exist, or an old link pointed somewhere new. The ledger is still where you left
          it.
        </p>
        <div className="mk-actions" style={{ justifyContent: 'center', marginTop: 26 }}>
          <Link className="mk-btn mk-btn--primary mk-btn--lg" to="/">
            <ArrowLeft aria-hidden="true" /> Back to home
          </Link>
          <a className="mk-btn mk-btn--ghost-light mk-btn--lg" href={APK.url} download="TripSync.apk">
            <Download aria-hidden="true" /> Download TripSync
          </a>
        </div>
        <p className="mk-note" style={{ color: '#93a3bb', marginTop: 22 }}>
          <Compass aria-hidden="true" style={{ width: 14, height: 14, verticalAlign: '-2px', marginRight: 5 }} />
          Looking for something specific? Start with{' '}
          <Link to="/features/" style={{ color: '#5eead4', fontWeight: 700 }}>
            features
          </Link>{' '}
          or{' '}
          <Link to="/contact/" style={{ color: '#5eead4', fontWeight: 700 }}>
            contact the developer
          </Link>
          .
        </p>
      </div>
    </section>
  );
};
