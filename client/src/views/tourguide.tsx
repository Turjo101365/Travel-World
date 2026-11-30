import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ApiClient from '../api';
import { TourDestinationSummary, TourGuideSummary } from '../types/travel';
import { GuideCard, PageBanner, TourCard, TourCardSkeleton, daysOf, toNumber } from '../components/ui';

const priceOf = (price: string) => toNumber(String(price).replace(/[^\d.]/g, ''));

const TourGuide: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const [destinations, setDestinations] = useState<TourDestinationSummary[]>([]);
  const [guides, setGuides] = useState<TourGuideSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const q = params.get('q') || '';
  const country = params.get('country') || '';
  const sort = params.get('sort') || 'rating';

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const api = new ApiClient();
        const [d, g] = await Promise.all([api.getDestinations(), api.getTourGuides()]);
        if (d?.status === 'success' && Array.isArray(d.data)) setDestinations(d.data);
        else setError(d?.message || 'Failed to load destinations right now.');
        if (g?.status === 'success' && Array.isArray(g.data)) setGuides(g.data);
      } catch (err) {
        console.error('Error fetching tours:', err);
        setError('Failed to load destinations right now.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const countries = useMemo(() => [...new Set(destinations.map(d => d.country))].sort(), [destinations]);

  const list = useMemo(() => {
    const term = q.toLowerCase();
    const sorters: Record<string, (a: TourDestinationSummary, b: TourDestinationSummary) => number> = {
      rating: (a, b) => toNumber(b.rating) - toNumber(a.rating),
      'price-asc': (a, b) => priceOf(a.price) - priceOf(b.price),
      'price-desc': (a, b) => priceOf(b.price) - priceOf(a.price),
      days: (a, b) => daysOf(a.duration) - daysOf(b.duration),
    };
    return destinations
      .filter(d => !country || d.country === country)
      .filter(d => !term || `${d.title} ${d.city} ${d.country} ${d.short_description}`.toLowerCase().includes(term))
      .sort(sorters[sort] || sorters.rating);
  }, [destinations, q, country, sort]);

  const filteredGuides = useMemo(() => {
    const term = q.toLowerCase();
    return guides
      .filter(g => !country || g.location.includes(country))
      .filter(g => !term || `${g.name} ${g.location} ${g.languages}`.toLowerCase().includes(term));
  }, [guides, q, country]);

  return (
    <div className="tw-tours-page">
      <PageBanner
        title="Destinations"
        eyebrow="Local guides, five cities"
        subtitle="Choose a city, meet the people who know it best, and book only the days you need."
        image="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1920&q=80"
      />

      <section className="tw-section soft">
        <div className="tw-container">
          <form className="tw-filter-bar" onSubmit={e => e.preventDefault()}>
            <div className="tw-filter-search">
              <i className="fa-solid fa-magnifying-glass" />
              <input
                type="search"
                placeholder="Search city, country or guide"
                value={q}
                onChange={e => set('q', e.target.value)}
                aria-label="Search"
              />
            </div>
            <select value={country} onChange={e => set('country', e.target.value)} aria-label="Country">
              <option value="">All countries</option>
              {countries.map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select value={sort} onChange={e => set('sort', e.target.value)} aria-label="Sort">
              <option value="rating">Top rated</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="days">Shortest first</option>
            </select>
            {(q || country) && (
              <button type="button" className="tw-btn tw-btn-outline tw-btn-sm" onClick={() => setParams({}, { replace: true })}>
                Clear
              </button>
            )}
          </form>

          {error && (
            <div className="tw-alert error">
              <strong>Destinations could not be loaded.</strong> {error}
            </div>
          )}

          <p className="tw-results">
            {loading ? 'Loading tours…' : `${list.length} tour${list.length === 1 ? '' : 's'} found`}
          </p>

          <div className="tw-tour-grid three">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <TourCardSkeleton key={i} />)
              : list.map(d => <TourCard key={d.id} destination={d} />)}
          </div>

          {!loading && !error && list.length === 0 && (
            <div className="tw-status">
              <i className="fa-solid fa-magnifying-glass-location" />
              <h3>No tours match your search</h3>
              <p>Try another city or country, or clear the filters.</p>
              <button className="tw-btn tw-btn-primary" onClick={() => setParams({}, { replace: true })}>
                Show all tours
              </button>
            </div>
          )}
        </div>
      </section>

      {filteredGuides.length > 0 && (
        <section className="tw-section">
          <div className="tw-container">
            <h2 className="tw-section-title">Our Tour Guides</h2>
            <p className="tw-section-sub">Compare experience, languages and daily rates, then book the guide that fits your trip.</p>
            <div className="tw-guide-grid">
              {filteredGuides.map(g => (
                <GuideCard key={g.id} guide={g} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default TourGuide;
