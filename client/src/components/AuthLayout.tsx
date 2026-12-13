import React from 'react';
import Logo from './Logo';
import { SITE, Stars } from './ui';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  image?: string;
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({
  title,
  subtitle,
  image = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80',
  children,
}) => (
  <section className="tw-auth">
    <div className="tw-auth-card">
      <div className="tw-auth-side" style={{ backgroundImage: `url(${image})` }}>
        <div className="tw-auth-side-inner">
          <Logo light />
          <h2>Travel deeper with people who call it home.</h2>
          <ul>
            <li><i className="fa-solid fa-check" /> Book trusted local guides</li>
            <li><i className="fa-solid fa-check" /> Instant booking vouchers</li>
            <li><i className="fa-solid fa-check" /> All your trips in one place</li>
          </ul>
          <div className="tw-auth-rating">
            <Stars value={SITE.rating} label={`${SITE.rating} / 5`} />
            <small>Based on {SITE.reviews} reviews</small>
          </div>
        </div>
      </div>
      <div className="tw-auth-form">
        <h1>{title}</h1>
        {subtitle && <p className="tw-muted">{subtitle}</p>}
        {children}
      </div>
    </div>
  </section>
);

export default AuthLayout;
