import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ApiClient from '../api';
import { PageBanner, SITE, Stars } from '../components/ui';

const values = [
  ['fa-solid fa-earth-americas', 'Sustainable Travel', 'We work with local guides and small businesses so tourism benefits the communities you visit.'],
  ['fa-solid fa-handshake', 'Community First', 'Every guide is a local expert who loves sharing their home with curious travelers.'],
  ['fa-solid fa-gem', 'Quality Assurance', 'Guides are interviewed, reviewed and rated by travelers after every trip.'],
  ['fa-solid fa-heart', 'Customer Love', 'Friendly support before, during and after your journey — 24 hours a day.'],
];

const milestones = [
  ['2020', 'TravelWorld is founded by a small team of travel lovers.'],
  ['2022', 'Our first local guides join in Paris and Tokyo.'],
  ['2024', 'Online booking and secure payments launch.'],
  ['2026', 'Five destinations and a growing community of travelers.'],
];

const testimonials = [
  {
    name: 'Ayesha Rahman',
    trip: 'Paris Highlights',
    text: 'Our guide knew every hidden café and museum shortcut. Booking was simple and the voucher arrived instantly.',
  },
  {
    name: 'Daniel Brooks',
    trip: 'Tokyo Adventure',
    text: 'Exactly the right pace for our family. We saw the famous sights and the quiet neighbourhoods tourists miss.',
  },
  {
    name: 'Maria Lopez',
    trip: 'Cape Town Escape',
    text: 'Professional, friendly and flexible. Our guide adjusted the plan around the weather and it was perfect.',
  },
];

const About: React.FC = () => {
  const [stats, setStats] = useState({ destinations: 5, guides: 15 });

  useEffect(() => {
    const api = new ApiClient();
    Promise.all([api.getDestinations(), api.getTourGuides()])
      .then(([d, g]) =>
        setStats(s => ({
          destinations: Array.isArray(d?.data) && d.data.length ? d.data.length : s.destinations,
          guides: Array.isArray(g?.data) && g.data.length ? g.data.length : s.guides,
        }))
      )
      .catch(() => {});
  }, []);

  return (
    <div className="tw-about-page">
      <PageBanner
        title="Our Story"
        subtitle="Connecting curious travelers with passionate local guides since 2020."
        image="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1920&q=80"
      />

      <section className="tw-section">
        <div className="tw-container tw-split">
          <div>
            <span className="tw-kicker">Who we are</span>
            <h2 className="tw-h2">A journey of passion &amp; purpose</h2>
            <p>
              TravelWorld was born from a simple belief: travel should be transformative, not just transactional. Founded in
              2020 by a small team of travelers, we set out to make it easy to explore a new place with someone who truly
              knows it.
            </p>
            <p>
              Today we connect travelers with vetted local guides in some of the world’s most exciting cities. You choose the
              destination and the guide; they bring the stories, the shortcuts and the best places to eat.
            </p>
            <div className="tw-stat-row">
              <div>
                <strong>{stats.destinations}</strong>
                <span>Destinations</span>
              </div>
              <div>
                <strong>{stats.guides}+</strong>
                <span>Local guides</span>
              </div>
              <div>
                <strong>{SITE.rating}</strong>
                <span>Average rating</span>
              </div>
            </div>
          </div>
          <div className="tw-split-media">
            <img
              src="https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1100&q=80"
              alt="Travelers on a guided tour"
            />
          </div>
        </div>
      </section>

      <section className="tw-section soft">
        <div className="tw-container">
          <h2 className="tw-section-title">What we believe in</h2>
          <p className="tw-section-sub">The principles that guide every trip we help create.</p>
          <div className="tw-why-grid">
            {values.map(([icon, title, text]) => (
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

      <section className="tw-section">
        <div className="tw-container">
          <h2 className="tw-section-title">Our Milestones</h2>
          <div className="tw-timeline">
            {milestones.map(([year, text]) => (
              <div key={year}>
                <strong>{year}</strong>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="tw-section mint">
        <div className="tw-container">
          <h2 className="tw-section-title">What Travelers Say</h2>
          <div className="tw-testimonials">
            {testimonials.map(t => (
              <figure key={t.name}>
                <Stars value={5} label={false} />
                <blockquote>“{t.text}”</blockquote>
                <figcaption>
                  <strong>{t.name}</strong>
                  <span>{t.trip}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="tw-cta">
        <div className="tw-container tw-cta-inner">
          <div>
            <h2>Ready for your next adventure?</h2>
            <p>Browse our destinations and book a local guide in minutes.</p>
          </div>
          <div className="tw-cta-actions">
            <Link to="/tourguide" className="tw-btn tw-btn-primary tw-btn-lg">
              Explore destinations
            </Link>
            <Link to="/contact" className="tw-btn tw-btn-light tw-btn-lg">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
