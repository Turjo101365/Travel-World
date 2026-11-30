import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ApiClient from '../api';
import { TourDestinationSummary, TourGuideSummary } from '../types/travel';
import { GuideCard, RatingPill, SITE, Stars, TourCard, TourCardSkeleton, daysOf } from '../components/ui';

const heroImages = [
  'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1800&q=80',
  'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1800&q=80',
  'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1800&q=80',
];

const styles = [
  ['fa-solid fa-person-walking', 'City walks'],
  ['fa-solid fa-bowl-food', 'Food & markets'],
  ['fa-solid fa-landmark-dome', 'History & art'],
  ['fa-solid fa-mountain-sun', 'Nature escapes'],
  ['fa-solid fa-children', 'Family friendly'],
  ['fa-solid fa-moon', 'Evening tours'],
  ['fa-solid fa-camera-retro', 'Photo spots'],
];

const steps = [
  ['fa-solid fa-map-location-dot', 'Pick a destination', 'Browse cities and see what each guided trip includes, how long it takes and what it costs.'],
  ['fa-solid fa-user-check', 'Choose your guide', 'Compare local experts by experience, languages, reviews and daily rate.'],
  ['fa-solid fa-ticket', 'Book & go', 'Pay securely online, get your voucher instantly and meet your guide on day one.'],
];

const reviews = [
  ['Ayesha Rahman', 'Paris', 'Our guide knew every hidden café and museum shortcut. Booking was simple and the voucher arrived instantly.'],
  ['Daniel Brooks', 'Tokyo', 'Exactly the right pace for our family — the famous sights plus the quiet neighbourhoods tourists miss.'],
  ['Maria Lopez', 'Cape Town', 'Professional, friendly and flexible. Our guide adjusted the plan around the weather and it was perfect.'],
];

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [heroIndex, setHeroIndex] = useState(0);
  const [destinations, setDestinations] = useState<TourDestinationSummary[]>([]);
  const [guides, setGuides] = useState<TourGuideSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState({ destination: '', month: '', travelers: '2' });

  useEffect(() => {
    const timer = setInterval(() => setHeroIndex(i => (i + 1) % heroImages.length), 6500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const api = new ApiClient();
    Promise.all([api.getDestinations(), api.getTourGuides()])
      .then(([d, g]) => {
        if (d?.status === 'success' && Array.isArray(d.data)) setDestinations(d.data);
        if (g?.status === 'success' && Array.isArray(g.data)) setGuides(g.data);
      })
      .catch(err => console.error('Failed to load home page data:', err))
      .finally(() => setLoading(false));
  }, []);

  const months = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }).map((_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    });
  }, []);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(search.destination ? `/destinations/${search.destination}` : '/tourguide');
  };

  const [spotlight, ...rest] = destinations;

  return (
    <div className="tw-home">
      {/* HERO */}
      <section className="tw-hero-wrap">
        <div className="tw-container">
          <div className="tw-hero">
            {heroImages.map((src, i) => (
              <div key={src} className={`tw-hero-img ${i === heroIndex ? 'active' : ''}`} style={{ backgroundImage: `url(${src})` }} />
            ))}
            <div className="tw-hero-copy">
              <span className="tw-eyebrow light">
                <i className="fa-solid fa-sun" /> Local guides in {destinations.length || 5} cities
              </span>
              <h1>
                Travel deeper with people <em>who call it home.</em>
              </h1>
              <p>Hand-picked local experts, honest prices and instant booking — for trips that feel personal from the very first day.</p>
            </div>

            <div className="tw-hero-badge rating">
              <strong>{SITE.rating}</strong>
              <div>
                <Stars value={SITE.rating} label={false} />
                <small>{SITE.reviews} traveler reviews</small>
              </div>
            </div>
            <div className="tw-hero-badge guides">
              <div className="tw-avatars">
                {guides.slice(0, 4).map(g => (
                  <img key={g.id} src={g.photo} alt="" />
                ))}
              </div>
              <small>
                <strong>{guides.length || 15}+</strong> verified guides
              </small>
            </div>
          </div>

          <form className="tw-search" onSubmit={onSearch}>
            <label>
              <span>Where to?</span>
              <select value={search.destination} onChange={e => setSearch({ ...search, destination: e.target.value })}>
                <option value="">Any destination</option>
                {destinations.map(d => (
                  <option key={d.slug} value={d.slug}>
                    {d.city}, {d.country}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>When?</span>
              <select value={search.month} onChange={e => setSearch({ ...search, month: e.target.value })}>
                <option value="">Flexible dates</option>
                {months.map(m => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Who?</span>
              <select value={search.travelers} onChange={e => setSearch({ ...search, travelers: e.target.value })}>
                {['1', '2', '3', '4', '5+'].map(n => (
                  <option key={n} value={n}>
                    {n} traveler{n === '1' ? '' : 's'}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="tw-btn tw-btn-primary tw-btn-lg">
              <i className="fa-solid fa-magnifying-glass" /> Find guides
            </button>
          </form>
        </div>
      </section>

      {/* TRAVEL STYLES */}
      <section className="tw-styles">
        <div className="tw-container">
          <p>Travel your way</p>
          <div className="tw-style-chips">
            {styles.map(([icon, label]) => (
              <Link key={label} to="/tourguide" className="tw-style-chip">
                <i className={icon} /> {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* DESTINATIONS (bento) */}
      <section className="tw-section">
        <div className="tw-container">
          <div className="tw-head-row">
            <div>
              <span className="tw-eyebrow">Destinations</span>
              <h2 className="tw-title">Where will you go next?</h2>
            </div>
            <Link to="/tourguide" className="tw-link-arrow">
              See all destinations <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>

          {loading ? (
            <div className="tw-tour-grid">
              {Array.from({ length: 3 }).map((_, i) => (
                <TourCardSkeleton key={i} />
              ))}
            </div>
          ) : destinations.length === 0 ? (
            <div className="tw-status">
              <i className="fa-solid fa-map-location-dot" />
              <h3>Destinations are on their way</h3>
              <p>We couldn’t load the destination list right now. Please try again shortly.</p>
            </div>
          ) : (
            <div className="tw-bento">
              {spotlight && (
                <Link to={`/destinations/${spotlight.slug}`} className="tw-bento-big">
                  <img src={spotlight.image} alt={spotlight.title} />
                  <div className="tw-bento-info">
                    <span className="tw-chip-light">Traveler favourite</span>
                    <h3>{spotlight.title}</h3>
                    <p>{spotlight.short_description}</p>
                    <div className="tw-bento-meta">
                      <RatingPill value={spotlight.rating} />
                      <span>{daysOf(spotlight.duration)} days</span>
                      <span>from {spotlight.price}</span>
                    </div>
                  </div>
                </Link>
              )}
              {rest.slice(0, 4).map(d => (
                <TourCard key={d.id} destination={d} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="tw-section tw-how">
        <div className="tw-container">
          <div className="tw-center">
            <span className="tw-eyebrow light">How it works</span>
            <h2 className="tw-title light">Your trip in three easy steps</h2>
          </div>
          <div className="tw-steps">
            {steps.map(([icon, title, text], i) => (
              <div key={title} className="tw-step">
                <span className="tw-step-num">0{i + 1}</span>
                <i className={icon} />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GUIDES */}
      <section className="tw-section">
        <div className="tw-container">
          <div className="tw-head-row">
            <div>
              <span className="tw-eyebrow">Local experts</span>
              <h2 className="tw-title">Meet the people behind the trips</h2>
            </div>
            <Link to="/tourguide" className="tw-link-arrow">
              All guides <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>
          {guides.length > 0 ? (
            <div className="tw-guide-grid">
              {guides.slice(0, 4).map(g => (
                <GuideCard key={g.id} guide={g} />
              ))}
            </div>
          ) : (
            !loading && <p className="tw-muted">Guide profiles will appear here shortly.</p>
          )}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="tw-section soft">
        <div className="tw-container tw-reviews">
          <div className="tw-review-intro">
            <span className="tw-eyebrow">Traveler stories</span>
            <h2 className="tw-title">Loved by {SITE.reviews} travelers</h2>
            <div className="tw-review-score">
              <strong>{SITE.rating}</strong>
              <div>
                <Stars value={SITE.rating} label={false} />
                <small>Average rating</small>
              </div>
            </div>
          </div>
          <div className="tw-review-list">
            {reviews.map(([name, city, text]) => (
              <figure key={name} className="tw-review">
                <div className="tw-review-top">
                  <Stars value={5} label={false} />
                  <i className="fa-solid fa-quote-right" />
                </div>
                <blockquote>{text}</blockquote>
                <figcaption>
                  <span className="tw-review-avatar">{name.charAt(0)}</span>
                  <div>
                    <strong>{name}</strong>
                    <small>Trip to {city}</small>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="tw-section">
        <div className="tw-container">
          <div className="tw-cta-card">
            <div>
              <span className="tw-eyebrow">Ready when you are</span>
              <h2 className="tw-title">Your next story starts with a local.</h2>
              <p>Tell us where you’re dreaming of going — we’ll match you with someone who knows it by heart.</p>
              <div className="tw-cta-actions">
                <Link to="/tourguide" className="tw-btn tw-btn-primary tw-btn-lg">
                  Explore destinations
                </Link>
                <Link to="/contact" className="tw-btn tw-btn-outline tw-btn-lg">
                  Talk to us
                </Link>
              </div>
            </div>
            <img
              src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=80"
              alt="Travelers exploring with a guide"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
