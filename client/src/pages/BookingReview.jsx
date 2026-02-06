import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';

const BookingReview = () => {
  const [data, setData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [userData, setUserData] = useState(null);
  const { user } = useAuth();

  // Load booking data from sessionStorage
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('bookingReviewData');
      if (raw) setData(JSON.parse(raw));
    } catch { }
  }, []);

  // Fetch user data if not available from AuthContext
  useEffect(() => {
    const fetchUserData = async () => {
      // If we have user from AuthContext, use it
      if (user) {
        setUserData(user);
        return;
      }

      // Otherwise fetch from API
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (res.ok) {
          const profile = await res.json();
          const u = profile.user || profile.data || profile;
          setUserData(u);
        }
      } catch (err) {
        console.error('Failed to fetch user data:', err);
      }
    };

    fetchUserData();
  }, [user]);

  const handleConfirmBooking = async () => {
    setError('');
    setSubmitting(true);

    try {
      if (!data) throw new Error('No booking data found');

      const payload = {
        hospitalId: data.hospitalId,
        hospitalName: data.hospitalName,
        userLat: data.userLat,
        userLng: data.userLng,
        patientCondition: data.patientCondition,
        ambulanceType: data.ambulanceType,
        priorityLevel: data.priorityLevel
      };

      const res = await fetch('/api/ambulance/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Booking failed');
      }

      // Get booking response
      const bookingResponse = await res.json();

      // Prepare confirmation data with user info
      const extractName = (u) => {
        if (!u) return '';
        const first = u.firstName || u.given_name || '';
        const last = u.lastName || u.family_name || '';
        const composed = `${first} ${last}`.trim();
        return u.fullName || u.full_name || u.displayName || u.name || composed || 'User';
      };

      const extractPhone = (u) => {
        if (!u) return '';
        return u.phone || u.phoneNumber || u.mobile || u.contact || '';
      };

      const confirmationData = {
        statusText: 'Booking Confirmed. Ambulance En Route.',
        hospitalName: data.hospitalName,
        hospitalAddress: data.hospitalAddress,
        distanceKm: data.distanceKm,
        etaMin: data.etaMin,
        price: data.price,
        patientName: extractName(userData),
        phone: extractPhone(userData),
        bookingId: bookingResponse.bookingId || bookingResponse.id || 'BK' + Date.now(),
        ambulanceType: data.ambulanceType,
        priorityLevel: data.priorityLevel,
        patientCondition: data.patientCondition
      };

      // Store confirmation data and navigate
      sessionStorage.setItem('bookingConfirmation', JSON.stringify(confirmationData));
      window.location.href = '/booking/confirmation';

    } catch (e) {
      setError(e.message || 'Failed to book ambulance. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold text-primary mb-4">Review</h1>
        <p className="text-gray-600">No booking data found.</p>
      </div>
    );
  }

  // Helper functions
  const fmt = (v, suffix = '') => (v === 0 || v) ? `${v}${suffix}` : '-';
  const price = (data.price) ? `₹ ${data.price}` : '₹ 500';

  // Extract user information
  const extractName = (u) => {
    if (!u) return '-';
    const first = u.firstName || u.given_name || '';
    const last = u.lastName || u.family_name || '';
    const composed = `${first} ${last}`.trim();
    return u.fullName || u.full_name || u.displayName || u.name || composed || '-';
  };

  const extractPhone = (u) => {
    if (!u) return '-';
    return u.phone || u.phoneNumber || u.mobile || u.contact || '-';
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-primary mb-2">Review Your Booking Details</h1>
      <p className="text-gray-600 mb-6">Please review the details below before confirming.</p>

      <div className="grid grid-cols-1 gap-4">
        <div className="card">
          <h2 className="text-xl font-semibold text-primary mb-2">Hospital Information</h2>
          <p className="text-gray-800 font-medium">{data.hospitalName}</p>
          {data.hospitalAddress && (
            <p className="text-gray-600 text-sm mt-1">{data.hospitalAddress}</p>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-primary mb-4">Route & Service Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-gray-600 text-sm">Estimated Fare</div>
              <div className="text-2xl font-bold text-green-700">{price}</div>
            </div>
            <div>
              <div className="text-gray-600 text-sm">Estimated Time</div>
              <div className="text-xl font-semibold">{fmt(data.etaMin, ' min')}</div>
            </div>
            <div>
              <div className="text-gray-600 text-sm">Estimated Distance</div>
              <div className="text-xl font-semibold">{fmt(data.distanceKm, ' km')}</div>
            </div>
            <div>
              <div className="text-gray-600 text-sm">Ambulance Type</div>
              <div className="text-xl font-semibold">{data.ambulanceType || 'BLS'}</div>
            </div>
            <div>
              <div className="text-gray-600 text-sm">Priority Level</div>
              <div className="text-xl font-semibold">{data.priorityLevel || 'Medium'}</div>
            </div>
            <div>
              <div className="text-gray-600 text-sm">Patient Condition</div>
              <div className="text-xl font-semibold">{data.patientCondition || 'Emergency'}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-primary mb-4">Patient Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-gray-600 text-sm">Patient Name</div>
              <div className="text-lg font-semibold">{extractName(userData)}</div>
            </div>
            <div>
              <div className="text-gray-600 text-sm">Contact Phone</div>
              <div className="text-lg font-semibold">{extractPhone(userData)}</div>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-6 text-red-600 text-sm">{error}</div>
      )}

      <button
        className={`w-full py-3 rounded-lg font-semibold mt-6 ${submitting ? 'bg-gray-300 text-gray-600' : 'bg-primary text-white hover:bg-primary-dark'}`}
        disabled={submitting}
        onClick={handleConfirmBooking}
      >
        {submitting ? 'Processing...' : 'Confirm Ambulance Booking'}
      </button>

      <div className="mt-4">
        <a href="/routing" className="text-blue-600 hover:underline">Back to search</a>
      </div>
    </div>
  );
};

export default BookingReview;
