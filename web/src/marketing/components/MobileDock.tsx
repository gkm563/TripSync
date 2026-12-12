import { Link } from 'react-router-dom';
import { Download, Heart } from 'lucide-react';

export const MobileDock = () => (
  <div className="mk-dock" aria-label="Quick actions">
    <Link to="/download/" className="mk-btn">
      <Download aria-hidden="true" />
      Download APK
    </Link>
    <Link to="/support/" className="mk-btn mk-btn--secondary">
      <Heart aria-hidden="true" />
      Leave a tip
    </Link>
  </div>
);
