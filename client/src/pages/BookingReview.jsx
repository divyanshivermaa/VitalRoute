import { useEffect, useState } from 'react';

const BookingReview = () => {
  const [data, setData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('bookingReviewData');
      if (raw) setData(JSON.parse(raw));
    } catch {}
  }, []);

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
        patientCondition: data.patientCondition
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
      
      // Navigate to success screen on successful booking
      window.location.href = '/booking/success';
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

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-primary mb-2">Review Your Booking Details</h1>
      <p className="text-gray-600 mb-6">Please review the details below before confirming.</p>

      <div className="grid grid-cols-1 gap-4">
        <div className="card">
          <h2 className="text-xl font-semibold text-primary mb-2">Hospital</h2>
          <p className="text-gray-800">{data.hospitalName}</p>
        </div>
        
        <div className="card grid grid-cols-2 gap-4">
          <div>
            <div className="text-gray-600 text-sm">Estimated Fare</div>
            <div className="text-2xl font-bold">{price}</div>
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
            <div className="text-gray-600 text-sm">Booking ID</div>
            <div className="text-xl font-semibold">{data.bookingId || '--'}</div>
          </div>
        </div>
        
        <div className="card grid grid-cols-2 gap-4">
          <div>
            <div className="text-gray-600 text-sm">Patient Name</div>
            <div className="text-lg font-semibold">{data.patientName || '-'}</div>
          </div>
          <div>
            <div className="text-gray-600 text-sm">Contact Phone</div>
            <div className="text-lg font-semibold">{data.phone || '-'}</div>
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
        {submitting ? 'Processing...' : 'Confirm & Book Ambulance'}
      </button>

      <div className="mt-4">
        <a href="/routing" className="text-blue-600 hover:underline">Back to search</a>
      </div>
    </div>
  );
};

export default BookingReview;
