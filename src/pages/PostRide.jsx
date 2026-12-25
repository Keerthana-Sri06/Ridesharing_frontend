// src/pages/PostRide.jsx
import { useState } from "react";
import axios from "axios";
import "./DriverDashboard.css";

export default function PostRide() {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [availableSeats, setAvailableSeats] = useState("");
  const [carModel, setCarModel] = useState("");
  const [distanceKm, setDistanceKm] = useState("");
  const [farePerKmPerSeat, setFarePerKmPerSeat] = useState("");
  const [msg, setMsg] = useState("");

  const formatDateTime = (dt) => {
    if (!dt) return null;
    return dt.length === 16 ? dt + ":00" : dt;
  };

  const handlePostRide = async (e) => {
    e.preventDefault();
    setMsg("");

    // ✅ Safe JSON parse for session
    const sessionStr = localStorage.getItem("session");
    let session = null;
    try {
      session = sessionStr ? JSON.parse(sessionStr) : null;
    } catch (err) {
      console.error("Invalid session in localStorage:", err);
      session = null;
    }

    const driverId = session?.user?.id ?? session?.id ?? 1;
    console.log("Driver ID used:", driverId);

    const rideData = {
      source: source.trim(),
      destination: destination.trim(),
      distanceKm: distanceKm === "" ? 0.0 : Number(distanceKm),
      farePerKmPerSeat:
        farePerKmPerSeat === "" ? 0.0 : Number(farePerKmPerSeat),
      availableSeats: Number(availableSeats),
      dateTime: formatDateTime(dateTime),
      carModel: carModel.trim(),
      driverId: driverId,
    };

    try {
      const res = await axios.post(
        "http://localhost:8080/api/rides", // ✅ backend endpoint
        rideData,
        { headers: { "Content-Type": "application/json" } }
      );

      if (res?.data) {
        setMsg("✅ Ride posted successfully!");
        setSource("");
        setDestination("");
        setDateTime("");
        setAvailableSeats("");
        setCarModel("");
        setDistanceKm("");
        setFarePerKmPerSeat("");
        console.log("Ride response:", res.data); // debug
      } else {
        setMsg("❌ Failed to post ride (no data returned).");
      }
    } catch (err) {
      console.error("Post ride error:", err?.response?.data || err.message);
      setMsg(
        `❌ Error posting ride: ${
          err?.response?.data?.message ||
          err?.response?.data ||
          err.message
        }`
      );
    }
  };

  return (
    <div className="post-ride-page">
      <h2 className="form-title">🚗 Post a Ride</h2>

      <form onSubmit={handlePostRide} className="ride-form">
        <div className="form-group">
          <label>Source</label>
          <input
            value={source}
            onChange={(e) => setSource(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Destination</label>
          <input
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Departure Date & Time</label>
          <input
            type="datetime-local"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group half">
            <label>Available Seats</label>
            <input
              type="number"
              min="1"
              value={availableSeats}
              onChange={(e) => setAvailableSeats(e.target.value)}
              required
            />
          </div>
          <div className="form-group half">
            <label>Car Model</label>
            <input
              value={carModel}
              onChange={(e) => setCarModel(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group half">
            <label>Distance (km)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={distanceKm}
              onChange={(e) => setDistanceKm(e.target.value)}
              required
            />
          </div>
          <div className="form-group half">
            <label>Fare Per Km Per Seat (₹)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={farePerKmPerSeat}
              onChange={(e) => setFarePerKmPerSeat(e.target.value)}
              required
            />
          </div>
        </div>

        <button type="submit" className="post-btn">
          ✅ Post Ride
        </button>
      </form>

      {msg && <p className="status-msg">{msg}</p>}
    </div>
  );
}
