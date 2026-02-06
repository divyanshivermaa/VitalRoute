import { useState, useEffect } from 'react'
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { 
  TrendingUp, Users, Activity, Clock, MapPin, Star,
  Filter, Calendar, Download, RefreshCw
} from 'lucide-react'

const AnalyticsDashboard = () => {
  const [data, setData] = useState({
    searchTrends: [],
    hospitalMetrics: [],
    specialtyDistribution: [],
    userActivity: [],
    realTimeStats: {
      activeSearches: 0,
      totalHospitals: 30177,
      averageResponseTime: 0,
      successRate: 0
    }
  })
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('7d')
  const [selectedMetric, setSelectedMetric] = useState('all')

  // Mock data generation (in real app, this would come from API)
  useEffect(() => {
    generateMockData()
    setLoading(false)
  }, [timeRange])

  const generateMockData = () => {
    const searchTrends = Array.from({ length: 7 }, (_, i) => ({
      date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
      searches: Math.floor(Math.random() * 500) + 100,
      symptomSearches: Math.floor(Math.random() * 200) + 50,
      hospitalSearches: Math.floor(Math.random() * 300) + 50
    }))

    const hospitalMetrics = Array.from({ length: 10 }, (_, i) => ({
      name: `Hospital ${i + 1}`,
      searches: Math.floor(Math.random() * 1000) + 100,
      avgRating: (Math.random() * 2 + 3).toFixed(1),
      responseTime: Math.floor(Math.random() * 30) + 5,
      availability: Math.random() > 0.3
    }))

    const specialtyDistribution = [
      { name: 'Emergency Medicine', value: 35, color: '#ef4444' },
      { name: 'Cardiology', value: 25, color: '#3b82f6' },
      { name: 'Neurology', value: 20, color: '#10b981' },
      { name: 'Orthopedics', value: 15, color: '#f59e0b' },
      { name: 'Other', value: 5, color: '#6b7280' }
    ]

    const userActivity = Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      activeUsers: Math.floor(Math.random() * 100) + 20,
      newUsers: Math.floor(Math.random() * 30) + 5
    }))

    const realTimeStats = {
      activeSearches: Math.floor(Math.random() * 50) + 10,
      totalHospitals: 30177,
      averageResponseTime: Math.floor(Math.random() * 500) + 200,
      successRate: (Math.random() * 10 + 90).toFixed(1)
    }

    setData({
      searchTrends,
      hospitalMetrics,
      specialtyDistribution,
      userActivity,
      realTimeStats
    })
  }

  const exportData = (format) => {
    // In real app, this would export actual data
    console.log(`Exporting data as ${format}`)
  }

  const refreshData = () => {
    setLoading(true)
    setTimeout(() => {
      generateMockData()
      setLoading(false)
    }, 1000)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">Real-time insights and performance metrics</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          
          <button
            onClick={refreshData}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Real-time Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Searches</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{data.realTimeStats.activeSearches}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-green-600">+12% from last hour</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Hospitals</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{data.realTimeStats.totalHospitals.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <MapPin className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-gray-600">67.1% with coordinates</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Response Time</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{data.realTimeStats.averageResponseTime}ms</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-green-600">-8% faster</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{data.realTimeStats.successRate}%</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <Star className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-green-600">+2.3% improvement</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Search Trends */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Search Trends</h3>
            <button
              onClick={() => exportData('csv')}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.searchTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="searches" stroke="#3b82f6" name="Total Searches" />
              <Line type="monotone" dataKey="symptomSearches" stroke="#ef4444" name="Symptom Searches" />
              <Line type="monotone" dataKey="hospitalSearches" stroke="#10b981" name="Hospital Searches" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Specialty Distribution */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Specialty Distribution</h3>
            <button
              onClick={() => exportData('json')}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.specialtyDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {data.specialtyDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Hospital Performance */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Top Hospitals Performance</h3>
            <button
              onClick={() => exportData('csv')}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.hospitalMetrics}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="searches" fill="#3b82f6" name="Searches" />
              <Bar dataKey="responseTime" fill="#f59e0b" name="Response Time (ms)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* User Activity */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">User Activity (24h)</h3>
            <button
              onClick={() => exportData('csv')}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.userActivity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="activeUsers" stroke="#8b5cf6" name="Active Users" />
              <Line type="monotone" dataKey="newUsers" stroke="#06b6d4" name="New Users" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Metrics Table */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Performance Metrics</h3>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="px-3 py-1 border rounded text-sm"
            >
              <option value="all">All Metrics</option>
              <option value="search">Search Performance</option>
              <option value="hospital">Hospital Metrics</option>
              <option value="user">User Engagement</option>
            </select>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">Metric</th>
                <th className="text-left py-3 px-4">Current</th>
                <th className="text-left py-3 px-4">Previous</th>
                <th className="text-left py-3 px-4">Change</th>
                <th className="text-left py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-3 px-4">Search Success Rate</td>
                <td className="py-3 px-4">{data.realTimeStats.successRate}%</td>
                <td className="py-3 px-4">87.2%</td>
                <td className="py-3 px-4 text-green-600">+2.3%</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Good</span>
                </td>
              </tr>
              <tr className="border-b">
                <td className="py-3 px-4">Average Response Time</td>
                <td className="py-3 px-4">{data.realTimeStats.averageResponseTime}ms</td>
                <td className="py-3 px-4">543ms</td>
                <td className="py-3 px-4 text-green-600">-8%</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Good</span>
                </td>
              </tr>
              <tr className="border-b">
                <td className="py-3 px-4">Hospital Coverage</td>
                <td className="py-3 px-4">67.1%</td>
                <td className="py-3 px-4">65.8%</td>
                <td className="py-3 px-4 text-green-600">+1.3%</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">Improving</span>
                </td>
              </tr>
              <tr className="border-b">
                <td className="py-3 px-4">User Satisfaction</td>
                <td className="py-3 px-4">4.2/5</td>
                <td className="py-3 px-4">4.1/5</td>
                <td className="py-3 px-4 text-green-600">+0.1</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Good</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsDashboard
