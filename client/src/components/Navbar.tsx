import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import ApiClient from '../api';
import Logo from './Logo';
import { SITE } from './ui';
import './Navbar.css';

interface NavbarProps {
  /** Kept for compatibility with App.tsx; the header has one consistent look. */
  theme?: 'default' | 'about' | 'dark';
}

const navLinks = [
  { name: 'Home', path: '/', end: true },
  { name: 'Destinations', path: '/tourguide' },
  { name: 'Our Story', path: '/about' },
  { name: 'Contact', path: '/contact' },
];

const Navbar: React.FC<NavbarProps> = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const user = ApiClient.getUser();
  const isAuthenticated = ApiClient.isAuthenticated();
  const isSuperAdmin = ApiClient.isSuperAdmin();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus and go to the top on route change.
  useEffect(() => {
    setIsOpen(false);
    setSearchOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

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

  const firstName = (user?.name || '').split(' ')[0];

  return (
    <header className={`tw-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="tw-container tw-header-row">
        <Link to={isSuperAdmin ? '/admin/dashboard' : '/'} className="tw-header-brand" aria-label="TravelWorld home">
          <Logo />
        </Link>

        <nav className="tw-nav" aria-label="Main">
          {isSuperAdmin ? (
            <NavLink to="/admin/dashboard">Admin Dashboard</NavLink>
          ) : (
            navLinks.map(l => (
              <NavLink key={l.path} to={l.path} end={l.end}>
                {l.name}
              </NavLink>
            ))
          )}
        </nav>

        <div className="tw-header-actions">
          {isSuperAdmin ? (
            <>
              <span className="tw-header-user hide-sm">
                <i className="fa-solid fa-user-shield" /> {user?.name || 'Super Admin'}
              </span>
              <button type="button" className="tw-btn tw-btn-outline tw-btn-sm hide-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={`tw-icon-btn ${searchOpen ? 'active' : ''}`}
                onClick={() => setSearchOpen(o => !o)}
                aria-label="Search"
                aria-expanded={searchOpen}
              >
                <i className="fa-solid fa-magnifying-glass" />
              </button>
              {isAuthenticated ? (
                <Link to="/profile" className="tw-header-account" aria-label="My account">
                  <span className="tw-header-avatar">{(firstName || 'T').charAt(0).toUpperCase()}</span>
                  <span className="hide-md">{firstName || 'Account'}</span>
                </Link>
              ) : (
                <Link to="/login" className="tw-header-login hide-sm">
                  Log in
                </Link>
              )}
              <Link to="/tourguide" className="tw-btn tw-btn-cobalt tw-btn-sm hide-sm">
                Book a guide
              </Link>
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

      {!isSuperAdmin && (
        <div className={`tw-search-pop ${searchOpen ? 'open' : ''}`}>
          <form className="tw-container" onSubmit={onSearch} role="search">
            <i className="fa-solid fa-magnifying-glass" />
            <input
              ref={searchRef}
              type="search"
              placeholder="Where do you want to go? Try “Tokyo” or “France”"
              value={query}
              onChange={e => setQuery(e.target.value)}
              aria-label="Search destinations"
            />
            <button type="submit" className="tw-btn tw-btn-primary tw-btn-sm">
              Search
            </button>
          </form>
        </div>
      )}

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
            <input type="search" placeholder="Search destinations" value={query} onChange={e => setQuery(e.target.value)} />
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
                    <NavLink to="/login">Log in</NavLink>
                  </li>
                  <li>
                    <NavLink to="/signup">Create account</NavLink>
                  </li>
                </>
              )}
            </>
          )}
        </ul>
        {!isSuperAdmin && (
          <div className="tw-drawer-foot">
            <Link to="/tourguide" className="tw-btn tw-btn-cobalt tw-btn-block">
              Book a guide
            </Link>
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
