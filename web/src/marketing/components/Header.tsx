import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Download, Menu, Moon, Smartphone, Sun, X } from 'lucide-react';
import { Logo } from './Logo';
import { navigation } from '../../site/config';

export const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();
    return () => menuButtonRef.current?.focus();
  }, [open]);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try {
      localStorage.setItem('tripsync-theme', next);
    } catch {
      /* storage can be unavailable in private mode */
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#070b16' : '#f6f8fc');
  };

  const close = () => setOpen(false);

  return (
    <>
      <header className={`mk-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="mk-header__inner">
          <Logo />

          <nav className="mk-nav" aria-label="Primary">
            {navigation.map((item) =>
              item.to.includes('#') ? (
                <Link key={item.label} to={item.to}>
                  {item.label}
                </Link>
              ) : (
                <NavLink key={item.label} to={item.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="mk-header__actions">
            <button type="button" className="mk-theme" onClick={toggleTheme} aria-label="Toggle dark mode">
              <Sun className="icon-sun" aria-hidden="true" />
              <Moon className="icon-moon" aria-hidden="true" />
            </button>
            <Link to="/app/" className="mk-btn mk-btn--ghost mk-btn--sm">
              <Smartphone aria-hidden="true" />
              Web app
            </Link>
            <Link to="/download/" className="mk-btn mk-btn--sm">
              <Download aria-hidden="true" />
              Download
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              className="mk-menu-btn"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mk-drawer${open ? ' is-open' : ''}`}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!open}
        inert={!open}
      >
        <button type="button" className="mk-drawer__scrim" onClick={close} aria-label="Close menu" tabIndex={-1} />
        <div className="mk-drawer__panel">
          <div className="mk-drawer__top">
            <Logo onNavigate={close} />
            <button ref={closeButtonRef} type="button" className="mk-drawer__close" onClick={close} aria-label="Close menu">
              <X aria-hidden="true" />
            </button>
          </div>

          <div className="mk-drawer__links">
            {navigation.map((item) => (
              <Link key={item.label} to={item.to} onClick={close}>
                {item.label}
              </Link>
            ))}
            <Link to="/download/" onClick={close}>
              Download for Android
            </Link>
            <Link to="/changelog/" onClick={close}>
              Changelog
            </Link>
            <Link to="/contact/" onClick={close}>
              Contact
            </Link>
          </div>

          <div className="mk-drawer__actions">
            <button type="button" className="mk-btn mk-btn--secondary mk-btn--block" onClick={toggleTheme}>
              <Sun aria-hidden="true" />
              Toggle theme
            </button>
            <Link to="/app/" className="mk-btn mk-btn--secondary mk-btn--block" onClick={close}>
              <Smartphone aria-hidden="true" />
              Open web app
            </Link>
            <Link to="/download/" className="mk-btn mk-btn--block" onClick={close}>
              <Download aria-hidden="true" />
              Download APK
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
