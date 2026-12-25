import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./BookedRides.css";

const API_BASE = "http://localhost:8080/api/bookings"; // backend bookings endpoint

export default function BookedRides() {
  const [bookings, setBookings] = useState([]);
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const session = JSON.parse(localStorage.getItem("session") || "null");
    if (!session || !session.id) {
      alert("❌ Please log in to see your bookings!");
      navigate("/login");
      return;
    }

    fetchBookings(session.id);
  }, [navigate]);

  const fetchBookings = async (userId) => {
    try {
      const res = await axios.get(`${API_BASE}/user/${userId}`);
      setBookings(res.data);
      setMsg(res.data.length === 0 ? "No rides booked yet." : "");
    } catch (err) {
      console.error("Error fetching booked rides:", err);
      setMsg("❌ Could not fetch booked rides.");
    }
  };

  const cancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;

    try {
      await axios.delete(`${API_BASE}/cancel/${bookingId}`);
      alert("✅ Booking canceled successfully!");
      // Refresh the bookings list
      const session = JSON.parse(localStorage.getItem("session") || "null");
      if (session?.id) fetchBookings(session.id);
    } catch (err) {
      console.error("Error canceling booking:", err);
      alert("❌ Could not cancel booking.");
    }
  };

  return (
    <div className="booked-rides-page">
      <h2>📋 My Booked Rides</h2>
      {msg && <p>{msg}</p>}

      {bookings.map((b) => (
        <div key={b.id} className="booking-card">
          <p>
            <strong>{b.ride.source}</strong> → <strong>{b.ride.destination}</strong>
          </p>
          <p>🕒 Departure: {new Date(b.ride.dateTime).toLocaleString()}</p>
          <p>💺 Seats Booked: {b.seatsBooked}</p>
          <p>💰 Total Fare: ₹{b.totalFare}</p>
          <p>📌 Booking ID: {b.id}</p>
          <p>📌 Status: {b.status}</p>

          {b.status !== "CANCELED" && (
            <button
              className="cancel-btn"
              onClick={() => cancelBooking(b.id)}
            >
              ❌ Cancel Booking
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
