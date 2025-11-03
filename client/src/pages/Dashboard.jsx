import { Link } from 'react-router-dom'

const Dashboard = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-primary mb-2">Welcome to VitalRoute</h1>
        <p className="text-gray-600 text-lg">AI-Powered Healthcare Logistics Platform</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Ambulance Routing Card */}
        <Link to="/routing" className="card hover:shadow-xl transition-shadow cursor-pointer">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-16 h-16 bg-emergency rounded-lg flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-primary">AI-Optimized Routing</h2>
              <p className="text-gray-600">Find the fastest route for ambulances</p>
            </div>
          </div>
          <p className="text-gray-700">
            Our AI-powered routing system analyzes real-time traffic, distance, and hospital availability 
            to ensure ambulances reach their destination in the shortest time possible.
          </p>
        </Link>

        {/* Symptom Search Card */}
        <Link to="/symptom-search" className="card hover:shadow-xl transition-shadow cursor-pointer">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-16 h-16 bg-accent rounded-lg flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-primary">NLP Symptom Search</h2>
              <p className="text-gray-600">Natural language symptom analysis</p>
            </div>
          </div>
          <p className="text-gray-700">
            Use natural language processing to search for symptoms and get intelligent recommendations 
            for appropriate medical facilities and resources.
          </p>
        </Link>
      </div>

      {/* Stats Section */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card text-center">
          <div className="text-3xl font-bold text-accent mb-2">2,450+</div>
          <div className="text-gray-600">Successful Routes</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-emergency mb-2">98.5%</div>
          <div className="text-gray-600">On-Time Delivery</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-primary mb-2">15 min</div>
          <div className="text-gray-600">Average Response Time</div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

