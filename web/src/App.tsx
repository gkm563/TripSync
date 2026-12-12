import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SiteLayout } from './marketing/SiteLayout';
import { Home } from './marketing/pages/Home';
import { Features } from './marketing/pages/Features';
import { Download } from './marketing/pages/Download';
import { Support } from './marketing/pages/Support';
import { Developers } from './marketing/pages/Developers';
import { Privacy } from './marketing/pages/Privacy';
import { Terms } from './marketing/pages/Terms';
import { Contact } from './marketing/pages/Contact';
import { Changelog } from './marketing/pages/Changelog';
import { NotFound } from './marketing/pages/NotFound';
import { AppLoading } from './marketing/components/AppLoading';

const WebApp = lazy(() => import('./app/WebApp'));
const ResetPasswordPage = lazy(() =>
  import('./components/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);

const readResetParams = () => {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  const oobCode = params.get('oobCode');
  if (oobCode && (mode === 'resetPassword' || mode === 'verifyEmail' || mode === 'recoverEmail')) {
    return { mode, oobCode };
  }
  return null;
};

const ScrollManager = () => {
  const location = useLocation();
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const target = document.getElementById(id);
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname, location.hash]);
  return null;
};

const ResetRoute = () => {
  const params = readResetParams();
  return (
    <Suspense fallback={<AppLoading label="Checking your reset link…" />}>
      <ResetPasswordPage
        mode={params?.mode || 'resetPassword'}
        oobCode={params?.oobCode || ''}
        onFinishToLogin={() => {
          window.location.assign(`${import.meta.env.BASE_URL}app/`);
        }}
        onFinishToHome={() => {
          window.location.assign(import.meta.env.BASE_URL);
        }}
      />
    </Suspense>
  );
};

export default function App() {
  const [resetParams] = useState(readResetParams);

  if (resetParams) {
    return (
      <Suspense fallback={<AppLoading label="Checking your reset link…" />}>
        <ResetPasswordPage
          mode={resetParams.mode}
          oobCode={resetParams.oobCode}
          onFinishToLogin={() => window.location.assign(`${import.meta.env.BASE_URL}app/`)}
          onFinishToHome={() => window.location.assign(import.meta.env.BASE_URL)}
        />
      </Suspense>
    );
  }

  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/features/" element={<Features />} />
          <Route path="/download/" element={<Download />} />
          <Route path="/support/" element={<Support />} />
          <Route path="/developers/" element={<Developers />} />
          <Route path="/privacy/" element={<Privacy />} />
          <Route path="/terms/" element={<Terms />} />
          <Route path="/contact/" element={<Contact />} />
          <Route path="/changelog/" element={<Changelog />} />

          {/* Legacy URLs kept alive so old links and search results still land somewhere useful. */}
          <Route path="/pricing/" element={<Navigate to="/support/" replace />} />
          <Route path="/pricing" element={<Navigate to="/support/" replace />} />
          <Route path="/desktop/" element={<Navigate to="/app/" replace />} />
          <Route path="/mobile/" element={<Navigate to="/download/" replace />} />
          <Route path="/business/" element={<Navigate to="/features/" replace />} />
          <Route path="/education/" element={<Navigate to="/features/" replace />} />
          <Route path="/about/" element={<Navigate to="/developers/" replace />} />
          <Route path="/story/" element={<Navigate to="/developers/" replace />} />
          <Route path="/developer/" element={<Navigate to="/developers/" replace />} />
          <Route path="/blog/" element={<Navigate to="/changelog/" replace />} />
          <Route path="/press/" element={<Navigate to="/developers/" replace />} />
          <Route path="/legal/" element={<Navigate to="/privacy/" replace />} />

          <Route path="*" element={<NotFound />} />
        </Route>

        <Route
          path="/app/*"
          element={
            <Suspense fallback={<AppLoading label="Opening your ledger…" />}>
              <WebApp />
            </Suspense>
          }
        />
        <Route path="/reset/" element={<ResetRoute />} />
      </Routes>
    </>
  );
}
