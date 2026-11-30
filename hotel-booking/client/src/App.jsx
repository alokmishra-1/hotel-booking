import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

// Temporary pages, test ke liye (Step 10 aur 11 mein asli banenge)
const MyBookings = () => <div className="container"><h2>My Bookings</h2></div>;
const Admin = () => <div className="container"><h2>Admin Dashboard</h2></div>;

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/my-bookings"
          element={<ProtectedRoute><MyBookings /></ProtectedRoute>}
        />
        <Route
          path="/admin"
          element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>}
        />

        <Route path="*" element={<div className="container"><h2>404 - Page not found</h2></div>} />
      </Routes>
    </>
  );
}