import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ApiClient from '../api';
import AuthLayout from '../components/AuthLayout';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    passwordConfirmation: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    passwordConfirmation?: string;
  }>({});
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors({ ...errors, [name]: undefined });
    }
  };

  const validate = () => {
    const newErrors: typeof errors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    }
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (!formData.passwordConfirmation) {
      newErrors.passwordConfirmation = 'Please confirm your password';
    } else if (formData.password !== formData.passwordConfirmation) {
      newErrors.passwordConfirmation = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    
    if (validate()) {
      setLoading(true);
      try {
        const api = new ApiClient();
        const response = await api.register(
          formData.name,
          formData.email,
          formData.password,
          formData.passwordConfirmation
        );

        if (response.status === 'success') {
          setSuccess("Registration successful! Redirecting...");
          setError('');
          // Redirect to profile after successful registration
          setTimeout(() => navigate('/profile'), 1500);
        } else {
          setError(response.message || "Something went wrong!");
          setSuccess('');
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Registration failed! Please try again.");
        setSuccess('');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join TravelWorld to book guides and keep all your trips in one place."
      image="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1400&q=80"
    >
      {success && <div className="tw-alert success">{success}</div>}
      {error && <div className="tw-alert error">{error}</div>}
      <form onSubmit={handleSubmit} noValidate>
        <div className={`tw-field ${errors.name ? 'has-error' : ''}`}>
          <label htmlFor="name">Full name</label>
          <input id="name" name="name" value={formData.name} onChange={handleChange} placeholder="Your full name" autoComplete="name" />
          {errors.name && <span className="tw-error">{errors.name}</span>}
        </div>
        <div className={`tw-field ${errors.email ? 'has-error' : ''}`}>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" autoComplete="email" />
          {errors.email && <span className="tw-error">{errors.email}</span>}
        </div>
        <div className="tw-row">
          <div className={`tw-field ${errors.password ? 'has-error' : ''}`}>
            <label htmlFor="password">Password</label>
            <div className="tw-input-wrap">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 6 characters"
                autoComplete="new-password"
              />
              <button type="button" className="tw-peek" onClick={() => setShowPassword(!showPassword)} aria-label="Show password">
                <i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
              </button>
            </div>
            {errors.password && <span className="tw-error">{errors.password}</span>}
          </div>
          <div className={`tw-field ${errors.passwordConfirmation ? 'has-error' : ''}`}>
            <label htmlFor="passwordConfirmation">Confirm password</label>
            <div className="tw-input-wrap">
              <input
                id="passwordConfirmation"
                name="passwordConfirmation"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.passwordConfirmation}
                onChange={handleChange}
                placeholder="Repeat password"
                autoComplete="new-password"
              />
              <button type="button" className="tw-peek" onClick={() => setShowConfirmPassword(!showConfirmPassword)} aria-label="Show password">
                <i className={`fa-regular ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
              </button>
            </div>
            {errors.passwordConfirmation && <span className="tw-error">{errors.passwordConfirmation}</span>}
          </div>
        </div>
        <button type="submit" className="tw-btn tw-btn-primary tw-btn-block tw-btn-lg" disabled={loading}>
          {loading ? 'Creating account…' : 'Create Account'}
        </button>
      </form>
      <p className="tw-auth-switch">
        Already have an account? <Link to="/login" className="tw-link">Log in</Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
