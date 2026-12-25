import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Mail, Lock } from "lucide-react";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Demo account configuration
  const demoEmail = import.meta.env.VITE_DEMO_EMAIL;
  const demoPassword = import.meta.env.VITE_DEMO_PASSWORD;

  const demoEnabled =
    import.meta.env.MODE === "demo" &&
    Boolean(demoEmail && demoPassword);

  // Fill demo student credentials
  const handleDemoLogin = () => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post(
        "/auth/login",
        { email, password }
      );

      const { token, role, email: userEmail } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("email", userEmail);

      if (role === "ADMIN") {
        navigate("/");
      } else if (role === "STUDENT") {
        navigate("/student");
      } else {
        setError("Unknown user role");
      }
    } catch (err) {
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-logo">
          <GraduationCap size={38} />
        </div>

        <h1>EduManage</h1>

        <p className="login-subtitle">
          Student Management System
        </p>

        <form onSubmit={handleLogin}>

          <label>Email Address</label>

          <div className="login-input">
            <Mail size={18} />

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>

          <div className="login-input">
            <Lock size={18} />

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="login-error">{error}</p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login"}
          </button>

        </form>

        {/* Demo student account */}

        {demoEnabled && (
          <div className="demo-login-card">

            <h3>Try Demo Student Account</h3>

            <p>
              Explore EduManage using a sample student account.
            </p>

            <p>
              <strong>Email:</strong> {demoEmail}
            </p>

            <p>
              <strong>Password:</strong> {demoPassword}
            </p>

            <button
              type="button"
              className="demo-login-button"
              onClick={handleDemoLogin}
              disabled={loading}
            >
              Try Demo
            </button>

          </div>
        )}

        <p className="login-footer">
          © 2026 EduManage. All rights reserved.
        </p>

      </div>
    </div>
  );
}

export default Login;