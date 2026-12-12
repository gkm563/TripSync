import { Link } from 'react-router-dom';
import { Heart, Mail } from 'lucide-react';
import { Logo } from './Logo';
import { Github, Linkedin } from './BrandIcons';
import { footerLinks, site } from '../../site/config';

const LinkList = ({ items }: { items: { label: string; to: string; external?: boolean }[] }) => (
  <div className="mk-footer__links">
    {items.map((item) =>
      item.external ? (
        <a key={item.label} href={item.to} target="_blank" rel="noreferrer noopener">
          {item.label}
        </a>
      ) : (
        <Link key={item.label} to={item.to}>
          {item.label}
        </Link>
      )
    )}
  </div>
);

export const Footer = () => (
  <footer className="mk-footer">
    <div className="mk-container">
      <div className="mk-footer__grid">
        <div className="mk-footer__brand">
          <Logo />
          <p>
            A free group ledger for real trips. Built solo in India, field-tested on hackathons, internships and
            plenty of unplanned detours.
          </p>
          <div className="mk-footer__badges">
            <span className="mk-footer__badge">No ads</span>
            <span className="mk-footer__badge">No subscriptions</span>
            <span className="mk-footer__badge">No admin portal</span>
            <span className="mk-footer__badge">{site.license}</span>
          </div>
        </div>

        <div>
          <h4>Product</h4>
          <LinkList items={footerLinks.product} />
        </div>
        <div>
          <h4>Project</h4>
          <LinkList items={footerLinks.project} />
        </div>
        <div>
          <h4>Legal</h4>
          <LinkList items={footerLinks.legal} />
          <div className="mk-footer__links" style={{ marginTop: 14 }}>
            <a href={site.githubUser} target="_blank" rel="noreferrer noopener" aria-label="GitHub">
              <Github size={14} style={{ marginRight: 7, verticalAlign: '-2px' }} aria-hidden="true" />
              GitHub
            </a>
            <a href={site.linkedin} target="_blank" rel="noreferrer noopener" aria-label="LinkedIn">
              <Linkedin size={14} style={{ marginRight: 7, verticalAlign: '-2px' }} aria-hidden="true" />
              LinkedIn
            </a>
            <a href={`mailto:${site.email}`}>
              <Mail size={14} style={{ marginRight: 7, verticalAlign: '-2px' }} aria-hidden="true" />
              Email
            </a>
          </div>
        </div>
      </div>

      <div className="mk-footer__bottom">
        <span>© 2026 TripSync · Built by Gautam Kumar Maurya in India.</span>
        <span>
          Made with <Heart aria-hidden="true" /> for groups that travel together.
        </span>
      </div>
    </div>
  </footer>
);
