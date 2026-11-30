import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import ApiClient from '../api';
import Logo from './Logo';
import { SITE, Stars } from './ui';
import './Navbar.css';

interface NavbarProps {
  /** Kept for compatibility with App.tsx; the header now has one consistent look. */
  theme?: 'default' | 'about' | 'dark';
}

const navLinks = [
  { name: 'Home', path: '/', end: true },
  { name: 'Browse Tours', path: '/tourguide' },
  { name: 'Our Story', path: '/about' },
  { name: 'Contact', path: '/contact' },
];

const Navbar: React.FC<NavbarProps> = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const user = ApiClient.getUser();
  const isAuthenticated = ApiClient.isAuthenticated();
  const isSuperAdmin = ApiClient.isSuperAdmin();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu and go to the top on route change.
  useEffect(() => {
    setIsOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const handleLogout = async () => {
    const api = new ApiClient();
    await api.logout();
    navigate('/login', { replace: true });
  };

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/tourguide?q=${encodeURIComponent(q)}` : '/tourguide');
    setQuery('');
  };

  const accountLink = isSuperAdmin ? '/admin/dashboard' : isAuthenticated ? '/profile' : '/login';

  return (
    <header className={`tw-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="tw-container tw-header-top">
        <Link to={isSuperAdmin ? '/admin/dashboard' : '/'} className="tw-header-brand" aria-label="TravelWorld home">
          <Logo />
        </Link>

        {!isSuperAdmin && (
          <div className="tw-header-rating">
            <div>
              <strong>{SITE.rating}</strong> <Stars value={SITE.rating} label={false} />
            </div>
            <small>Based on {SITE.reviews} reviews</small>
          </div>
        )}

        <div className="tw-utility">
          {isSuperAdmin ? (
            <>
              <span className="tw-utility-user">
                <i className="fa-solid fa-user-shield" /> {user?.name || 'Super Admin'}
              </span>
              <button type="button" className="tw-utility-btn" onClick={handleLogout}>
                <i className="fa-solid fa-arrow-right-from-bracket" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/contact" className="tw-utility-btn hide-md">
                <i className="fa-solid fa-envelope" /> Contact
              </Link>
              <a href={SITE.phoneHref} className="tw-utility-btn hide-md">
                <i className="fa-solid fa-phone" /> {SITE.phone}
              </a>
              <Link to={accountLink} className="tw-utility-btn icon" aria-label={isAuthenticated ? 'My profile' : 'Login'}>
                <i className="fa-solid fa-user" />
              </Link>
              <form className="tw-utility-search hide-sm" onSubmit={onSearch} role="search">
                <input
                  type="search"
                  placeholder="Search by city or country"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  aria-label="Search tours"
                />
                <button type="submit" aria-label="Search">
                  <i className="fa-solid fa-magnifying-glass" />
                </button>
              </form>
            </>
          )}
          <button
            className={`tw-burger ${isOpen ? 'active' : ''}`}
            onClick={() => setIsOpen(o => !o)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <nav className="tw-nav" aria-label="Main">
        <div className="tw-container tw-nav-inner">
          <ul>
            {isSuperAdmin ? (
              <li>
                <NavLink to="/admin/dashboard">Admin Dashboard</NavLink>
              </li>
            ) : (
              <>
                {navLinks.map(l => (
                  <li key={l.path}>
                    <NavLink to={l.path} end={l.end}>
                      {l.name}
                    </NavLink>
                  </li>
                ))}
                {isAuthenticated ? (
                  <li>
                    <NavLink to="/profile">My Account</NavLink>
                  </li>
                ) : (
                  <>
                    <li>
                      <NavLink to="/login">Login</NavLink>
                    </li>
                    <li>
                      <NavLink to="/signup" className="tw-nav-cta">
                        Sign Up
                      </NavLink>
                    </li>
                  </>
                )}
              </>
            )}
          </ul>
        </div>
      </nav>

      {/* Mobile drawer */}
      <div className={`tw-drawer-backdrop ${isOpen ? 'open' : ''}`} onClick={() => setIsOpen(false)} />
      <aside className={`tw-drawer ${isOpen ? 'open' : ''}`} aria-hidden={!isOpen}>
        <div className="tw-drawer-head">
          <Logo />
          <button onClick={() => setIsOpen(false)} aria-label="Close menu">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        {!isSuperAdmin && (
          <form className="tw-drawer-search" onSubmit={onSearch} role="search">
            <i className="fa-solid fa-magnifying-glass" />
            <input type="search" placeholder="Search by city or country" value={query} onChange={e => setQuery(e.target.value)} />
          </form>
        )}
        <ul>
          {isSuperAdmin ? (
            <>
              <li>
                <NavLink to="/admin/dashboard">Admin Dashboard</NavLink>
              </li>
              <li>
                <button type="button" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              {navLinks.map(l => (
                <li key={l.path}>
                  <NavLink to={l.path} end={l.end}>
                    {l.name}
                  </NavLink>
                </li>
              ))}
              {isAuthenticated ? (
                <li>
                  <NavLink to="/profile">My Account</NavLink>
                </li>
              ) : (
                <>
                  <li>
                    <NavLink to="/login">Login</NavLink>
                  </li>
                  <li>
                    <NavLink to="/signup">Sign Up</NavLink>
                  </li>
                </>
              )}
            </>
          )}
        </ul>
        {!isSuperAdmin && (
          <div className="tw-drawer-foot">
            <a href={SITE.phoneHref}>
              <i className="fa-solid fa-phone" /> {SITE.phone}
            </a>
            <a href={`mailto:${SITE.email}`}>
              <i className="fa-solid fa-envelope" /> {SITE.email}
            </a>
          </div>
        )}
      </aside>
    </header>
  );
};

export default Navbar;
