import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { SITE } from './ui';

const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  // Newsletter sign-ups are kept in the browser, as before (no backend endpoint exists yet).
  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    try {
      const list = JSON.parse(localStorage.getItem('subscriptions') || '[]');
      list.push({ email, date: new Date().toISOString() });
      localStorage.setItem('subscriptions', JSON.stringify(list));
    } catch {
      /* storage unavailable */
    }
    setEmail('');
    setDone(true);
    setTimeout(() => setDone(false), 4000);
  };

  return (
    <footer className="tw-footer">
      <div className="tw-container">
        <div className="tw-footer-top">
          <div className="tw-footer-brand">
            <Logo light />
            <p>Travel deeper with people who call it home. Trusted local guides, booked in minutes.</p>
            <ul className="tw-footer-contact">
              <li><a href={SITE.phoneHref}><i className="fa-solid fa-phone" /> {SITE.phone}</a></li>
              <li><a href={`mailto:${SITE.email}`}><i className="fa-solid fa-envelope" /> {SITE.email}</a></li>
            </ul>
            <div className="tw-socials">
              <a href="https://facebook.com" aria-label="Facebook"><i className="fa-brands fa-facebook-f" /></a>
              <a href="https://instagram.com" aria-label="Instagram"><i className="fa-brands fa-instagram" /></a>
              <a href="https://youtube.com" aria-label="YouTube"><i className="fa-brands fa-youtube" /></a>
              <a href="https://x.com" aria-label="X"><i className="fa-brands fa-x-twitter" /></a>
            </div>
          </div>

          <div className="tw-footer-cols">
            <div>
              <h4>Explore</h4>
              <ul>
                <li><Link to="/tourguide">All destinations</Link></li>
                <li><Link to="/destinations/paris-france">Paris</Link></li>
                <li><Link to="/destinations/tokyo-japan">Tokyo</Link></li>
                <li><Link to="/destinations/cape-town-south-africa">Cape Town</Link></li>
              </ul>
            </div>
            <div>
              <h4>Company</h4>
              <ul>
                <li><Link to="/about">Our story</Link></li>
                <li><Link to="/contact">Contact</Link></li>
                <li><Link to="/contact">Help centre</Link></li>
              </ul>
            </div>
            <div>
              <h4>Account</h4>
              <ul>
                <li><Link to="/login">Log in</Link></li>
                <li><Link to="/signup">Create account</Link></li>
                <li><Link to="/profile">My bookings</Link></li>
              </ul>
            </div>
          </div>

          <form className="tw-footer-news" onSubmit={subscribe}>
            <h4>Travel notes, once a month</h4>
            <p>New destinations, guide stories and seasonal tips. No spam.</p>
            <div>
              <input type="email" required placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} aria-label="Email" />
              <button type="submit" className="tw-btn tw-btn-primary tw-btn-sm">
                Subscribe
              </button>
            </div>
            {done && <small className="tw-footer-ok">Thanks — you’re on the list!</small>}
          </form>
        </div>

        <div className="tw-footer-bottom">
          <span>© {new Date().getFullYear()} TravelWorld</span>
          <span className="tw-footer-made">
            <i className="fa-solid fa-earth-asia" /> Made for curious travelers
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
