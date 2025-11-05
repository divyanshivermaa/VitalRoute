import { useEffect, useState } from 'react';

const BookingSuccessScreen = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('bookingSuccessData');
      if (raw) setData(JSON.parse(raw));
    } catch {}
  }, []);

  if (!data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold text-primary mb-4">Booking Confirmed</h1>
        <p className="text-gray-600">We're preparing your confirmation details...</p>
      </div>
    );
  }

  // Helper functions
  const fmt = (v, suffix = '') => (v === 0 || v) ? `${v}${suffix}` : '-';
  const price = (data.price) ? `₹ ${data.price}` : '-';

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-green-700 mb-2">Booking Confirmed. Ambulance En Route.</h1>
      <p className="text-gray-600 mb-6">Your ambulance has been dispatched.</p>

      <div className="grid grid-cols-1 gap-4">
        <div className="card">
          <h2 className="text-xl font-semibold text-primary mb-2">Hospital</h2>
          <p className="text-gray-800">{data.hospitalName}</p>
        </div>
        
        <div className="card grid grid-cols-2 gap-4">
          <div>
            <div className="text-gray-600 text-sm">Fare</div>
            <div className="text-2xl font-bold">{price}</div>
          </div>
          <div>
            <div className="text-gray-600 text-sm">ETA</div>
            <div className="text-xl font-semibold">{fmt(data.etaMin, ' min')}</div>
          </div>
          <div>
            <div className="text-gray-600 text-sm">Distance</div>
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

      <div className="mt-6">
        <a href="/routing" className="text-blue-600 hover:underline">Back to search</a>
      </div>
    </div>
  );
};

export default BookingSuccessScreen;
