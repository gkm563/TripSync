import { Link } from 'react-router-dom';
import { asset } from '../../site/config';

interface LogoProps {
  to?: string;
  onNavigate?: () => void;
  className?: string;
}

export const Logo = ({ to = '/', onNavigate, className }: LogoProps) => (
  <Link to={to} className={className ? `mk-brand ${className}` : 'mk-brand'} onClick={onNavigate} aria-label="TripSync home">
    <span className="mk-brand__mark">
      <img src={asset('icon.png')} width={30} height={30} alt="" aria-hidden="true" />
    </span>
    <span>TripSync</span>
  </Link>
);
