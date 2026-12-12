import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/fonts.css';
import './styles/app.css';
import './styles/marketing.css';

const basename = import.meta.env.BASE_URL.replace(/\/$/, '');
const rootEl = document.getElementById('root')!;

const app = (
  <StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </StrictMode>
);

const hasResetAction = (() => {
  const params = new URLSearchParams(window.location.search);
  return Boolean(params.get('oobCode')) && /resetPassword|verifyEmail|recoverEmail/.test(params.get('mode') || '');
})();

if (rootEl.hasChildNodes() && !hasResetAction) {
  hydrateRoot(rootEl, app);
} else {
  createRoot(rootEl).render(app);
}
