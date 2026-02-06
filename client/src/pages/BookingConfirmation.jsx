import { useEffect, useState } from 'react'

const BookingConfirmation = () => {
  const [data, setData] = useState(null)

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('bookingConfirmation')
      if (raw) setData(JSON.parse(raw))
    } catch { }
  }, [])

  // Fallback: if name/phone missing, fetch from session profile
  useEffect(() => {
    const needsProfile = !data || (!data.patientName && !data.phone)
    if (!needsProfile) return
    let cancelled = false
      ; (async () => {
        try {
          const res = await fetch('/api/auth/me', { credentials: 'include' })
          if (!res.ok) return
          const prof = await res.json()
          const u = prof.user || prof.data || prof
          const first = u.firstName || u.given_name || ''
          const last = u.lastName || u.family_name || ''
          const composed = `${first} ${last}`.trim()
          const name = u.fullName || u.full_name || u.displayName || u.name || composed || ''
          const phone = u.phone || u.phoneNumber || u.mobile || u.contact || ''
          if (!cancelled) {
            setData(prev => ({ ...(prev || {}), patientName: prev?.patientName || name, phone: prev?.phone || phone }))
          }
        } catch { }
      })()
    return () => { cancelled = true }
  }, [data])

  if (!data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold text-primary mb-4">Booking</h1>
        <p className="text-gray-600">No booking data found.</p>
      </div>
    )
  }

  // Helper fallbacks per spec
  const fmt = (v, suffix = '') => (v === 0 || v) ? `${v}${suffix}` : '-'
  const price = (data.price === 0 || data.price) ? `₹ ${data.price}` : '₹ 500'

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-green-700 mb-2">Booking is Confirmed!</h1>
      <p className="text-gray-600 mb-6">Your ambulance has been dispatched and is on the way.</p>

      <div className="grid grid-cols-1 gap-4">
        <div className="card">
          <h2 className="text-xl font-semibold text-primary mb-2">Hospital</h2>
          <p className="text-gray-800">{data.hospitalName}</p>
          {data.hospitalAddress && (
            <p className="text-gray-600 text-sm mt-1">{data.hospitalAddress}</p>
          )}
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
            <div className="text-xl font-semibold">{data.bookingId ?? '--'}</div>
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
  )
}

export default BookingConfirmation


