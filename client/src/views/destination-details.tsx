import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ApiClient from '../api';
import { TourDestinationSummary } from '../types/travel';
import { GuideCard, SITE, Stars, daysOf, money, toNumber } from '../components/ui';

const DestinationDetails: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [destination, setDestination] = useState<TourDestinationSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDestination = async () => {
      if (!slug) {
        setDestination(null);
        setError('Destination not found.');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const api = new ApiClient();
        const response = await api.getDestination(slug);
        if (response?.status === 'success' && response?.data) {
          setDestination(response.data);
          return;
        }
        setDestination(null);
        setError(response?.message || 'Destination not found.');
      } catch (err) {
        console.error('Error fetching destination:', err);
        setDestination(null);
        setError('Failed to load destination details.');
      } finally {
        setLoading(false);
      }
    };
    fetchDestination();
  }, [slug]);

  if (loading) {
    return (
      <div className="tw-container tw-status">
        <i className="fa-solid fa-spinner fa-spin" />
        <h2>Loading tour…</h2>
        <p>Fetching the destination details and local guides.</p>
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="tw-container tw-status">
        <i className="fa-solid fa-map-location-dot" />
        <h2>Tour not found</h2>
        <p>{error || 'The place you are looking for is not available right now.'}</p>
        <Link to="/tourguide" className="tw-btn tw-btn-primary">
          Back to all tours
        </Link>
      </div>
    );
  }

  const d = destination;
  const guides = d.guides || [];
  const guideCount = d.guides_count || guides.length;
  const days = daysOf(d.duration);
  const rates = guides.map(g => toNumber(g.hire_cost, NaN)).filter(Number.isFinite);
  const lowestRate = rates.length ? Math.min(...rates) : null;
  const itinerary = Array.from({ length: Math.max(1, Math.min(days || 3, 7)) }).map((_, i) => {
    if (i === 0) return ['Arrival & welcome', `Meet your guide in ${d.city}, settle in and enjoy an easy orientation walk.`];
    if (i === (days || 3) - 1) return ['Farewell day', 'Free morning for last discoveries, souvenirs and a farewell meal.'];
    const ideas = [
      ['Landmarks & old town', `A guided day through ${d.city}'s most famous sights and historic streets.`],
      ['Local food & markets', 'Taste regional specialities at markets and neighbourhood eateries.'],
      ['Hidden gems', 'Quiet corners, viewpoints and local favourites away from the crowds.'],
      ['Day trip', `An excursion beyond ${d.city} to nearby nature or heritage sites.`],
      ['Culture & museums', 'Galleries, museums and stories behind the city’s culture.'],
    ];
    return ideas[(i - 1) % ideas.length];
  });

  return (
    <div className="tw-detail">
      <section className="tw-detail-hero" style={{ backgroundImage: `url(${d.image})` }}>
        <div className="tw-container tw-detail-hero-inner">
          <nav className="tw-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <i className="fa-solid fa-chevron-right" />
            <Link to="/tourguide">Tours</Link>
            <i className="fa-solid fa-chevron-right" />
            <span>{d.title}</span>
          </nav>
          <h1>{d.title}</h1>
          <p>
            <i className="fa-solid fa-location-dot" /> {d.location_label}
          </p>
        </div>
      </section>

      <div className="tw-facts">
        <div className="tw-container tw-facts-inner">
          <div>
            <i className="fa-regular fa-calendar" />
            <span>Duration</span>
            <strong>{d.duration}</strong>
          </div>
          <div>
            <i className="fa-solid fa-tag" />
            <span>From</span>
            <strong>{d.price}</strong>
          </div>
          <div>
            <i className="fa-solid fa-star" />
            <span>Rating</span>
            <strong>{toNumber(d.rating).toFixed(1)} / 5</strong>
          </div>
          <div>
            <i className="fa-solid fa-user-group" />
            <span>Local guides</span>
            <strong>{guideCount}</strong>
          </div>
          <div>
            <i className="fa-solid fa-person-walking" />
            <span>Level</span>
            <strong>Easy – Moderate</strong>
          </div>
        </div>
      </div>

      <section className="tw-section">
        <div className="tw-container tw-detail-layout">
          <div className="tw-detail-main">
            <span className="tw-kicker">Guided City Tour in {d.country}</span>
            <h2>Tour Overview</h2>
            <p className="tw-lead">{d.short_description}</p>
            <p>{d.description}</p>

            <h3 className="tw-sub-title">Highlights</h3>
            <ul className="tw-highlights">
              <li><i className="fa-solid fa-check" /> Top-rated {d.city} experience</li>
              <li><i className="fa-solid fa-check" /> {d.duration} suggested itinerary</li>
              <li><i className="fa-solid fa-check" /> {guideCount}+ local guides to choose from</li>
              <li><i className="fa-solid fa-check" /> Flexible, private guiding by the day</li>
            </ul>

            <h3 className="tw-sub-title">Sample Itinerary</h3>
            <ol className="tw-itinerary">
              {itinerary.map(([title, text], i) => (
                <li key={i}>
                  <span>Day {i + 1}</span>
                  <div>
                    <strong>{title}</strong>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <aside className="tw-book-card">
            <div className="tw-book-price">
              <small>{days ? `${days} days` : d.duration} from</small>
              <strong>{d.price}</strong>
              <Stars value={d.rating} />
            </div>
            <ul>
              <li>
                <i className="fa-solid fa-user-group" /> {guideCount} guides available
              </li>
              {lowestRate !== null && (
                <li>
                  <i className="fa-solid fa-coins" /> Guides from {money(lowestRate)} / day
                </li>
              )}
              <li>
                <i className="fa-solid fa-shield-halved" /> Secure online payment
              </li>
              <li>
                <i className="fa-solid fa-receipt" /> Instant booking voucher
              </li>
            </ul>
            <a href="#guides" className="tw-btn tw-btn-primary tw-btn-block tw-btn-lg">
              Choose Your Guide
            </a>
            <div className="tw-book-help">
              <p>Questions about this tour?</p>
              <a href={SITE.phoneHref}>
                <i className="fa-solid fa-phone" /> {SITE.phone}
              </a>
              <Link to="/contact">
                <i className="fa-solid fa-envelope" /> Send us a message
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="tw-section soft" id="guides">
        <div className="tw-container">
          <h2 className="tw-section-title">Tour Guides for {d.city}</h2>
          <p className="tw-section-sub">Compare local experts and book the one that suits your style of travel.</p>
          {guides.length === 0 ? (
            <div className="tw-status">
              <i className="fa-solid fa-user-clock" />
              <h3>No guides available yet for {d.city}</h3>
              <p>Please check back soon or explore another destination.</p>
              <Link to="/tourguide" className="tw-btn tw-btn-primary">
                Browse other tours
              </Link>
            </div>
          ) : (
            <div className="tw-guide-grid three">
              {guides.map(g => (
                <GuideCard key={g.id} guide={g} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default DestinationDetails;
