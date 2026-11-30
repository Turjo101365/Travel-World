import React, { useState } from 'react';
import ApiClient from '../api';
import { PageBanner, SITE } from '../components/ui';
import { secrets } from '../secrets';

const Contact: React.FC = () => {
  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Success / Error messages
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    setSubmitting(true);

    try {
      const api = new ApiClient();
      const response = await api.submitContactMessage(name.trim(), email.trim(), message.trim());

      if (response?.status === 'success') {
        setSuccess(response.message || 'Message sent successfully!');
        // Clear form
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setError(response?.message || 'Something went wrong!');
      }
    } catch (err: any) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        const errors = err.response.data.errors as Record<string, string[]>;
        const firstError = Object.values(errors)[0]?.[0];
        setError(firstError || 'Please check your form input.');
      } else {
        setError(
          err.response?.data?.message ||
            `Cannot connect to server at ${secrets.backendEndpoint}. Please start backend and try again.`
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tw-contact-page">
      <PageBanner
        title="Contact Us"
        subtitle="Questions about a destination, a guide or a booking? Our travel team is here to help."
        image="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1920&q=80"
      />

      <section className="tw-section">
        <div className="tw-container tw-contact-grid">
          <div className="tw-contact-info">
            <h2 className="tw-h2">Get in touch</h2>
            <p>We usually reply within one business day. For urgent help during a trip, please call us.</p>
            <ul>
              <li>
                <span><i className="fa-solid fa-phone" /></span>
                <div>
                  <strong>Call us</strong>
                  <a href={SITE.phoneHref}>{SITE.phone}</a>
                </div>
              </li>
              <li>
                <span><i className="fa-solid fa-envelope" /></span>
                <div>
                  <strong>Email</strong>
                  <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                </div>
              </li>
              <li>
                <span><i className="fa-solid fa-location-dot" /></span>
                <div>
                  <strong>Office</strong>
                  <p>Dhaka, Bangladesh</p>
                </div>
              </li>
              <li>
                <span><i className="fa-regular fa-clock" /></span>
                <div>
                  <strong>Support hours</strong>
                  <p>24/7 for travelers on a trip</p>
                </div>
              </li>
            </ul>
          </div>

          <form className="tw-card tw-contact-form" onSubmit={handleSubmit}>
            <h3>Send us a message</h3>
            {success && <div className="tw-alert success">{success}</div>}
            {error && <div className="tw-alert error">{error}</div>}
            <div className="tw-row">
              <div className="tw-field">
                <label htmlFor="c-name">Your name</label>
                <input id="c-name" value={name} onChange={e => setName(e.target.value)} placeholder="Full name" required />
              </div>
              <div className="tw-field">
                <label htmlFor="c-email">Your email</label>
                <input id="c-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
              </div>
            </div>
            <div className="tw-field">
              <label htmlFor="c-message">Message</label>
              <textarea
                id="c-message"
                rows={6}
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Tell us about your trip or question"
                required
              />
            </div>
            <button type="submit" className="tw-btn tw-btn-primary tw-btn-lg" disabled={submitting}>
              <i className="fa-regular fa-paper-plane" /> {submitting ? 'Sending…' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>

      <div className="tw-map">
        <iframe
          title="TravelWorld office"
          src="https://www.openstreetmap.org/export/embed.html?bbox=90.36%2C23.72%2C90.43%2C23.80&layer=mapnik&marker=23.7808%2C90.4070"
          loading="lazy"
        />
      </div>
    </div>
  );
};

export default Contact;
