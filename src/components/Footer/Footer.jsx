import { Link } from 'react-router-dom';
import { NAV_LINKS } from '../../constants/navigation';
import './Footer.css';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="velve-footer">
      <div className="velve-container velve-footer__inner">
        <div className="velve-footer__identity">
          <Link to="/" className="velve-footer__brand">
            VELVÉ
          </Link>
          <p className="velve-footer__tagline">Beauty in every touch.</p>
        </div>

        <nav className="velve-footer__nav" aria-label="Footer navigation">
          {NAV_LINKS.map((item) => (
            <Link key={item.path} to={item.path} className="velve-footer__link">
              {item.label}
            </Link>
          ))}
        </nav>

        <p className="velve-footer__copy">
          © {CURRENT_YEAR} VELVÉ Atelier.
        </p>
      </div>
    </footer>
  );
}
