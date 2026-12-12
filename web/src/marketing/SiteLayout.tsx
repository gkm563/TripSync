import { Outlet } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileDock } from './components/MobileDock';

export const SiteLayout = () => (
  <div className="mk">
    <Header />
    <main id="main">
      <Outlet />
    </main>
    <Footer />
    <MobileDock />
  </div>
);
