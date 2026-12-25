import React, { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";

const PaymentPage = () => {
  const { bookingId } = useParams();
  const [searchParams] = useSearchParams();
  const [booking, setBooking] = useState(null);
  const [amount, setAmount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const amountFromQuery = searchParams.get("amount");
    if (amountFromQuery) setAmount(amountFromQuery);

    axios.get(`http://localhost:8080/api/bookings/${bookingId}`)
      .then(res => setBooking(res.data))
      .catch(err => console.error(err));
  }, [bookingId, searchParams]);

  const handlePayment = () => {
    axios.post(`http://localhost:8080/api/payments/${bookingId}`, { amount })
      .then(res => {
        alert("Payment Successful!");
        navigate(`/feedback/${bookingId}`);
      })
      .catch(err => {
        console.error(err);
        alert("Payment failed!");
      });
  };

  if (!booking) return <p>Loading booking details...</p>;

  return (
    <div style={{ maxWidth: "500px", margin: "50px auto", padding: "20px", border: "1px solid #ccc", borderRadius: "10px" }}>
      <h2>Payment for Booking #{booking.id}</h2>
      <p><strong>From:</strong> {booking.ride.source}</p>
      <p><strong>To:</strong> {booking.ride.destination}</p>
      <p><strong>Seats:</strong> {booking.seatsBooked}</p>
      <p><strong>Total Amount:</strong> ₹{amount}</p>

      <button onClick={handlePayment} style={{ padding: "10px 20px", background: "#28a745", color: "#fff", border: "none", borderRadius: "5px" }}>
        Pay Now
      </button>
    </div>
  );
};

export default PaymentPage;
