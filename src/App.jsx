// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Pages
import Home from "./pages/Home.jsx";
import UserDashboard from "./pages/UserDashboard.jsx";
import DriverDashboard from "./pages/DriverDashboard.jsx";
import BookingPage from "./pages/BookingPage.jsx";
import PaymentPage from "./pages/PaymentPage.jsx";
import BookedRides from "./pages/BookedRides.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

// Components
import Navbar from "./components/Navbar.jsx";
import UserLoginAndRegister from "./components/Auth/UserLoginAndRegister.jsx";
import DriverAuth from "./components/Auth/DriverAuth.jsx";
import AdminLogin from "./components/Auth/AdminLogin.jsx";
import FeedbackPage from "./pages/FeedbackPage";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />

        {/* User Flow */}
        <Route path="/user/auth" element={<UserLoginAndRegister />} />
        <Route path="/user/dashboard" element={<UserDashboard />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/payment/:bookingId" element={<PaymentPage />} />
        <Route path="/booked-rides" element={<BookedRides />} />

        {/* Driver Flow */}
        <Route path="/driver/auth" element={<DriverAuth />} />
        <Route path="/driver/dashboard" element={<DriverDashboard />} />

        {/* Admin Flow */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/feedback" element={<FeedbackPage />} />


        {/* Redirect unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App; // ✅ very important
