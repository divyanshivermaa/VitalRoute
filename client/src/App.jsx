import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import HomePage from './pages/HomePage';
import AmbulanceRouting from './pages/AmbulanceRouting';
import BookingReview from './pages/BookingReview';
import BookingSuccessScreen from './pages/BookingSuccessScreen';
import SymptomSearch from './pages/SymptomSearch';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import ForgotPassword from './pages/ForgotPassword';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<><Navbar /><Dashboard /></>} />
          <Route path="/routing" element={<><Navbar /><AmbulanceRouting /></>} />
          <Route path="/symptom-search" element={<><Navbar /><SymptomSearch /></>} />
          <Route path="/login" element={<><Navbar /><Login /></>} />
          <Route path="/signup" element={<><Navbar /><Signup /></>} />
          <Route path="/profile" element={<><Navbar /><Profile /></>} />
          <Route path="/forgot-password" element={<><Navbar /><ForgotPassword /></>} />
          <Route path="/booking/review" element={<><Navbar /><BookingReview /></>} />
          <Route path="/booking/success" element={<><Navbar /><BookingSuccessScreen /></>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
