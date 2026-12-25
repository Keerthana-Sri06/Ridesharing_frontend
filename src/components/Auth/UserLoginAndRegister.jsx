import { useState } from "react";
import { loginUser, registerUser } from "../../services/auth";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com"; // 👈 Import emailjs
import "./AuthForm.css";

// 🔑 EmailJS credentials
const SERVICE_ID = "service_grrb5w4";
const TEMPLATE_ID = "template_x9f7xd2";
const PUBLIC_KEY = "4Z3BsiO6QHzkLBzxl";

export default function UserLoginAndRegister() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isLogin) {
        // 🔑 LOGIN
        const response = await loginUser({ email, password });
        console.log("✅ User login success:", response.data);

        // ✅ Save session to localStorage
        localStorage.setItem("session", JSON.stringify(response.data));

        navigate("/user/dashboard");
      } else {
        // 🔑 REGISTER
        const userData = { name, email, password, phone };
        const response = await registerUser(userData);
        console.log("✅ User registered:", response.data);

        // ✅ Save session to localStorage
        localStorage.setItem("session", JSON.stringify(response.data));

        // ✉️ Send Welcome Email
        await emailjs.send(
          SERVICE_ID,
          TEMPLATE_ID,
          {
            name: name,
            email: email,
          },
          PUBLIC_KEY
        );

        console.log("📩 Welcome email sent to:", email);

        navigate("/user/dashboard");
      }
    } catch (error) {
      console.error("❌ Auth failed:", error.response?.data || error.message);
      alert("Authentication failed. Check console.");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{isLogin ? "User Login" : "User Registration"}</h2>
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </>
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">{isLogin ? "Login" : "Register"}</button>
        </form>
        <p className="switch-link" onClick={() => setIsLogin(!isLogin)}>
          {isLogin
            ? "Don't have an account? Register"
            : "Already have an account? Login"}
        </p>
      </div>
    </div>
  );
}
