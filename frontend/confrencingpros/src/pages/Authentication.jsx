import { useContext, useState } from "react";
import "./Authentication.css";
import logo from "../utils/confreneview.png";
import { AuthContext } from "../contexts/AuthContext.js";

export default function Authentication() {
  const { handleRegister, handleLogin } = useContext(AuthContext);
  const [formType, setFormType] = useState("signup");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setNotice("");
  };

  const getPasswordStrength = () => {
    const password = form.password;
    if (!password) return { score: 0, label: "", color: "" };

    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[!@#$%^&*]/.test(password)) strength++;

    const strengthMap = {
      0: { label: "Very Weak", color: "#ff6b6b" },
      1: { label: "Weak", color: "#fa5252" },
      2: { label: "Fair", color: "#ffa94d" },
      3: { label: "Good", color: "#74b9ff" },
      4: { label: "Strong", color: "#55efc4" },
      5: { label: "Very Strong", color: "#00b894" }
    };

    return { score: strength, ...strengthMap[strength] };
  };

  const validate = () => {
    const newErrors = {};

    if (formType === "signup" && !form.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = "Enter a valid email address";
    }

    if (formType === "signup") {
      if (getPasswordStrength().score < 5) {
        newErrors.password = "Use at least 8 characters, including uppercase, lowercase, a number, and a special character (!@#$%^&*)";
      }
    } else if (form.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setLoading(true);
      if (formType === "signup") {
        const result = await handleRegister(form.name, form.email, form.password);
        setNotice(result || "Account created. You can now sign in.");
        setForm({ name: "", email: form.email, password: "" });
        setFormType("signin");
      } else {
        await handleLogin(form.email, form.password);
      }
    } catch (error) {
      setNotice(error?.response?.data?.message || "Unable to complete the request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const switchToSignin = () => {
    setFormType("signin");
    setForm({ name: "", email: "", password: "" });
    setErrors({});
    setNotice("");
  };

  const switchToSignup = () => {
    setFormType("signup");
    setForm({ name: "", email: "", password: "" });
    setErrors({});
    setNotice("");
  };

  return (
    <main className="container">
      <div className="logo">
        <img src={logo} alt="Conferencing Pro" />
      </div>

      <div className="form-box">
        <h2>
          {formType === "signup" ? (
            <>
              Sign <span>Up</span>
            </>
          ) : (
            "Sign In"
          )}
        </h2>

        <form onSubmit={handleSubmit}>
          {notice && <p className="auth-notice" role="status">{notice}</p>}
          {formType === "signup" && (
            <div>
              <input
                name="name"
                className="auth-input"
                autoComplete="name"
                required
                maxLength={100}
                placeholder="Name"
                value={form.name}
                onChange={handleChange}
              />
              {errors.name && <p className="error">{errors.name}</p>}
            </div>
          )}

          <div>
            <input
              name="email"
              className="auth-input"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="Email address"
              value={form.email}
              onChange={handleChange}
            />
            {errors.email && <p className="error">{errors.email}</p>}
          </div>

          <div>
            <input
              name="password"
              className="auth-input"
              type="password"
              autoComplete={formType === "signup" ? "new-password" : "current-password"}
              required
              minLength={8}
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
            />
            {formType === "signup" && form.password && (
              <div style={{ marginTop: "8px" }}>
                <div style={{ fontSize: "12px", marginBottom: "5px" }}>
                  Strength: <span style={{ color: getPasswordStrength().color, fontWeight: "bold" }}>
                    {getPasswordStrength().label}
                  </span>
                </div>
                <div style={{ 
                  width: "100%", 
                  height: "6px", 
                  backgroundColor: "#e0e0e0", 
                  borderRadius: "3px",
                  overflow: "hidden"
                }}>
                  <div style={{
                    width: `${(getPasswordStrength().score / 5) * 100}%`,
                    height: "100%",
                    backgroundColor: getPasswordStrength().color,
                    transition: "width 0.3s ease"
                  }}></div>
                </div>
                <div style={{ fontSize: "11px", color: "#666", marginTop: "8px", lineHeight: "1.4" }}>
                  <div>✓ At least 8 characters {form.password.length >= 8 ? "✓" : "✗"}</div>
                  <div>✓ Uppercase letter {/[A-Z]/.test(form.password) ? "✓" : "✗"}</div>
                  <div>✓ Lowercase letter {/[a-z]/.test(form.password) ? "✓" : "✗"}</div>
                  <div>✓ Number {/[0-9]/.test(form.password) ? "✓" : "✗"}</div>
                  <div>✓ Special character (!@#$%^&*) {/[!@#$%^&*]/.test(form.password) ? "✓" : "✗"}</div>
                </div>
              </div>
            )}
            {errors.password && <p className="error">{errors.password}</p>}
          </div>

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Loading..." : (formType === "signup" ? "Create Account" : "Login")}
          </button>
        </form>

        <div className="toggle-text">
          <button
            type="button"
            className={formType === "signin" ? "active" : ""}
            onClick={switchToSignin}
          >
            Sign In
          </button>

          <span className="divider"> | </span>

          <button
            type="button"
            className={formType === "signup" ? "active" : ""}
            onClick={switchToSignup}
          >
            Sign Up
          </button>
        </div>
      </div>
    </main>
  );
}