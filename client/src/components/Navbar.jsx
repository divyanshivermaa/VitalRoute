import { Link, useLocation } from 'react-router-dom'

const Navbar = () => {
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-primary shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">VR</span>
              </div>
              <span className="text-white text-xl font-bold">VitalRoute</span>
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              to="/"
              className={`px-4 py-2 rounded-lg transition-colors ${
                isActive('/')
                  ? 'bg-accent text-white'
                  : 'text-gray-300 hover:bg-primary-light hover:text-white'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/routing"
              className={`px-4 py-2 rounded-lg transition-colors ${
                isActive('/routing')
                  ? 'bg-accent text-white'
                  : 'text-gray-300 hover:bg-primary-light hover:text-white'
              }`}
            >
              Ambulance Routing
            </Link>
            <Link
              to="/symptom-search"
              className={`px-4 py-2 rounded-lg transition-colors ${
                isActive('/symptom-search')
                  ? 'bg-accent text-white'
                  : 'text-gray-300 hover:bg-primary-light hover:text-white'
              }`}
            >
              Symptom Search
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar

