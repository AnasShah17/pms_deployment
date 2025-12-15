import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import AreaDetails from './pages/AreaDetails';
import Booking from './pages/Booking';
// Placeholder pages
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminAreas from './pages/AdminAreas';
import AdminFeedback from './pages/AdminFeedback';
import Feedback from './pages/Feedback';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/area/:id" element={<AreaDetails />} />
            <Route path="/book/:areaId/:slotId" element={<Booking />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/areas" element={<AdminAreas />} />
            <Route path="/admin/feedback" element={<AdminFeedback />} />
          </Routes>
        </main>
      </AuthProvider>
    </Router>
  );
}

export default App;
