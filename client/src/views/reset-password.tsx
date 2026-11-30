import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import ApiClient from '../api';
import AuthLayout from '../components/AuthLayout';
import { secrets } from '../secrets';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState(searchParams.get('email') || "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState("");

  const normalizeCode = (value: string) => value.replace(/\s+/g, '').trim().toLowerCase();

  const handleResendCode = async () => {
    setError("");
    setSuccess("");
    setResendMsg("");

    if (!email.trim()) {
      setError("Enter your email first to resend code.");
      return;
    }

    setResending(true);
    try {
      const api = new ApiClient();
      const response = await api.requestPasswordResetCode(email.trim());
      setResendMsg(
        response?.message || "A new reset code has been sent to your email. Use the latest email code only."
      );
    } catch (err: any) {
      if (err?.response?.status === 422 && err?.response?.data?.errors) {
        const errors = err.response.data.errors as Record<string, string[]>;
        const firstError = Object.values(errors)[0]?.[0];
        setError(firstError || "Please check your email.");
      } else {
        setError(
          err?.response?.data?.message ||
            `Cannot connect to backend at ${secrets.backendEndpoint}. Start backend server and try again.`
        );
      }
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setResendMsg("");

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }

    const normalizedCode = normalizeCode(code);

    if (!normalizedCode) {
      setError("Reset code is required.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const api = new ApiClient();
      const response = await api.resetPassword(
        email.trim(),
        normalizedCode,
        password,
        confirmPassword
      );

      setSuccess(response?.message || "Password reset successful! You can now log in.");
      setCode("");
      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1200);
    } catch (err: any) {
      if (err?.response?.status === 422 && err?.response?.data?.errors) {
        const errors = err.response.data.errors as Record<string, string[]>;
        const firstError = Object.values(errors)[0]?.[0];
        setError(firstError || "Please check your input.");
      } else {
        setError(
          err?.response?.data?.message ||
            `Cannot connect to backend at ${secrets.backendEndpoint}. Start backend server and try again.`
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the code from your email and choose a new password."
      image="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=80"
    >
      {success && <div className="tw-alert success">{success}</div>}
      {resendMsg && <div className="tw-alert info">{resendMsg}</div>}
      {error && <div className="tw-alert error">{error}</div>}
      <form onSubmit={handleSubmit} noValidate>
        <div className="tw-field">
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
        </div>
        <div className="tw-field">
          <label htmlFor="code">Reset code</label>
          <input id="code" value={code} onChange={e => setCode(e.target.value)} placeholder="Code from your email" autoComplete="one-time-code" />
        </div>
        <div className="tw-row">
          <div className="tw-field">
            <label htmlFor="password">New password</label>
            <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete="new-password" />
          </div>
          <div className="tw-field">
            <label htmlFor="confirm">Confirm password</label>
            <input id="confirm" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat password" autoComplete="new-password" />
          </div>
        </div>
        <button type="submit" className="tw-btn tw-btn-primary tw-btn-block tw-btn-lg" disabled={submitting}>
          {submitting ? 'Resetting…' : 'Reset Password'}
        </button>
      </form>
      <p className="tw-auth-switch">
        Didn't get a code?{' '}
        <button type="button" className="tw-link" onClick={handleResendCode} disabled={resending}>
          {resending ? 'Sending…' : 'Resend code'}
        </button>
        <br />
        <Link to="/login" className="tw-link"><i className="fa-solid fa-arrow-left" /> Back to login</Link>
      </p>
    </AuthLayout>
  );
};

export default ResetPassword;
