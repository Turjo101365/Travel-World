import React from 'react';
import { Link } from 'react-router-dom';
import { TourDestinationSummary, TourGuideSummary } from '../types/travel';

/* ---------- Helpers ---------- */

export const SITE = {
  phone: '+880 1700-000000',
  phoneHref: 'tel:+8801700000000',
  email: 'support@travelworld.com',
  rating: 4.9,
  reviews: '2,480',
};

export const toNumber = (v: unknown, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

/** "7 Days" → 7 */
export const daysOf = (duration?: string) => toNumber(String(duration || '').match(/\d+/)?.[0], 0);

export const money = (v: unknown) => `$${toNumber(v).toFixed(2)}`;

export const splitLanguages = (value?: string) =>
  String(value || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

/* ---------- Stars ---------- */

export const Stars: React.FC<{ value: number; label?: string | false }> = ({ value, label }) => {
  const v = Math.max(0, Math.min(5, toNumber(value)));
  return (
    <span className="tw-stars" aria-label={`Rated ${v} out of 5`}>
      {[1, 2, 3, 4, 5].map(i => (
        <i
          key={i}
          className={v >= i ? 'fa-solid fa-star' : v >= i - 0.5 ? 'fa-solid fa-star-half-stroke' : 'fa-regular fa-star'}
        />
      ))}
      {label !== false && <span>{label ?? `${v.toFixed(1)} / 5`}</span>}
    </span>
  );
};

/* ---------- Page banner ---------- */

interface BannerProps {
  title: string;
  subtitle?: string;
  image: string;
  crumbs?: { label: string; to?: string }[];
  children?: React.ReactNode;
}

export const PageBanner: React.FC<BannerProps> = ({ title, subtitle, image, crumbs = [], children }) => (
  <section className="tw-banner" style={{ backgroundImage: `url(${image})` }}>
    <div className="tw-banner-inner tw-container">
      <nav className="tw-crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        {(crumbs.length ? crumbs : [{ label: title }]).map(c => (
          <React.Fragment key={c.label}>
            <i className="fa-solid fa-chevron-right" />
            {c.to ? <Link to={c.to}>{c.label}</Link> : <span>{c.label}</span>}
          </React.Fragment>
        ))}
      </nav>
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
      {children}
    </div>
  </section>
);

/* ---------- Tour (destination) card ---------- */

export const TourCard: React.FC<{ destination: TourDestinationSummary; wide?: boolean }> = ({ destination: d, wide = false }) => {
  const days = daysOf(d.duration);
  const to = `/destinations/${d.slug}`;
  return (
    <article className={`tw-tour-card ${wide ? 'wide' : ''}`}>
      {wide && <span className="tw-ribbon">Featured Trip</span>}
      <Link to={to} className="tw-tour-media">
        <img src={d.image} alt={d.title} loading="lazy" />
        <div className="tw-tour-overlay">
          <h3>{d.title}</h3>
          <div className="tw-tour-meta">
            <strong>
              {days ? `${days} DAYS` : d.duration} <em>from</em> {d.price}
            </strong>
            <Stars value={d.rating} label={`${toNumber(d.rating).toFixed(1)} out of 5`} />
          </div>
        </div>
      </Link>
      <div className="tw-tour-body">
        <div className="tw-tour-row">
          <div className="tw-tour-icons" aria-hidden="true">
            <span title="Guided tour"><i className="fa-solid fa-person-hiking" /></span>
            <span title="Location"><i className="fa-solid fa-location-dot" /></span>
            <span title="Local guides"><i className="fa-solid fa-user-group" /></span>
          </div>
          <Link to={to} className="tw-btn tw-btn-primary tw-btn-sm">View Tour</Link>
        </div>
        <p className="tw-tour-kicker">
          Guided City Tour in {d.country}
          {d.guides_count ? ` · ${d.guides_count} local guides` : ''}
        </p>
        <p className="tw-tour-desc">{wide ? d.description || d.short_description : d.short_description}</p>
        {wide && (
          <ul className="tw-tour-facts">
            <li><i className="fa-regular fa-calendar" /> {d.duration}</li>
            <li><i className="fa-solid fa-location-dot" /> {d.location_label}</li>
            <li><i className="fa-solid fa-user-group" /> {d.guides_count || 0} local guides</li>
          </ul>
        )}
      </div>
    </article>
  );
};

export const TourCardSkeleton: React.FC = () => (
  <div className="tw-tour-card">
    <div className="tw-tour-media tw-skeleton" />
    <div className="tw-tour-body">
      <div className="tw-skeleton" style={{ height: 14, width: '60%', marginBottom: 10 }} />
      <div className="tw-skeleton" style={{ height: 12, width: '90%', marginBottom: 6 }} />
      <div className="tw-skeleton" style={{ height: 12, width: '75%' }} />
    </div>
  </div>
);

/* ---------- Guide card ---------- */

export const GuideCard: React.FC<{ guide: TourGuideSummary }> = ({ guide: g }) => {
  const langs = splitLanguages(g.languages);
  const cost = toNumber(g.hire_cost, NaN);
  return (
    <article className="tw-guide-card">
      <Link to={`/guide/${g.id}`} className="tw-guide-photo">
        <img src={g.photo || '/images/img.jpg'} alt={g.name} loading="lazy" />
        <span className="tw-guide-exp">{g.experience_years} yrs experience</span>
      </Link>
      <div className="tw-guide-body">
        <h3>
          <Link to={`/guide/${g.id}`}>{g.name}</Link>
        </h3>
        <p className="tw-guide-loc">
          <i className="fa-solid fa-location-dot" /> {g.location}
        </p>
        <Stars value={g.rating} />
        <p className="tw-guide-desc">{g.description}</p>
        {langs.length > 0 && (
          <div className="tw-chips">
            {langs.map(l => (
              <span key={l}>{l}</span>
            ))}
          </div>
        )}
        <div className="tw-guide-foot">
          <div className="tw-guide-price">
            {Number.isFinite(cost) ? (
              <>
                <strong>{money(cost)}</strong>
                <small>per day</small>
              </>
            ) : (
              <small>Rate on request</small>
            )}
          </div>
          <div className="tw-guide-actions">
            <Link to={`/guide/${g.id}`} className="tw-btn tw-btn-outline tw-btn-sm">Profile</Link>
            <Link to={`/payment/${g.id}`} className="tw-btn tw-btn-primary tw-btn-sm">Book</Link>
          </div>
        </div>
      </div>
    </article>
  );
};
