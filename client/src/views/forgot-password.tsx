import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ApiClient from "../api";
import AuthLayout from "../components/AuthLayout";
import { secrets } from "../secrets";

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [validationMsg, setValidationMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");
    setValidationMsg("");

    if (!email) {
      setValidationMsg("Email is required");
      return;
    }

    setSubmitting(true);
    try {
      const api = new ApiClient();
      const data = await api.requestPasswordResetCode(email.trim());

      setSuccessMsg(data?.message || "Reset code sent to your email address.");
      navigate(`/reset-password?email=${encodeURIComponent(email.trim())}`);
    } catch (err: any) {
      if (err?.response?.status === 422 && err?.response?.data?.errors) {
        const errors = err.response.data.errors as Record<string, string[]>;
        const firstError = Object.values(errors)[0]?.[0];
        setErrorMsg(firstError || "Please check your email address.");
      } else {
        setErrorMsg(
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
      title="Forgot your password?"
      subtitle="Enter your account email and we'll send you a reset code."
      image="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=80"
    >
      {successMsg && <div className="tw-alert success">{successMsg}</div>}
      {errorMsg && <div className="tw-alert error">{errorMsg}</div>}
      <form onSubmit={handleSubmit} noValidate>
        <div className={`tw-field ${validationMsg ? 'has-error' : ''}`}>
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
          {validationMsg && <span className="tw-error">{validationMsg}</span>}
        </div>
        <button type="submit" className="tw-btn tw-btn-primary tw-btn-block tw-btn-lg" disabled={submitting}>
          {submitting ? 'Sending code…' : 'Send Reset Code'}
        </button>
      </form>
      <p className="tw-auth-switch">
        Already have a code? <Link to="/reset-password" className="tw-link">Reset password</Link>
        <br />
        <Link to="/login" className="tw-link"><i className="fa-solid fa-arrow-left" /> Back to login</Link>
      </p>
    </AuthLayout>
  );
};

export default ForgotPassword;
