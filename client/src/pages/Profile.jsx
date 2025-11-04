import { useAuth } from '../context/AuthContext'

const Profile = () => {
  const { user } = useAuth()

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-2xl font-bold text-primary">You are not logged in.</h1>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-primary mb-6">My Profile</h1>
      <div className="card space-y-3">
        <div>
          <div className="text-gray-500 text-xs">Full Name</div>
          <div className="text-gray-900 font-semibold">{user.fullName || '-'}</div>
        </div>
        <div>
          <div className="text-gray-500 text-xs">Phone Number</div>
          <div className="text-gray-900 font-semibold">{user.phone || '-'}</div>
        </div>
        <div>
          <div className="text-gray-500 text-xs">Email Address</div>
          <div className="text-gray-900 font-semibold">{user.email || '-'}</div>
        </div>
      </div>
      <p className="text-sm text-gray-500 mt-3">These fields can be pre-filled in future flows and edited later.</p>
    </div>
  )
}

export default Profile



