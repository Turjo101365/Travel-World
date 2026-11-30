import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { SITE } from './ui';

const partners = [
  { icon: 'fa-solid fa-plane', name: 'IATA Partner' },
  { icon: 'fa-solid fa-shield-halved', name: 'Secure Payments' },
  { icon: 'fa-solid fa-award', name: 'Travellers’ Choice 2025' },
  { icon: 'fa-solid fa-leaf', name: 'Sustainable Travel' },
  { icon: 'fa-solid fa-headset', name: '24/7 Support' },
];

const Footer: React.FC = () => {
  const [form, setForm] = useState({ first: '', last: '', email: '' });
  const [done, setDone] = useState(false);

  // Newsletter sign-ups are kept in the browser, as before (no backend endpoint exists yet).
  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email) return;
    try {
      const list = JSON.parse(localStorage.getItem('subscriptions') || '[]');
      list.push({ ...form, date: new Date().toISOString() });
      localStorage.setItem('subscriptions', JSON.stringify(list));
    } catch {
      /* storage unavailable */
    }
    setForm({ first: '', last: '', email: '' });
    setDone(true);
    setTimeout(() => setDone(false), 4000);
  };

  return (
    <footer className="tw-footer">
      <div className="tw-partners">
        <div className="tw-container tw-partners-inner">
          {partners.map(p => (
            <div key={p.name} className="tw-partner">
              <i className={p.icon} />
              <span>{p.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="tw-footer-main">
        <div className="tw-container tw-footer-grid">
          <div className="tw-footer-brand">
            <Logo light />
            <p>
              Guided tours with trusted local experts since 2020. Pick a destination, choose your guide and travel at
              the perfect pace.
            </p>
          </div>

          <div>
            <h4>About Us</h4>
            <ul>
              <li><Link to="/about">Our Story</Link></li>
              <li><Link to="/about">What Makes Us Different</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
            <h4 className="tw-footer-gap">Explore</h4>
            <ul>
              <li><Link to="/tourguide">Browse Tours</Link></li>
              <li><Link to="/destinations/paris-france">Paris Highlights</Link></li>
              <li><Link to="/destinations/tokyo-japan">Tokyo Adventure</Link></li>
            </ul>
          </div>

          <div>
            <h4>Your Account</h4>
            <ul>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/signup">Create Account</Link></li>
              <li><Link to="/profile">My Bookings</Link></li>
              <li><Link to="/forgot-password">Forgot Password</Link></li>
            </ul>
          </div>

          <div>
            <h4>Subscribe</h4>
            <p className="tw-footer-small">Get the TravelWorld newsletter!</p>
            <form className="tw-newsletter" onSubmit={subscribe}>
              <div className="tw-newsletter-names">
                <input placeholder="First Name" value={form.first} onChange={e => setForm({ ...form, first: e.target.value })} />
                <input placeholder="Last Name" value={form.last} onChange={e => setForm({ ...form, last: e.target.value })} />
              </div>
              <div className="tw-newsletter-email">
                <input
                  type="email"
                  required
                  placeholder="your@email.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                />
                <button type="submit" aria-label="Subscribe">
                  <i className="fa-solid fa-arrow-right" />
                </button>
              </div>
              {done && <p className="tw-newsletter-ok">Thanks! You're on the list.</p>}
            </form>

            <h4 className="tw-footer-gap">Contact Us</h4>
            <ul className="tw-footer-contact">
              <li><a href={SITE.phoneHref}><i className="fa-solid fa-phone" /> {SITE.phone}</a></li>
              <li><a href={`mailto:${SITE.email}`}><i className="fa-solid fa-envelope" /> {SITE.email}</a></li>
            </ul>

            <h4 className="tw-footer-gap">Follow Us</h4>
            <div className="tw-socials">
              <a href="https://facebook.com" aria-label="Facebook"><i className="fa-brands fa-facebook" /></a>
              <a href="https://instagram.com" aria-label="Instagram"><i className="fa-brands fa-instagram" /></a>
              <a href="https://youtube.com" aria-label="YouTube"><i className="fa-brands fa-youtube" /></a>
              <a href="https://x.com" aria-label="X"><i className="fa-brands fa-x-twitter" /></a>
              <a href="https://linkedin.com" aria-label="LinkedIn"><i className="fa-brands fa-linkedin" /></a>
            </div>
          </div>
        </div>
      </div>

      <div className="tw-footer-bottom">
        <div className="tw-container tw-footer-bottom-inner">
          <span>© {new Date().getFullYear()} TravelWorld. All rights reserved.</span>
          <div>
            <Link to="/contact">Help Center</Link>
            <Link to="/about">Terms + Conditions</Link>
            <Link to="/about">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
