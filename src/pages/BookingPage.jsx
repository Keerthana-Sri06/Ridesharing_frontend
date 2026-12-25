import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./BookingPage.css";

const API_BASE = "http://localhost:8080/api/bookings";
const REVIEW_API = "http://localhost:8080/api/reviews"; // new review endpoint

export default function BookingPage() {
  const [ride, setRide] = useState(null);
  const [seatsToBook, setSeatsToBook] = useState(1);
  const [fare, setFare] = useState(0);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const navigate = useNavigate();

  // Load selected ride from localStorage
  useEffect(() => {
    const selectedRideData = localStorage.getItem("selectedRide");
    let selectedRide = null;

    try {
      if (selectedRideData && selectedRideData !== "undefined" && selectedRideData !== "null") {
        selectedRide = JSON.parse(selectedRideData);
      }
    } catch (e) {
      console.error("Invalid ride data in localStorage:", e);
    }

    if (!selectedRide) {
      alert("❌ No ride selected!");
      navigate("/user/dashboard");
    } else {
      setRide(selectedRide);
      setFare(calculateFare(selectedRide, 1));
    }
  }, [navigate]);

  // Calculate fare
  const calculateFare = (rideObj, seats) => {
    const distanceKm = rideObj.distance || 0;
    const farePerKmPerSeat = rideObj.farePerKmPerSeat || 0;
    return Number((distanceKm * farePerKmPerSeat * seats).toFixed(2));
  };

  // Confirm booking
  const confirmBooking = async () => {
    if (!ride) return;

    const sessionData = localStorage.getItem("session");
    const session = sessionData ? JSON.parse(sessionData) : null;

    if (!session?.id) {
      alert("❌ User not logged in!");
      navigate("/login");
      return;
    }

    if (seatsToBook > ride.availableSeats) {
      alert(`❌ Only ${ride.availableSeats} seats available!`);
      return;
    }

    try {
      const res = await axios.post(
        `${API_BASE}/create`,
        {},
        { params: { rideId: ride.id, userId: session.id, seatsBooked: seatsToBook } }
      );

      const booking = res.data;
      setBookingSuccess({
        id: booking.id,
        seats: booking.seatsBooked,
        amount: booking.amount,
        status: booking.status,
        rideId: booking.ride?.id,
      });
    } catch (err) {
      console.error("Booking error:", err.response?.data || err.message);
      alert(`❌ Error booking ride: ${err.response?.data || "Server error"}`);
    }
  };

  // Submit review
  const submitReview = async () => {
    if (!rating || !reviewText.trim()) {
      alert("⚠️ Please provide a rating and review.");
      return;
    }

    try {
      await axios.post(`${REVIEW_API}/create`, {}, {
        params: {
          bookingId: bookingSuccess.id,
          driverId: ride.driver?.id,
          userId: JSON.parse(localStorage.getItem("session")).id,
          rating,
          reviewText,
        },
      });

      setReviewSubmitted(true);
      alert("✅ Review submitted successfully!");
    } catch (err) {
      console.error("Review submission error:", err.response?.data || err.message);
      alert("❌ Failed to submit review. Please try again.");
    }
  };

  if (!ride) return null;

  return (
    <div className="booking-page">
      <h2>Confirm Your Ride</h2>
      <p>{ride.source} → {ride.destination}</p>
      <p>📏 Distance: {ride.distance} km</p>
      <p>💺 Available Seats: {ride.availableSeats}</p>

      {!bookingSuccess ? (
        <>
          <label>No. of Seats:</label>
          <input
            type="number"
            min="1"
            max={ride.availableSeats}
            value={seatsToBook}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (val >= 1 && val <= ride.availableSeats) {
                setSeatsToBook(val);
                setFare(calculateFare(ride, val));
              }
            }}
          />

          <p>💰 Total Fare: ₹{fare}</p>

          <button onClick={confirmBooking} className="confirm-btn">
            ✅ Confirm Booking
          </button>
        </>
      ) : (
        <div className="success-box">
          <p>✅ Booking {bookingSuccess.status === "PENDING_APPROVAL" ? "pending admin approval" : "confirmed"}!</p>
          <p><strong>Booking ID:</strong> {bookingSuccess.id}</p>
          <p><strong>Seats Booked:</strong> {bookingSuccess.seats}</p>
          <p><strong>Total Fare:</strong> ₹{bookingSuccess.amount}</p>

          {bookingSuccess.status === "BOOKED" && !reviewSubmitted && (
            <div className="review-section">
              <h3>Rate Your Driver</h3>
              <label>Rating:</label>
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} ★</option>)}
              </select>

              <label>Review:</label>
              <textarea
                placeholder="Write your feedback..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
              />

              <button onClick={submitReview} className="submit-review-btn">Submit Review</button>
            </div>
          )}

          {bookingSuccess.status !== "PENDING_APPROVAL" && (
            <button
              onClick={() => navigate(`/payment?amount=${bookingSuccess.amount}&bookingId=${bookingSuccess.id}`)}
              className="proceed-btn"
            >
              🚀 Proceed to Payment
            </button>
          )}
        </div>
      )}
    </div>
  );
}
