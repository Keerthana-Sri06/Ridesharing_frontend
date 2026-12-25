import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginAdminAccount } from "../../services/auth";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); // clear previous error
    try {
      // JWT is stored by the service; the admin profile is saved under the same "admin" key as before
      const admin = await loginAdminAccount({ email, password });

      if (admin) {
        localStorage.setItem("admin", JSON.stringify(admin)); // save session
        navigate("/admin/dashboard");
      } else {
        setError("Invalid email or password.");
      }
    } catch (err) {
      if (err.response && err.response.status === 401) {
        setError("Invalid email or password.");
      } else if (err.response && (err.response.status === 403 || err.response.status === 429)) {
        setError(err.response.data?.message || "Access denied.");
      } else {
        setError("Server error. Please try again later.");
      }
      console.error("Login failed:", err);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #3a0ca3, #7209b7, #f72585)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Segoe UI, sans-serif",
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: "2rem",
          borderRadius: "14px",
          width: "380px",
          boxShadow: "0 6px 18px rgba(0,0,0,0.2)",
          textAlign: "center",
        }}
      >
        <h2 style={{ fontSize: "1.6rem", fontWeight: "700", marginBottom: "1rem" }}>
          🛠 Admin Login
        </h2>

        {error && (
          <p
            style={{
              color: "#e63946",
              marginBottom: "1rem",
              fontWeight: "500",
            }}
          >
            {error}
          </p>
        )}

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <input
            type="email"
            placeholder="Email"
            style={inputStyle}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            style={inputStyle}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="submit"
            style={buttonStyle}
            onMouseOver={(e) => (e.target.style.background = "#0056b3")}
            onMouseOut={(e) => (e.target.style.background = "#007bff")}
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

/* Inline reusable styles */
const inputStyle = {
  border: "1px solid #ccc",
  padding: "10px 12px",
  borderRadius: "8px",
  fontSize: "1rem",
  outline: "none",
  transition: "0.3s",
};

const buttonStyle = {
  background: "#007bff",
  color: "white",
  padding: "10px 12px",
  borderRadius: "8px",
  fontSize: "1rem",
  border: "none",
  cursor: "pointer",
  fontWeight: "600",
  transition: "0.3s",
};
