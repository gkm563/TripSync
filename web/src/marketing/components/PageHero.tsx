import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeroProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  breadcrumb?: string;
  children?: ReactNode;
}

export const PageHero = ({ eyebrow, title, lead, breadcrumb, children }: PageHeroProps) => (
  <section className="mk-page-hero">
    <div className="mk-page-hero__bg" aria-hidden="true" />
    <div className="mk-container">
      {breadcrumb && (
        <nav className="mk-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight aria-hidden="true" />
          <span aria-current="page">{breadcrumb}</span>
        </nav>
      )}
      {eyebrow && <div className="mk-eyebrow" style={{ marginBottom: 18 }}>{eyebrow}</div>}
      <h1 className="mk-h1">{title}</h1>
      {lead && <p className="mk-lead">{lead}</p>}
      {children && <div className="mk-page-hero__actions">{children}</div>}
    </div>
  </section>
);
