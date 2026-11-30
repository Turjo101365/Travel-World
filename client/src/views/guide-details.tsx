import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ApiClient from '../api';
import { Stars, money, splitLanguages, toNumber } from '../components/ui';

interface Guide {
  id: number;
  name: string;
  photo: string;
  description: string;
  rating: number;
  location: string;
  experience_years: number;
  languages: string;
  hire_cost?: number;
  phone?: string;
  email?: string;
  destination?: { slug: string; title: string; location_label: string } | null;
}

const GuideDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [guide, setGuide] = useState<Guide | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchGuide = async () => {
      const numericId = Number(id);
      if (!id || Number.isNaN(numericId) || numericId <= 0) {
        setError('Invalid guide id.');
        setGuide(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const api = new ApiClient();
        const response = await api.getTourGuide(numericId);
        if (response?.status === 'success' && response?.data) {
          setGuide(response.data);
          return;
        }
        setGuide(null);
        setError(response?.message || 'Guide not found.');
      } catch (err) {
        console.error('Error fetching guide:', err);
        setGuide(null);
        setError('Failed to load guide details. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchGuide();
  }, [id]);

  if (loading) {
    return (
      <div className="tw-container tw-status">
        <i className="fa-solid fa-spinner fa-spin" />
        <h2>Loading guide profile…</h2>
      </div>
    );
  }

  if (error || !guide) {
    return (
      <div className="tw-container tw-status">
        <i className="fa-solid fa-user-slash" />
        <h2>{error || 'Guide not found'}</h2>
        <p>We could not load this tour guide profile right now.</p>
        <Link to="/tourguide" className="tw-btn tw-btn-primary">
          Back to tours
        </Link>
      </div>
    );
  }

  const rating = Math.max(0, Math.min(5, toNumber(guide.rating)));
  const years = toNumber(guide.experience_years);
  const languages = splitLanguages(guide.languages);
  const cost = toNumber(guide.hire_cost, NaN);
  const phone = (guide.phone || '').trim();
  const email = (guide.email || '').trim();
  const skills = [
    ['Local knowledge', Math.min(98, 70 + years * 3)],
    ['Communication', Math.min(96, 65 + rating * 6)],
    ['Tour planning', Math.min(95, 60 + years * 4 + rating * 2)],
  ] as const;

  return (
    <div className="tw-guide-page">
      <section className="tw-guide-hero">
        <div className="tw-container">
          <nav className="tw-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <i className="fa-solid fa-chevron-right" />
            <Link to="/tourguide">Tours</Link>
            {guide.destination && (
              <>
                <i className="fa-solid fa-chevron-right" />
                <Link to={`/destinations/${guide.destination.slug}`}>{guide.destination.title}</Link>
              </>
            )}
            <i className="fa-solid fa-chevron-right" />
            <span>{guide.name}</span>
          </nav>
        </div>
      </section>

      <section className="tw-section">
        <div className="tw-container tw-detail-layout">
          <div className="tw-detail-main">
            <div className="tw-guide-head">
              <img src={guide.photo || '/images/img.jpg'} alt={guide.name} />
              <div>
                <span className="tw-kicker">Local Tour Guide</span>
                <h1>{guide.name}</h1>
                <p className="tw-guide-loc">
                  <i className="fa-solid fa-location-dot" /> {guide.location}
                </p>
                <Stars value={rating} />
                <div className="tw-guide-badges">
                  <span>
                    <i className="fa-solid fa-medal" /> {years} years experience
                  </span>
                  <span>
                    <i className="fa-solid fa-language" /> {languages.length} language{languages.length === 1 ? '' : 's'}
                  </span>
                </div>
              </div>
            </div>

            <h3 className="tw-sub-title">About {guide.name.split(' ')[0]}</h3>
            <p>{guide.description}</p>

            {languages.length > 0 && (
              <>
                <h3 className="tw-sub-title">Languages</h3>
                <div className="tw-chips big">
                  {languages.map(l => (
                    <span key={l}>{l}</span>
                  ))}
                </div>
              </>
            )}

            <h3 className="tw-sub-title">Guide Strengths</h3>
            <div className="tw-skills">
              {skills.map(([label, value]) => (
                <div key={label}>
                  <div className="tw-skill-label">
                    <span>{label}</span>
                    <strong>{Math.round(value)}%</strong>
                  </div>
                  <div className="tw-skill-bar">
                    <span style={{ width: `${value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="tw-book-card">
            <div className="tw-book-price">
              <small>Daily rate</small>
              <strong>{Number.isFinite(cost) ? money(cost) : 'On request'}</strong>
              <small>per day, private guiding</small>
            </div>
            <Link to={`/payment/${guide.id}`} className="tw-btn tw-btn-primary tw-btn-block tw-btn-lg">
              Book {guide.name.split(' ')[0]}
            </Link>
            <div className="tw-book-help">
              <p>Contact the guide</p>
              {phone ? (
                <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
                  <i className="fa-solid fa-phone" /> {phone}
                </a>
              ) : (
                <span className="tw-muted">Phone not provided</span>
              )}
              {email ? (
                <a href={`mailto:${email}`}>
                  <i className="fa-solid fa-envelope" /> {email}
                </a>
              ) : (
                <span className="tw-muted">Email not provided</span>
              )}
            </div>
            {guide.destination && (
              <Link to={`/destinations/${guide.destination.slug}`} className="tw-book-dest">
                <i className="fa-solid fa-map-location-dot" /> View the {guide.destination.title} tour
              </Link>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
};

export default GuideDetails;
