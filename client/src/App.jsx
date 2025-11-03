import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import HomePage from './pages/HomePage'
import AmbulanceRouting from './pages/AmbulanceRouting'
import SymptomSearch from './pages/SymptomSearch'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<><Navbar /><Dashboard /></>} />
          <Route path="/routing" element={<><Navbar /><AmbulanceRouting /></>} />
          <Route path="/symptom-search" element={<><Navbar /><SymptomSearch /></>} />
        </Routes>
      </div>
    </Router>
  )
}

export default App

