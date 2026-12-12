import { ShieldCheck } from 'lucide-react';

export const AppLoading = ({ label = 'Loading TripSync…' }: { label?: string }) => (
  <div className="app-loading" role="status" aria-live="polite">
    <div className="app-loading__card">
      <div className="app-loading__logo">
        <ShieldCheck aria-hidden="true" />
      </div>
      <div className="mk-skeleton app-loading__bar" style={{ width: '72%', height: 18 }} />
      <div className="mk-skeleton app-loading__bar w-70" />
      <div className="mk-skeleton app-loading__bar w-45" />
      <p className="app-loading__label">{label}</p>
    </div>
  </div>
);
