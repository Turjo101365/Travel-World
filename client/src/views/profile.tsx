import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import ApiClient from '../api';

interface UserProfileData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  profilePhotoUrl: string;
}

interface HiredGuideDetails {
  id: number;
  name: string;
  location: string;
  hire_cost?: number | string;
  phone?: string;
  email?: string;
  photo?: string;
}

interface HiredGuideBooking {
  id: number;
  transaction_id: string;
  amount: number | string;
  currency: string;
  days: number;
  status: string;
  paid_at: string;
  guide?: HiredGuideDetails;
}

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [bookingsError, setBookingsError] = useState('');
  const [hiredBookings, setHiredBookings] = useState<HiredGuideBooking[]>([]);
  const [passwordError, setPasswordError] = useState('');
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  // User data from API
  const [userData, setUserData] = useState<UserProfileData>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    profilePhotoUrl: ''
  });
  const [savedUserData, setSavedUserData] = useState<UserProfileData>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    profilePhotoUrl: ''
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const api = new ApiClient();
        const response = await api.getMe();
        if (response && response.status === 'success' && response.user) {
          const profileData = {
            fullName: response.user.name || '',
            email: response.user.email || '',
            phone: response.user.phone || '',
            address: response.user.address || '',
            profilePhotoUrl: response.user.profile_photo_url || ''
          };
          setUserData(profileData);
          setSavedUserData(profileData);
        }
      } catch (error) {
        console.error('Failed to fetch user data:', error);
        // Use stored user data as fallback
        const storedUser = ApiClient.getUser();
        if (storedUser) {
          const profileData = {
            fullName: storedUser.name || '',
            email: storedUser.email || '',
            phone: storedUser.phone || '',
            address: storedUser.address || '',
            profilePhotoUrl: storedUser.profile_photo_url || ''
          };
          setUserData(profileData);
          setSavedUserData(profileData);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const fetchHiredGuides = useCallback(async () => {
    setLoadingBookings(true);
    setBookingsError('');

    try {
      const api = new ApiClient();
      const response = await api.getPayments();

      if (response?.status === 'success' && Array.isArray(response.data)) {
        setHiredBookings(response.data as HiredGuideBooking[]);
        return;
      }

      setHiredBookings([]);
      setBookingsError(response?.message || 'Failed to load hired tour guides.');
    } catch (error) {
      console.error('Failed to fetch hired guides:', error);
      setHiredBookings([]);
      setBookingsError('Failed to load hired tour guides.');
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    fetchHiredGuides();
  }, [fetchHiredGuides]);

  const formatBookedDate = (dateValue: string) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
      return 'N/A';
    }

    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatAmount = (amount: number | string, currency = 'USD') => {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount)) {
      return `${currency} 0.00`;
    }

    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency || 'USD',
      }).format(numericAmount);
    } catch {
      return `$${numericAmount.toFixed(2)}`;
    }
  };

  const handleEdit = () => {
    if (isEditing) {
      // Revert unsaved edits if user cancels editing.
      setUserData(savedUserData);
      setIsEditing(false);
      return;
    }

    setIsEditing(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserData({
      ...userData,
      [name]: value
    });
  };

  const handleSave = async () => {
    if (savingProfile) return;

    setSavingProfile(true);
    try {
      const api = new ApiClient();
      const response = await api.updateProfile(
        userData.fullName.trim(),
        userData.email.trim(),
        userData.phone.trim(),
        userData.address.trim()
      );

      if (response?.status === 'success' && response?.user) {
        const updatedProfile = {
          fullName: response.user.name || '',
          email: response.user.email || '',
          phone: response.user.phone || '',
          address: response.user.address || '',
          profilePhotoUrl: response.user.profile_photo_url || '',
        };
        setUserData(updatedProfile);
        setSavedUserData(updatedProfile);
        setIsEditing(false);
        toast.success(response?.message || 'Profile updated successfully.');
        return;
      }

      toast.error(response?.message || 'Failed to update profile.');
    } catch (error: any) {
      const validationErrors = error?.response?.data?.errors as Record<string, string[]> | undefined;
      const firstValidationError = validationErrors ? Object.values(validationErrors)[0]?.[0] : null;
      toast.error(
        firstValidationError ||
        error?.response?.data?.message ||
        'Failed to update profile. Please try again.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const supportedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!supportedTypes.includes(file.type)) {
      toast.error('Please upload a JPG, PNG, or WEBP image.');
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Photo size must be within 2MB.');
      e.target.value = '';
      return;
    }

    setUploadingPhoto(true);
    try {
      const api = new ApiClient();
      const response = await api.uploadProfilePhoto(file);

      if (response?.status === 'success' && response?.user) {
        const updatedProfile = {
          fullName: response.user.name || userData.fullName,
          email: response.user.email || userData.email,
          phone: response.user.phone || '',
          address: response.user.address || '',
          profilePhotoUrl: response.user.profile_photo_url || '',
        };

        setUserData(updatedProfile);
        setSavedUserData(updatedProfile);
        toast.success(response?.message || 'Profile photo uploaded successfully.');
        e.target.value = '';
        return;
      }

      toast.error(response?.message || 'Failed to upload profile photo.');
    } catch (error: any) {
      const validationErrors = error?.response?.data?.errors as Record<string, string[]> | undefined;
      const firstValidationError = validationErrors ? Object.values(validationErrors)[0]?.[0] : null;
      toast.error(
        firstValidationError ||
        error?.response?.data?.message ||
        'Failed to upload profile photo. Please try again.'
      );
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const openPasswordModal = () => {
    setPasswordError('');
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setShowPasswordModal(true);
  };

  const closePasswordModal = (force = false) => {
    if (updatingPassword && !force) return;
    setShowPasswordModal(false);
    setPasswordError('');
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  const handlePasswordInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value
    }));
    setPasswordError('');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (updatingPassword) return;

    const currentPassword = passwordData.currentPassword.trim();
    const newPassword = passwordData.newPassword.trim();
    const confirmPassword = passwordData.confirmPassword.trim();

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all password fields.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password do not match.');
      return;
    }

    setUpdatingPassword(true);
    setPasswordError('');

    try {
      const api = new ApiClient();
      const response = await api.changePassword(currentPassword, newPassword, confirmPassword);

      if (response?.status === 'success') {
        toast.success(response?.message || 'Password changed successfully.');
        closePasswordModal(true);
        return;
      }

      setPasswordError(response?.message || 'Failed to change password.');
    } catch (error: any) {
      const validationErrors = error?.response?.data?.errors as Record<string, string[]> | undefined;
      const firstValidationError = validationErrors ? Object.values(validationErrors)[0]?.[0] : null;
      setPasswordError(
        firstValidationError ||
        error?.response?.data?.message ||
        'Failed to change password. Please try again.'
      );
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    try {
      const api = new ApiClient();
      await api.logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      ApiClient.logout();
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="tw-container tw-status">
        <i className="fa-solid fa-spinner fa-spin" />
        <h2>Loading your account…</h2>
      </div>
    );
  }

  const initials = (userData.fullName || 'T')
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const totalSpent = hiredBookings.reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
  const fields: { name: keyof UserProfileData; label: string; type: string; placeholder: string }[] = [
    { name: 'fullName', label: 'Full name', type: 'text', placeholder: 'Your full name' },
    { name: 'email', label: 'Email address', type: 'email', placeholder: 'you@example.com' },
    { name: 'phone', label: 'Phone', type: 'tel', placeholder: 'Add a phone number' },
    { name: 'address', label: 'Address', type: 'text', placeholder: 'Add your address' },
  ];

  return (
    <div className="tw-account">
      <section className="tw-account-hero">
        <div className="tw-container">
          <h1>My Account</h1>
          <p>Manage your profile and see every guide you have booked.</p>
        </div>
      </section>

      <section className="tw-section soft">
        <div className="tw-container tw-account-layout">
          <aside className="tw-card tw-account-side">
            <div className="tw-avatar">
              {userData.profilePhotoUrl ? <img src={userData.profilePhotoUrl} alt={userData.fullName} /> : <span>{initials}</span>}
              <label className="tw-avatar-upload" title="Upload photo">
                <i className={`fa-solid ${uploadingPhoto ? 'fa-spinner fa-spin' : 'fa-camera'}`} />
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoUpload} disabled={uploadingPhoto} hidden />
              </label>
            </div>
            <h2>{userData.fullName || 'Traveler'}</h2>
            <p className="tw-muted">{userData.email}</p>
            <small className="tw-muted">JPG, PNG or WEBP · max 2MB</small>

            <div className="tw-account-stats">
              <div>
                <strong>{hiredBookings.length}</strong>
                <span>Bookings</span>
              </div>
              <div>
                <strong>${totalSpent.toFixed(0)}</strong>
                <span>Spent</span>
              </div>
            </div>

            <nav className="tw-account-actions">
              <Link to="/tourguide">
                <i className="fa-solid fa-compass" /> Book a new tour
              </Link>
              <button type="button" onClick={openPasswordModal}>
                <i className="fa-solid fa-key" /> Change password
              </button>
              <button type="button" onClick={handleLogout} disabled={loggingOut}>
                <i className="fa-solid fa-arrow-right-from-bracket" /> {loggingOut ? 'Logging out…' : 'Log out'}
              </button>
            </nav>
          </aside>

          <div className="tw-account-main">
            <div className="tw-card">
              <div className="tw-card-head">
                <h3>Personal information</h3>
                <div className="tw-card-head-actions">
                  {isEditing && (
                    <button type="button" className="tw-btn tw-btn-primary tw-btn-sm" onClick={handleSave} disabled={savingProfile}>
                      {savingProfile ? 'Saving…' : 'Save changes'}
                    </button>
                  )}
                  <button type="button" className="tw-btn tw-btn-outline tw-btn-sm" onClick={handleEdit}>
                    {isEditing ? 'Cancel' : (
                      <>
                        <i className="fa-solid fa-pen" /> Edit
                      </>
                    )}
                  </button>
                </div>
              </div>
              <div className="tw-row">
                {fields.map(f => (
                  <div className="tw-field" key={f.name}>
                    <label htmlFor={`p-${f.name}`}>{f.label}</label>
                    {isEditing ? (
                      <input
                        id={`p-${f.name}`}
                        name={f.name}
                        type={f.type}
                        value={userData[f.name]}
                        onChange={handleChange}
                        placeholder={f.placeholder}
                      />
                    ) : (
                      <p className="tw-readonly">{userData[f.name] || <span className="tw-muted">Not provided</span>}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="tw-card">
              <div className="tw-card-head">
                <h3>My booked guides</h3>
                <button type="button" className="tw-btn tw-btn-outline tw-btn-sm" onClick={fetchHiredGuides} disabled={loadingBookings}>
                  <i className="fa-solid fa-rotate" /> Refresh
                </button>
              </div>

              {loadingBookings ? (
                <p className="tw-muted">Loading your bookings…</p>
              ) : bookingsError ? (
                <div className="tw-alert error">{bookingsError}</div>
              ) : hiredBookings.length === 0 ? (
                <div className="tw-status small">
                  <i className="fa-solid fa-suitcase-rolling" />
                  <h3>No bookings yet</h3>
                  <p>Find a destination and book your first local guide.</p>
                  <Link to="/tourguide" className="tw-btn tw-btn-primary">
                    Browse tours
                  </Link>
                </div>
              ) : (
                <ul className="tw-bookings">
                  {hiredBookings.map(b => (
                    <li key={b.id}>
                      <img src={b.guide?.photo || '/images/img.jpg'} alt={b.guide?.name || 'Guide'} />
                      <div className="tw-booking-info">
                        <strong>{b.guide?.name || 'Tour guide'}</strong>
                        <span>
                          <i className="fa-solid fa-location-dot" /> {b.guide?.location || 'N/A'}
                        </span>
                        <small>
                          {b.days} day{b.days === 1 ? '' : 's'} · booked {formatBookedDate(b.paid_at)} · #{b.transaction_id}
                        </small>
                      </div>
                      <div className="tw-booking-side">
                        <strong>{formatAmount(b.amount, b.currency)}</strong>
                        <span className={`tw-badge ${String(b.status).toLowerCase()}`}>{b.status}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {showPasswordModal && (
        <div className="tw-modal-backdrop" onClick={() => closePasswordModal()}>
          <form className="tw-modal" onClick={e => e.stopPropagation()} onSubmit={handleChangePassword}>
            <div className="tw-card-head">
              <h3>Change password</h3>
              <button type="button" onClick={() => closePasswordModal()} aria-label="Close">
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
            {passwordError && <div className="tw-alert error">{passwordError}</div>}
            <div className="tw-field">
              <label htmlFor="currentPassword">Current password</label>
              <input id="currentPassword" name="currentPassword" type="password" value={passwordData.currentPassword} onChange={handlePasswordInputChange} autoComplete="current-password" />
            </div>
            <div className="tw-field">
              <label htmlFor="newPassword">New password</label>
              <input id="newPassword" name="newPassword" type="password" value={passwordData.newPassword} onChange={handlePasswordInputChange} autoComplete="new-password" />
            </div>
            <div className="tw-field">
              <label htmlFor="confirmPassword">Confirm new password</label>
              <input id="confirmPassword" name="confirmPassword" type="password" value={passwordData.confirmPassword} onChange={handlePasswordInputChange} autoComplete="new-password" />
            </div>
            <button type="submit" className="tw-btn tw-btn-primary tw-btn-block" disabled={updatingPassword}>
              {updatingPassword ? 'Updating…' : 'Update password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Profile;
