import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { Dashboard } from '../components/Dashboard';
import { AppLoading } from '../marketing/components/AppLoading';
import { AuthScreen } from './AuthScreen';

export default function WebApp() {
  const user = useAuthStore((state) => state.user);
  const authReady = useAuthStore((state) => state.authReady);
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  if (!authReady) {
    return <AppLoading label="Opening your ledger…" />;
  }

  if (!user) {
    return <AuthScreen />;
  }

  return <Dashboard />;
}
