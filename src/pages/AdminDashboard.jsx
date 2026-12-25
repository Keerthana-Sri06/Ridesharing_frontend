import { useEffect, useState } from "react";
import axios from "axios";
import emailjs from "emailjs-com";

const SERVICE_ID = "service_grrb5w4";
const TEMPLATE_ID = "template_307uyba";
const PUBLIC_KEY = "4Z3BsiO6QHzkLBzxl";

const API_ADMIN = "http://localhost:8080/api/admin";
const API_FEEDBACK = "http://localhost:8080/api/feedbacks";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [rides, setRides] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [activeSection, setActiveSection] = useState("reports"); // reports, feedback, transactions
  const [loadingId, setLoadingId] = useState(null); // track which booking is processing

  const admin = JSON.parse(localStorage.getItem("admin"));

  useEffect(() => {
    if (!admin) return;

    axios.get(`${API_ADMIN}/users`).then((res) => setUsers(res.data));
    axios.get(`${API_ADMIN}/drivers`).then((res) => setDrivers(res.data));
    axios.get(`${API_ADMIN}/rides`).then((res) => setRides(res.data));
    axios.get(`${API_ADMIN}/bookings`).then((res) => setBookings(res.data));
    axios.get(`${API_FEEDBACK}/all`).then((res) => setFeedbacks(res.data));
  }, []);

  const approveBooking = async (id) => {
    try {
      setLoadingId(id);

      const res = await axios.put(`${API_ADMIN}/bookings/${id}/approve`);
      const updatedBooking = res.data;

      // update state
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: "APPROVED" } : b))
      );

      // ------------------
      // Mail to User
      // ------------------
      const userTemplateParams = {
        to_name: updatedBooking.user?.name || "User",
        to_email: updatedBooking.user?.email || "keerthanasris17@gmail.com",
        bookingId: updatedBooking.id,
        source: updatedBooking.ride?.source,
        destination: updatedBooking.ride?.destination,
        departureTime: updatedBooking.ride?.departureTime,
        seats: updatedBooking.seatsBooked,
        totalFare: updatedBooking.amount,
        paymentLink: `http://localhost:5173/payment/${updatedBooking.id}`, // only user gets this
      };

      await emailjs.send(SERVICE_ID, TEMPLATE_ID, userTemplateParams, PUBLIC_KEY);

      // ------------------
      // Mail to Driver
      // ------------------
      const driverTemplateParams = {
        to_name: "Driver",
        to_email: "keerthanacse05@gmail.com", // or updatedBooking.ride?.driver?.email
        bookingId: updatedBooking.id,
        source: updatedBooking.ride?.source,
        destination: updatedBooking.ride?.destination,
        departureTime: updatedBooking.ride?.departureTime,
        seats: updatedBooking.seatsBooked,
        totalFare: updatedBooking.amount,
        userName: updatedBooking.user?.name || "User", // only driver gets this
      };

      await emailjs.send(SERVICE_ID, TEMPLATE_ID, driverTemplateParams, PUBLIC_KEY);

      alert("Booking approved ✅ Emails sent to user & driver!");
    } catch (err) {
      console.error("Error approving booking or sending email:", err);
      alert("Failed to approve booking or send email ❌");
    } finally {
      setLoadingId(null);
    }
  };

  const calculateCommission = (amount) => Number((amount * 0.1).toFixed(2));

  if (!admin) {
    return (
      <p
        style={{
          textAlign: "center",
          marginTop: "3rem",
          fontSize: "1.2rem",
          color: "#ff4444",
        }}
      >
        ⚠ Please login as Admin first.
      </p>
    );
  }

  return (
    <div style={container}>
      <h1 style={title}>Welcome, {admin.name} 👋</h1>

      {/* Section Tabs */}
      <div style={tabs}>
        <button
          style={activeSection === "reports" ? tabActive : tab}
          onClick={() => setActiveSection("reports")}
        >
          📊 Reports
        </button>
        <button
          style={activeSection === "feedback" ? tabActive : tab}
          onClick={() => setActiveSection("feedback")}
        >
          ⭐ Feedback
        </button>
        <button
          style={activeSection === "transactions" ? tabActive : tab}
          onClick={() => setActiveSection("transactions")}
        >
          💰 Transactions
        </button>
      </div>

      {/* ------------------- Reports Section ------------------- */}
      {activeSection === "reports" && (
        <div style={sectionContainer}>
          <h2 style={sectionTitle}>Reports Overview</h2>

          {/* Users */}
          <div style={subSection}>
            <h3>👤 Users</h3>
            <ul>
              {users.map((u) => (
                <li key={u.id}>
                  {u.name} ({u.email})
                </li>
              ))}
            </ul>
          </div>

          {/* Drivers */}
          <div style={subSection}>
            <h3>🚗 Drivers</h3>
            <ul>
              {drivers.map((d) => (
                <li key={d.id}>
                  {d.name} ({d.email})
                </li>
              ))}
            </ul>
          </div>

          {/* Rides */}
          <div style={subSection}>
            <h3>🛣 Rides</h3>
            <ul>
              {rides.map((r) => (
                <li key={r.id}>
                  {r.source} → {r.destination} ({r.availableSeats} seats) | Fare
                  per seat: ₹{r.farePerKmPerSeat}
                </li>
              ))}
            </ul>
          </div>

          {/* Bookings */}
          <div style={subSection}>
            <h3>📑 Bookings</h3>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Ride</th>
                  <th>Seats</th>
                  <th>Total Fare</th>
                  <th>Admin Commission (10%)</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr
                    key={b.id}
                    style={{
                      background:
                        b.status === "APPROVED" ? "#e8f9f0" : "#fff",
                    }}
                  >
                    <td>{b.id}</td>
                    <td>{b.user?.name}</td>
                    <td>
                      {b.ride?.source} → {b.ride?.destination}
                    </td>
                    <td>{b.seatsBooked}</td>
                    <td>₹{b.amount}</td>
                    <td>₹{calculateCommission(b.amount)}</td>
                    <td>
                      <span
                        style={{
                          padding: "4px 10px",
                          borderRadius: "6px",
                          background:
                            b.status === "APPROVED"
                              ? "#2cb67d"
                              : "#ffb020",
                          color: "white",
                          fontWeight: "600",
                        }}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td>
                      {b.status !== "APPROVED" && (
                        <button
                          onClick={() => approveBooking(b.id)}
                          style={actionBtn}
                          disabled={loadingId === b.id}
                        >
                          {loadingId === b.id ? "Approving..." : "Approve"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ------------------- Feedback Section ------------------- */}
{/* ------------------- Feedback Section ------------------- */}
{activeSection === "feedback" && (
  <div style={sectionContainer}>
    <h2 style={sectionTitle}>User Feedback & Ratings</h2>
    <table style={tableStyle}>
      <thead>
        <tr>
          <th>User</th>
          <th>Rating</th>
          <th>Review</th>
        </tr>
      </thead>
      <tbody>
        {feedbacks && feedbacks.length > 0 ? (
          feedbacks.map((f) => (
            <tr key={f.id}>
              <td>{f.user ? f.user.name : "Anonymous"}</td>
              <td>{f.rating} ⭐</td>
              <td>{f.review || "—"}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="3" style={{ textAlign: "center", padding: "1rem", color: "#777" }}>
              No feedback available
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
)}



      {/* ------------------- Transactions Section ------------------- */}
      {activeSection === "transactions" && (
        <div style={sectionContainer}>
          <h2 style={sectionTitle}>Transactional History & Commission</h2>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>User</th>
                <th>Ride</th>
                <th>Total Fare</th>
                <th>Admin Commission (10%)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{b.user?.name}</td>
                  <td>
                    {b.ride?.source} → {b.ride?.destination}
                  </td>
                  <td>₹{b.amount}</td>
                  <td>₹{calculateCommission(b.amount)}</td>
                  <td>{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- Styles ---------------- */
const container = {
  padding: "2rem",
  fontFamily: "Segoe UI, sans-serif",
  minHeight: "100vh",
  background: "linear-gradient(135deg, #7f5af0, #2cb67d)",
  color: "#333",
};

const title = {
  fontSize: "2rem",
  fontWeight: "700",
  marginBottom: "1.5rem",
  color: "#fff",
};

const tabs = { display: "flex", gap: "1rem", marginBottom: "2rem" };
const tab = {
  padding: "0.6rem 1rem",
  borderRadius: "8px",
  cursor: "pointer",
  background: "#fff",
  fontWeight: "600",
};
const tabActive = { ...tab, background: "#2cb67d", color: "#fff" };

const sectionContainer = {
  background: "#fff",
  padding: "1.5rem",
  borderRadius: "12px",
  boxShadow: "0 6px 18px rgba(0, 0, 0, 0.1)",
  marginBottom: "2rem",
};
const sectionTitle = { fontSize: "1.5rem", fontWeight: "700", marginBottom: "1rem" };
const subSection = { marginBottom: "1rem" };

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: "0.8rem",
  textAlign: "left",
};
const actionBtn = {
  background: "#2cb67d",
  color: "#fff",
  padding: "6px 12px",
  borderRadius: "6px",
  border: "none",
  cursor: "pointer",
};
