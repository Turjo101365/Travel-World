import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ApiClient from '../api';
import { TourDestinationSummary, TourGuideSummary } from '../types/travel';
import { GuideCard, SITE, Stars, TourCard, TourCardSkeleton } from '../components/ui';

const slides = [
  {
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1920&q=80',
    title: 'Explore the world at the perfect pace',
    cta: 'Guided tours with local experts',
  },
  {
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1920&q=80',
    title: 'Discover cities like a local',
    cta: 'Browse all destinations',
  },
  {
    image: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1920&q=80',
    title: 'Adventure starts with the right guide',
    cta: 'Meet our tour guides',
  },
];

const tourTypes = [
  {
    icon: 'fa-solid fa-city',
    title: 'City + Culture',
    image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=900&q=80',
    text: 'Walk the boulevards, markets and old quarters of the world’s great cities with a guide who knows every corner and every story.',
  },
  {
    icon: 'fa-solid fa-landmark',
    title: 'History + Heritage',
    image: 'https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?auto=format&fit=crop&w=900&q=80',
    text: 'Temples, museums, palaces and ancient sites brought to life by experts in local history, art and architecture.',
  },
  {
    icon: 'fa-solid fa-mountain-sun',
    title: 'Nature + Adventure',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80',
    text: 'Coastal drives, mountain viewpoints and wildlife encounters — active days planned around the landscapes you came to see.',
  },
  {
    icon: 'fa-solid fa-utensils',
    title: 'Food + Local Life',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
    text: 'Street food, family-run restaurants and neighbourhood cafés: taste a destination the way locals do, with a guide at your side.',
  },
];

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [slide, setSlide] = useState(0);
  const [destinations, setDestinations] = useState<TourDestinationSummary[]>([]);
  const [guides, setGuides] = useState<TourGuideSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState({ destination: '', travelers: '2', type: '' });

  useEffect(() => {
    const timer = setInterval(() => setSlide(s => (s + 1) % slides.length), 6000);
    return () => clearInterval(timer);
  }, [slide]);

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

  const topGuides = useMemo(() => guides.slice(0, 4), [guides]);

  const onPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (plan.destination) navigate(`/destinations/${plan.destination}`);
    else navigate('/tourguide');
  };

  return (
    <div className="tw-home">
      {/* HERO */}
      <section className="tw-hero">
        {slides.map((s, i) => (
          <div
            key={s.title}
            className={`tw-hero-slide ${i === slide ? 'active' : ''}`}
            style={{ backgroundImage: `url(${s.image})` }}
            aria-hidden={i !== slide}
          />
        ))}
        <div className="tw-hero-content tw-container">
          <h1 key={slide}>{slides[slide].title}</h1>
          <Link to="/tourguide" className="tw-btn tw-btn-primary tw-btn-lg">
            {slides[slide].cta}
          </Link>
          <div className="tw-hero-dots">
            {slides.map((s, i) => (
              <button key={s.title} className={i === slide ? 'active' : ''} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}`} />
            ))}
          </div>
        </div>
      </section>

      {/* PLAN BAR */}
      <div className="tw-container">
        <form className="tw-plan" onSubmit={onPlan}>
          <span className="tw-plan-title">Let’s plan your perfect trip:</span>
          <label className="tw-plan-field">
            <i className="fa-solid fa-location-dot" />
            <select value={plan.destination} onChange={e => setPlan({ ...plan, destination: e.target.value })} aria-label="Location">
              <option value="">Location</option>
              {destinations.map(d => (
                <option key={d.slug} value={d.slug}>
                  {d.location_label}
                </option>
              ))}
            </select>
          </label>
          <label className="tw-plan-field">
            <i className="fa-solid fa-user-group" />
            <select value={plan.travelers} onChange={e => setPlan({ ...plan, travelers: e.target.value })} aria-label="Travelers">
              {['1', '2', '3', '4', '5+'].map(n => (
                <option key={n} value={n}>
                  {n} Traveler{n === '1' ? '' : 's'}
                </option>
              ))}
            </select>
          </label>
          <label className="tw-plan-field">
            <i className="fa-solid fa-compass" />
            <select value={plan.type} onChange={e => setPlan({ ...plan, type: e.target.value })} aria-label="Tour type">
              <option value="">Tour Type</option>
              {tourTypes.map(t => (
                <option key={t.title} value={t.title}>
                  {t.title}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="tw-plan-submit">
            View Tours
          </button>
        </form>
      </div>

      {/* STATS */}
      <section className="tw-stats">
        <div className="tw-container tw-stats-inner">
          <div>
            <i className="fa-solid fa-earth-europe" />
            <strong>{destinations.length || 5}</strong>
            <span>Destinations</span>
          </div>
          <div>
            <i className="fa-solid fa-user-group" />
            <strong>{guides.length || 15}+</strong>
            <span>Local guides</span>
          </div>
          <div>
            <i className="fa-solid fa-star" />
            <strong>{SITE.rating}/5</strong>
            <span>Traveler rating</span>
          </div>
          <div>
            <i className="fa-solid fa-headset" />
            <strong>24/7</strong>
            <span>Traveler support</span>
          </div>
        </div>
      </section>

      {/* TOUR TYPES */}
      <section className="tw-section">
        <div className="tw-container">
          <h2 className="tw-section-title">Tour Types</h2>
          <p className="tw-section-sub">Every trip is led by a vetted local guide — choose the kind of journey that suits you.</p>
          <div className="tw-type-grid">
            {tourTypes.map(t => (
              <Link to="/tourguide" key={t.title} className="tw-type-card">
                <div className="tw-type-media">
                  <img src={t.image} alt={t.title} loading="lazy" />
                  <span className="tw-type-icon">
                    <i className={t.icon} />
                  </span>
                </div>
                <div className="tw-type-body">
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED TOURS */}
      <section className="tw-section soft">
        <div className="tw-container">
          <h2 className="tw-section-title">New and Featured Tours</h2>
          <p className="tw-section-sub">Hand-picked destinations, each with a team of local guides ready to show you around.</p>
          <div className="tw-tour-grid featured">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <TourCardSkeleton key={i} />)
              : destinations.slice(0, 5).map((d, i) => <TourCard key={d.id} destination={d} wide={i === 0} />)}
          </div>
          {!loading && destinations.length === 0 && (
            <div className="tw-status">
              <i className="fa-solid fa-map-location-dot" />
              <h3>Tours are being updated</h3>
              <p>Our destination list could not be loaded right now. Please check back in a moment.</p>
            </div>
          )}
          <div className="tw-center" style={{ marginTop: 40 }}>
            <Link to="/tourguide" className="tw-btn tw-btn-outline tw-btn-lg">
              View All Tours
            </Link>
          </div>
        </div>
      </section>

      {/* QUALITY / RATING */}
      <section className="tw-section mint">
        <div className="tw-container tw-narrow tw-quality">
          <h2 className="tw-section-title">Quality</h2>
          <blockquote>
            <i className="fa-solid fa-quote-left" />
            <p>
              The opportunity to explore and discover should be available to everyone. We work with passionate local guides
              who know their own backyards and love to share them — so every traveler gets a trip that feels personal,
              safe and unforgettable.
            </p>
            <i className="fa-solid fa-quote-right" />
          </blockquote>
          <div className="tw-quality-rating">
            <span>Rating</span>
            <Stars value={SITE.rating} label={`${SITE.rating} / 5`} />
            <small>Based on {SITE.reviews} customer reviews</small>
          </div>
        </div>
      </section>

      {/* GUIDES */}
      <section className="tw-section">
        <div className="tw-container">
          <h2 className="tw-section-title">Meet Our Top Guides</h2>
          <p className="tw-section-sub">Experienced, multilingual and highly rated — book a guide by the day and travel your way.</p>
          {topGuides.length > 0 ? (
            <div className="tw-guide-grid">
              {topGuides.map(g => (
                <GuideCard key={g.id} guide={g} />
              ))}
            </div>
          ) : (
            !loading && <p className="tw-center tw-muted">Guide profiles will appear here shortly.</p>
          )}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="tw-section">
        <div className="tw-container">
          <h2 className="tw-section-title">What Travelers Say</h2>
          <p className="tw-section-sub">Real stories from travelers who explored with our local guides.</p>
          <div className="tw-reviews">
            <div className="tw-review-score">
              <strong>Excellent</strong>
              <Stars value={SITE.rating} label={false} />
              <span className="tw-review-big">{SITE.rating}</span>
              <small>Based on {SITE.reviews} reviews</small>
            </div>
            {[
              ['Ayesha Rahman', 'Paris Highlights', 'Our guide knew every hidden café and museum shortcut. Booking was simple and the voucher arrived instantly.'],
              ['Daniel Brooks', 'Tokyo Adventure', 'Exactly the right pace for our family — the famous sights plus the quiet neighbourhoods tourists miss.'],
              ['Maria Lopez', 'Cape Town Escape', 'Professional, friendly and flexible. Our guide adjusted the plan around the weather and it was perfect.'],
            ].map(([name, trip, text]) => (
              <figure key={name} className="tw-review">
                <Stars value={5} label={false} />
                <blockquote>“{text}”</blockquote>
                <figcaption>
                  <span className="tw-review-avatar">{name.charAt(0)}</span>
                  <div>
                    <strong>{name}</strong>
                    <small>
                      <i className="fa-solid fa-circle-check" /> Verified traveler · {trip}
                    </small>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section className="tw-section soft">
        <div className="tw-container">
          <h2 className="tw-section-title">Why Travel With Us</h2>
          <div className="tw-why-grid">
            {[
              ['fa-solid fa-user-check', 'Vetted Local Guides', 'Every guide is interviewed, reviewed by travelers and rated on knowledge and care.'],
              ['fa-solid fa-sliders', 'Your Pace, Your Plan', 'Hire a guide for exactly the days you need and shape the itinerary together.'],
              ['fa-solid fa-lock', 'Secure Booking', 'Pay online in a few clicks and receive an instant booking voucher.'],
              ['fa-solid fa-headset', '24/7 Support', 'Real people ready to help before and during your trip, wherever you are.'],
            ].map(([icon, title, text]) => (
              <div key={title} className="tw-why">
                <span>
                  <i className={icon} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT + DESTINATIONS */}
      <section className="tw-section">
        <div className="tw-container tw-narrow">
          <h2 className="tw-section-title">About Us</h2>
          <div className="tw-about-text">
            <p>
              TravelWorld is your marketplace for guided travel, connecting curious travelers with trusted local experts
              in some of the world’s most exciting destinations — from the boulevards of Paris to the neon streets of
              Tokyo.
            </p>
            <p>
              Choose a destination, compare guides by experience, languages and daily rate, then book securely online.
              Whether you want history, food, adventure or simply a friendly local to show you around, there’s a guide
              for you.
            </p>
          </div>

        </div>
        <div className="tw-container">
          <h2 className="tw-section-title" style={{ marginTop: 56 }}>
            Destinations
          </h2>
          <p className="tw-section-sub">Where would you like to go next?</p>
          <div className="tw-dest-tiles">
            {destinations.map(d => (
              <Link key={d.slug} to={`/destinations/${d.slug}`} className="tw-dest-tile">
                <img src={d.image} alt={d.city} loading="lazy" />
                <span>
                  <strong>{d.city}</strong>
                  <small>{d.country}</small>
                </span>
              </Link>
            ))}
            {destinations.length === 0 && <span className="tw-muted">Loading destinations…</span>}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
