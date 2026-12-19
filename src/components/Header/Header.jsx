import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { NAV_LINKS } from '../../constants/navigation';
import { useBag } from '../../context/useBag';
import { useBooking } from '../../context/useBooking';
import { acquireScrollLock } from '../../utils/scrollLock';
import './Header.css';

export default function Header() {
  const [openPath, setOpenPath] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const toggleBtnRef = useRef(null);
  const { pathname } = useLocation();
  const { totalCount, openBag } = useBag();
  const { openBooking } = useBooking();
  const menuOpen = openPath === pathname;
  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenPath(null);
      }
    };

    const releaseLock = acquireScrollLock();
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      releaseLock();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const headerClass = [
    'velve-header',
    isHome && !scrolled && !menuOpen ? 'velve-header--overlay' : 'velve-header--solid',
  ].join(' ');

  return (
    <header className={headerClass}>
      <div className="velve-container velve-header__inner">
        <Link to="/" className="velve-header__brand" aria-label="VELVÉ Home">
          VELVÉ
        </Link>

        <nav className="velve-header__nav" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `velve-header__link ${isActive ? 'is-active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="velve-header__actions">
          <button
            type="button"
            className="velve-header__bag"
            aria-label={
              totalCount > 0 ? `Shopping bag, ${totalCount} items` : 'Shopping bag'
            }
            onClick={openBag}
          >
            <ShoppingBag size={18} strokeWidth={1.35} aria-hidden="true" />
            {totalCount > 0 && (
              <span className="velve-header__bag-count" aria-hidden="true">
                {totalCount > 99 ? '99+' : totalCount}
              </span>
            )}
          </button>

          <button
            type="button"
            className="velve-header__cta"
            onClick={(e) => openBooking('', e.currentTarget)}
          >
            Book an Appointment
          </button>

          <button
            ref={toggleBtnRef}
            type="button"
            className="velve-header__toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="velve-mobile-drawer"
            onClick={() => setOpenPath((prev) => (prev === pathname ? null : pathname))}
          >
            {menuOpen ? (
              <X size={21} strokeWidth={1.35} aria-hidden="true" />
            ) : (
              <Menu size={21} strokeWidth={1.35} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div
        id="velve-mobile-drawer"
        className={`velve-mobile-drawer ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <nav className="velve-mobile-drawer__nav" aria-label="Mobile navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              tabIndex={menuOpen ? 0 : -1}
              className={({ isActive }) =>
                `velve-mobile-drawer__link ${isActive ? 'is-active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="velve-mobile-drawer__footer">
          <button
            type="button"
            tabIndex={menuOpen ? 0 : -1}
            className="velve-mobile-drawer__cta"
            onClick={() => {
              setOpenPath(null);
              openBooking('', toggleBtnRef.current);
            }}
          >
            Book Appointment
          </button>
        </div>
      </div>
    </header>
  );
}
