// src/pages/FeedbackPage.jsx
import React, { useState } from "react";
import axios from "axios";

const FeedbackPage = () => {
  const session = JSON.parse(localStorage.getItem("session")); // ✅ contains user info
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!session?.id) {
      alert("User not logged in");
      return;
    }

    axios.post(`http://localhost:8080/api/feedback/user/${session.id}`, {
      rating,
      review
    })
    .then(() => {
      alert("✅ Feedback submitted successfully!");
      setRating(5);
      setReview("");
    })
    .catch((err) => {
      console.error(err);
      alert("❌ Failed to submit feedback.");
    });
  };

  return (
    <div style={{ maxWidth: "500px", margin: "50px auto", padding: "20px", border: "1px solid #ccc", borderRadius: "10px" }}>
      <h2>Give Your Feedback</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "15px" }}>
          <label>Rating: </label>
          <select value={rating} onChange={(e) => setRating(e.target.value)}>
            {[1, 2, 3, 4, 5].map(num => (
              <option key={num} value={num}>{num}</option>
            ))}
          </select>
        </div>
        <div style={{ marginBottom: "15px" }}>
          <label>Review:</label>
          <textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            rows="4"
            style={{ width: "100%" }}
          ></textarea>
        </div>
        <button type="submit" style={{ padding: "10px 20px", background: "#2d89ef", color: "#fff", border: "none", borderRadius: "5px" }}>
          Submit Feedback
        </button>
      </form>
    </div>
  );
};

export default FeedbackPage;
