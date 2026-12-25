import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { revokeSession } from "../services/auth";
import "./UserDashboard.css";

const API_BASE_RIDES = "http://localhost:8080/api/rides";
const API_BASE_BOOKINGS = "http://localhost:8080/api/bookings";
const API_BASE_FEEDBACK = "http://localhost:8080/api/feedbacks";

export default function UserDashboard() {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [rides, setRides] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [feedbacks, setFeedbacks] = useState({});
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const session = JSON.parse(localStorage.getItem("session"));

  // ------------------ Search Rides ------------------
  const searchRides = async () => {
    if (!source.trim() || !destination.trim()) {
      setMsg("⚠️ Please enter both source and destination.");
      return;
    }
    setLoading(true);
    setMsg("");
    try {
      const res = await axios.get(`${API_BASE_RIDES}/search`, {
        params: { source, destination },
      });
      setRides(res.data || []);
      if (!res.data.length) setMsg("No rides found.");
    } catch (err) {
      console.error(err);
      setMsg("❌ Error fetching rides.");
    } finally {
      setLoading(false);
    }
  };

  // ------------------ Fetch Bookings ------------------
  const fetchBookings = async () => {
    if (!session?.id) return;
    try {
      const res = await axios.get(`${API_BASE_BOOKINGS}/user/${session.id}`);
      setBookings(res.data);
      // fetch existing feedbacks for bookings
      const feedbackRes = await axios.get(`${API_BASE_FEEDBACK}/user/${session.id}`);
      const fbObj = {};
      feedbackRes.data.forEach((fb) => {
        fbObj[fb.booking.id] = { rating: fb.rating, review: fb.review };
      });
      setFeedbacks(fbObj);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // ------------------ Handle Feedback ------------------
  const handleFeedbackChange = (bookingId, field, value) => {
    setFeedbacks((prev) => ({
      ...prev,
      [bookingId]: { ...prev[bookingId], [field]: value },
    }));
  };

  const submitFeedback = async (bookingId, driverId) => {
    const fb = feedbacks[bookingId];
    if (!fb?.rating || !fb?.review) {
      alert("Please provide both rating and review.");
      return;
    }
    try {
      await axios.post(`${API_BASE_FEEDBACK}/create`, {
        userId: session.id,
        driverId,
        bookingId,
        rating: fb.rating,
        review: fb.review,
      });
      alert("✅ Feedback submitted!");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to submit feedback.");
    }
  };

  // ------------------ Logout ------------------
  const handleLogout = () => {
    revokeSession(); // tell the server to invalidate the token (best effort)
    localStorage.clear();
    navigate("/login");
  };

  const goToBookingPage = (ride) => {
    localStorage.setItem("selectedRide", JSON.stringify(ride));
    navigate("/booking");
  };

  return (
    <div className="user-dashboard">
      <h1 className="dashboard-title">🚖 User Dashboard</h1>

      {/* --- Section 1: Search Rides --- */}
      <section className="dashboard-section">
        <h2>Search Rides</h2>
        <div className="ride-search-form">
          <input
            type="text"
            placeholder="Source"
            value={source}
            onChange={(e) => setSource(e.target.value)}
          />
          <input
            type="text"
            placeholder="Destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
          <button onClick={searchRides}>{loading ? "Searching..." : "Search"}</button>
        </div>
        {msg && <p className="msg">{msg}</p>}
        <div className="rides-list">
          {rides.map((ride) => (
            <div key={ride.id} className="ride-card">
              <p>{ride.source} → {ride.destination}</p>
              <p>🕒 {new Date(ride.departureTime).toLocaleString()}</p>
              <p>💺 Seats: {ride.availableSeats}</p>
              <p>💰 Fare: ₹{(ride.distance * ride.farePerKmPerSeat).toFixed(2)}</p>
              <button onClick={() => goToBookingPage(ride)}>Book Ride</button>
            </div>
          ))}
        </div>
      </section>

      {/* --- Section 2: Booked Rides & Feedback --- */}
      <section className="dashboard-section">
        <button onClick={() => navigate("/feedback")}>Your Feedback</button>
        <h2>My Booked Rides & Feedback</h2>
        {bookings.length === 0 ? <p>No bookings found.</p> :
          bookings.map((b) => (
            <div key={b.id} className="booking-card">
              <p>
                {b.ride.source} → {b.ride.destination} | Seats: {b.seatsBooked} | Fare: ₹{b.amount}
              </p>
              <div className="feedback-form">
                <input
                  type="number"
                  min={1}
                  max={5}
                  placeholder="Rating 1-5"
                  value={feedbacks[b.id]?.rating || ""}
                  onChange={(e) => handleFeedbackChange(b.id, "rating", e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Write your review"
                  value={feedbacks[b.id]?.review || ""}
                  onChange={(e) => handleFeedbackChange(b.id, "review", e.target.value)}
                />
                <button onClick={() => submitFeedback(b.id, b.ride.driver.id)}>Submit Feedback</button>
              </div>
            </div>
          ))
        }
      </section>

      {/* --- Section 3: Logout --- */}
      <section className="dashboard-section logout-section">
        <button onClick={handleLogout}>🚪 Logout</button>
      </section>
    </div>
  );
}
