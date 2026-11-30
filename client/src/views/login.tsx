import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ApiClient from '../api';
import AuthLayout from '../components/AuthLayout';

const Login: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!ApiClient.isAuthenticated()) {
      return;
    }

    navigate(ApiClient.isSuperAdmin() ? '/admin/dashboard' : '/profile', { replace: true });
  }, [navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;
    setFormData({ ...formData, [name]: fieldValue });
    
    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors({ ...errors, [name]: undefined });
    }
    setError('');
  };

  const validate = () => {
    const newErrors: typeof errors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (validate()) {
      setLoading(true);
      try {
        const api = new ApiClient();
        const data = await api.login(formData.email.trim(), formData.password);

        if (data?.status === 'success' && data?.authorisation?.token) {
          navigate(data?.user?.is_super_admin ? '/admin/dashboard' : '/profile', { replace: true });
          return;
        }
        setError(data?.message || 'Login failed. Please try again.');
      } catch (err: any) {
        if (err?.response?.status === 401) {
          setError('Invalid credentials. Please try again.');
        } else if (err?.response?.status === 422) {
          const validationErrors = err?.response?.data?.errors as Record<string, string[]> | undefined;
          const firstError = validationErrors ? Object.values(validationErrors)[0]?.[0] : null;
          setError(firstError || err?.response?.data?.message || 'Please check your input.');
        } else {
          setError(err?.response?.data?.message || 'Cannot connect to the backend server. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to manage your trips and bookings.">
      {error && <div className="tw-alert error">{error}</div>}
      <form onSubmit={handleSubmit} noValidate>
        <div className={`tw-field ${errors.email ? 'has-error' : ''}`}>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" autoComplete="email" />
          {errors.email && <span className="tw-error">{errors.email}</span>}
        </div>
        <div className={`tw-field ${errors.password ? 'has-error' : ''}`}>
          <label htmlFor="password">Password</label>
          <div className="tw-input-wrap">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              placeholder="Your password"
              autoComplete="current-password"
            />
            <button type="button" className="tw-peek" onClick={() => setShowPassword(!showPassword)} aria-label="Show password">
              <i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
            </button>
          </div>
          {errors.password && <span className="tw-error">{errors.password}</span>}
        </div>
        <div className="tw-auth-row">
          <label className="tw-check">
            <input type="checkbox" name="rememberMe" checked={formData.rememberMe} onChange={handleChange} /> Remember me
          </label>
          <Link to="/forgot-password" className="tw-link">Forgot password?</Link>
        </div>
        <button type="submit" className="tw-btn tw-btn-primary tw-btn-block tw-btn-lg" disabled={loading}>
          {loading ? 'Logging in…' : 'Log In'}
        </button>
      </form>
      <p className="tw-auth-switch">
        New to TravelWorld? <Link to="/signup" className="tw-link">Create an account</Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
