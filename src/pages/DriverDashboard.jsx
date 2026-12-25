import { useState } from "react";
import axios from "axios";
import "./DriverDashboard.css";

export default function DriverDashboard() {
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [availableSeats, setAvailableSeats] = useState("");
  const [carModel, setCarModel] = useState("");
  const [distanceKm, setDistanceKm] = useState("");
  const [farePerKmPerSeat, setFarePerKmPerSeat] = useState("");
  const [msg, setMsg] = useState("");

  // Ensure datetime has seconds
  const formatDateTime = (dt) => (dt && dt.length === 16 ? dt + ":00" : dt);

  // Get driverId from localStorage (saved during login)
  const getDriverId = () => {
    const id = localStorage.getItem("driverId");
    return id ? Number(id) : 1; // fallback
  };

  const handlePostRide = async (e) => {
    e.preventDefault();
    setMsg("");

    const driverId = getDriverId();

    const rideData = {
      source: source.trim(),
      destination: destination.trim(),
      distance: distanceKm === "" ? 0.0 : Number(distanceKm),
      farePerKmPerSeat: farePerKmPerSeat === "" ? 0.0 : Number(farePerKmPerSeat),
      availableSeats: Number(availableSeats),
      departureTime: formatDateTime(dateTime),
      carModel: carModel.trim(),
      driver: { id: driverId }, // backend expects nested driver object
    };

    try {
      const res = await axios.post("http://localhost:8080/api/rides", rideData, {
        headers: { "Content-Type": "application/json" }, // ✅ no Authorization header
      });

      if (res.status === 200 || res.status === 201) {
        setMsg("✅ Ride posted successfully!");
        setSource("");
        setDestination("");
        setDateTime("");
        setAvailableSeats("");
        setCarModel("");
        setDistanceKm("");
        setFarePerKmPerSeat("");
      } else {
        setMsg("❌ Failed to post ride.");
      }
    } catch (err) {
      console.error("Post ride error:", err?.response?.data || err.message);
      setMsg(`❌ Error posting ride: ${err?.response?.data?.message || err.message}`);
    }
  };

  return (
    <div className="driver-dashboard">
      <video autoPlay loop muted className="bg-video">
        <source src="/assets/driver-bg.mp4" type="video/mp4" />
      </video>

      <div className="form-container">
        <h2 className="form-title">🚗 Post a Ride</h2>

        <form onSubmit={handlePostRide} className="ride-form">
          <div className="form-group">
            <label>Source</label>
            <input value={source} onChange={(e) => setSource(e.target.value)} required />
          </div>

          <div className="form-group">
            <label>Destination</label>
            <input value={destination} onChange={(e) => setDestination(e.target.value)} required />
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
              <input value={carModel} onChange={(e) => setCarModel(e.target.value)} required />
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
    </div>
  );
}
