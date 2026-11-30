import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ApiClient from '../api';
import { Stars } from '../components/ui';

interface Guide {
  id: number;
  name: string;
  photo: string;
  location: string;
  hire_cost?: number;
}

interface PaymentResult {
  transaction_id: string;
  amount: string | number;
  currency: string;
  days: number;
  card_brand?: string;
  card_last_four: string;
  paid_at: string;
}

const PaymentIntegration: React.FC = () => {
  const { guideId } = useParams<{ guideId: string }>();
  const user = ApiClient.getUser();

  const [guide, setGuide] = useState<Guide | null>(null);
  const [loadingGuide, setLoadingGuide] = useState(true);
  const [pageError, setPageError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [paymentResult, setPaymentResult] = useState<PaymentResult | null>(null);

  const [formData, setFormData] = useState({
    days: 1,
    nameOnCard: user?.name || '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });

  useEffect(() => {
    const fetchGuide = async () => {
      const numericGuideId = Number(guideId);

      if (!guideId || Number.isNaN(numericGuideId) || numericGuideId <= 0) {
        setGuide(null);
        setPageError('Invalid guide id.');
        setLoadingGuide(false);
        return;
      }

      setLoadingGuide(true);
      setPageError('');

      try {
        const api = new ApiClient();
        const response = await api.getTourGuide(numericGuideId);

        if (response?.status === 'success' && response?.data) {
          setGuide(response.data);
          return;
        }

        setGuide(null);
        setPageError(response?.message || 'Guide not found.');
      } catch (error) {
        console.error('Failed to load guide for payment:', error);
        setGuide(null);
        setPageError('Failed to load guide details.');
      } finally {
        setLoadingGuide(false);
      }
    };

    fetchGuide();
  }, [guideId]);

  const hireCostPerDay = Number(guide?.hire_cost || 0);
  const totalAmount = useMemo(
    () => (Number.isFinite(hireCostPerDay) ? hireCostPerDay * Math.max(1, formData.days) : 0),
    [hireCostPerDay, formData.days]
  );

  const formatCurrency = (amount: number) => `$${amount.toFixed(2)}`;
  const formatVoucherDate = (value?: string) => {
    if (!value) {
      return 'Just now';
    }

    const parsedDate = new Date(value);
    if (Number.isNaN(parsedDate.getTime())) {
      return value;
    }

    return parsedDate.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const handleDaysChange = (value: string) => {
    const parsedValue = Number(value);
    if (!Number.isFinite(parsedValue)) {
      setFormData((prev) => ({ ...prev, days: 1 }));
      return;
    }

    const clampedDays = Math.max(1, Math.min(30, Math.floor(parsedValue)));
    setFormData((prev) => ({ ...prev, days: clampedDays }));
  };

  const handleCardNumberChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 19);
    const grouped = digits.replace(/(.{4})/g, '$1 ').trim();
    setFormData((prev) => ({ ...prev, cardNumber: grouped }));
  };

  const handleExpiryChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length <= 2 ? digits : `${digits.slice(0, 2)}/${digits.slice(2)}`;
    setFormData((prev) => ({ ...prev, expiry: formatted }));
  };

  const handleCvvChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    setFormData((prev) => ({ ...prev, cvv: digits }));
  };

  const handlePayment = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!guide) {
      setSubmitError('Guide details are missing.');
      return;
    }

    setSubmitError('');
    setPaymentResult(null);
    setSubmitting(true);

    try {
      const api = new ApiClient();
      const response = await api.createPayment({
        guide_id: guide.id,
        days: formData.days,
        name_on_card: formData.nameOnCard.trim(),
        card_number: formData.cardNumber.replace(/\D/g, ''),
        expiry: formData.expiry.trim(),
        cvv: formData.cvv.replace(/\D/g, ''),
      });

      if (response?.status === 'success' && response?.data) {
        setPaymentResult(response.data as PaymentResult);
        setFormData((prev) => ({
          ...prev,
          cardNumber: '',
          expiry: '',
          cvv: '',
        }));
        return;
      }

      setSubmitError(response?.message || 'Payment failed. Please try again.');
    } catch (error: any) {
      const validationErrors = error?.response?.data?.errors as Record<string, string[]> | undefined;
      const firstValidationError = validationErrors ? Object.values(validationErrors)[0]?.[0] : null;
      setSubmitError(
        firstValidationError ||
          error?.response?.data?.message ||
          'Payment failed due to a network or server issue.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingGuide) {
    return (
      <div className="tw-container tw-status">
        <i className="fa-solid fa-spinner fa-spin" />
        <h2>Loading checkout…</h2>
        <p>Fetching your guide's details.</p>
      </div>
    );
  }

  if (pageError || !guide) {
    return (
      <div className="tw-container tw-status">
        <i className="fa-solid fa-circle-exclamation" />
        <h2>Booking unavailable</h2>
        <p>{pageError || 'Guide not found.'}</p>
        <Link to="/tourguide" className="tw-btn tw-btn-primary">
          Back to tours
        </Link>
      </div>
    );
  }

  if (paymentResult) {
    return (
      <section className="tw-section soft">
        <div className="tw-container tw-narrow">
          <div className="tw-voucher">
            <div className="tw-voucher-head">
              <span className="tw-voucher-check">
                <i className="fa-solid fa-check" />
              </span>
              <div>
                <span className="tw-kicker">Payment complete</span>
                <h1>Your Travel Voucher</h1>
                <p>
                  Booking confirmed for <strong>{user?.name || 'Traveler'}</strong>
                </p>
              </div>
              <span className="tw-voucher-stamp">Confirmed</span>
            </div>

            <div className="tw-voucher-guide">
              <img src={guide.photo || '/images/img.jpg'} alt={guide.name} />
              <div>
                <small>Tour guide</small>
                <h3>{guide.name}</h3>
                <p>
                  <i className="fa-solid fa-location-dot" /> {guide.location}
                </p>
              </div>
            </div>

            <dl className="tw-voucher-grid">
              <div>
                <dt>Transaction ID</dt>
                <dd>{paymentResult.transaction_id}</dd>
              </div>
              <div>
                <dt>Paid on</dt>
                <dd>{formatVoucherDate(paymentResult.paid_at)}</dd>
              </div>
              <div>
                <dt>Duration</dt>
                <dd>
                  {paymentResult.days} day{paymentResult.days === 1 ? '' : 's'}
                </dd>
              </div>
              <div>
                <dt>Daily rate</dt>
                <dd>{formatCurrency(hireCostPerDay)}</dd>
              </div>
              <div>
                <dt>Payment method</dt>
                <dd>
                  {paymentResult.card_brand || 'Card'} ending in {paymentResult.card_last_four}
                </dd>
              </div>
              <div className="total">
                <dt>Total paid</dt>
                <dd>
                  {paymentResult.currency} {paymentResult.amount}
                </dd>
              </div>
            </dl>

            <p className="tw-voucher-note">
              <i className="fa-solid fa-circle-info" /> Show this voucher and transaction reference when you meet your guide or contact support.
            </p>

            <div className="tw-voucher-actions">
              <button type="button" className="tw-btn tw-btn-outline" onClick={() => window.print()}>
                <i className="fa-solid fa-print" /> Print
              </button>
              <Link to="/profile" className="tw-btn tw-btn-outline">
                My Bookings
              </Link>
              <Link to="/tourguide" className="tw-btn tw-btn-primary">
                Explore More Tours
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="tw-section soft">
      <div className="tw-container">
        <div className="tw-checkout-steps">
          <span className="done">1. Choose guide</span>
          <i className="fa-solid fa-chevron-right" />
          <span className="active">2. Payment</span>
          <i className="fa-solid fa-chevron-right" />
          <span>3. Voucher</span>
        </div>

        <div className="tw-checkout">
          <form className="tw-card" onSubmit={handlePayment}>
            <h2 className="tw-h2">Secure Checkout</h2>
            <p className="tw-muted">
              Booking as <strong>{user?.name || 'Authenticated User'}</strong>
            </p>

            {submitError ? <div className="tw-alert error">{submitError}</div> : null}

            <h3 className="tw-sub-title">Trip details</h3>
            <div className="tw-field">
              <label htmlFor="days">Number of days</label>
              <div className="tw-days">
                <button type="button" onClick={() => handleDaysChange(String(formData.days - 1))} aria-label="Fewer days">
                  <i className="fa-solid fa-minus" />
                </button>
                <input
                  id="days"
                  type="number"
                  min={1}
                  max={30}
                  value={formData.days}
                  onChange={event => handleDaysChange(event.target.value)}
                  required
                />
                <button type="button" onClick={() => handleDaysChange(String(formData.days + 1))} aria-label="More days">
                  <i className="fa-solid fa-plus" />
                </button>
              </div>
            </div>

            <h3 className="tw-sub-title">Card details</h3>
            <div className="tw-field">
              <label htmlFor="card-name">Name on card</label>
              <input
                id="card-name"
                type="text"
                value={formData.nameOnCard}
                onChange={event => setFormData(prev => ({ ...prev, nameOnCard: event.target.value }))}
                placeholder="Card holder name"
                autoComplete="cc-name"
                required
              />
            </div>
            <div className="tw-field">
              <label htmlFor="card-number">Card number</label>
              <div className="tw-input-wrap">
                <input
                  id="card-number"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  value={formData.cardNumber}
                  onChange={event => handleCardNumberChange(event.target.value)}
                  placeholder="1234 5678 9012 3456"
                  required
                />
                <span className="tw-peek">
                  <i className="fa-regular fa-credit-card" />
                </span>
              </div>
            </div>
            <div className="tw-row">
              <div className="tw-field">
                <label htmlFor="card-exp">Expiry</label>
                <input
                  id="card-exp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/YY"
                  value={formData.expiry}
                  onChange={event => handleExpiryChange(event.target.value)}
                  required
                />
              </div>
              <div className="tw-field">
                <label htmlFor="card-cvv">CVV</label>
                <input
                  id="card-cvv"
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  value={formData.cvv}
                  onChange={event => handleCvvChange(event.target.value)}
                  placeholder="123"
                  required
                />
              </div>
            </div>

            <button type="submit" className="tw-btn tw-btn-primary tw-btn-block tw-btn-lg" disabled={submitting}>
              <i className="fa-solid fa-lock" /> {submitting ? 'Processing…' : `Pay ${formatCurrency(totalAmount)}`}
            </button>
            <p className="tw-secure-note">
              <i className="fa-solid fa-shield-halved" /> Payments are encrypted. Only the last four digits of your card are stored.
            </p>
          </form>

          <aside className="tw-summary">
            <h3>Booking summary</h3>
            <div className="tw-summary-guide">
              <img src={guide.photo || '/images/img.jpg'} alt={guide.name} />
              <div>
                <strong>{guide.name}</strong>
                <span>
                  <i className="fa-solid fa-location-dot" /> {guide.location}
                </span>
                <Stars value={5} label={false} />
              </div>
            </div>
            <dl>
              <div>
                <dt>Daily rate</dt>
                <dd>{formatCurrency(hireCostPerDay)}</dd>
              </div>
              <div>
                <dt>Days</dt>
                <dd>× {formData.days}</dd>
              </div>
              <div className="total">
                <dt>Total</dt>
                <dd>{formatCurrency(totalAmount)}</dd>
              </div>
            </dl>
            <ul>
              <li><i className="fa-solid fa-check" /> Private guiding</li>
              <li><i className="fa-solid fa-check" /> Instant voucher</li>
              <li><i className="fa-solid fa-check" /> 24/7 traveler support</li>
            </ul>
            <Link to={`/guide/${guide.id}`} className="tw-link">
              <i className="fa-solid fa-arrow-left" /> Back to guide profile
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default PaymentIntegration;
