import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useThemedStyles } from "../hooks/useThemedStyles";
import { useTheme } from "../contexts/ThemeContext";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    email: "",
  });
  const [touched, setTouched] = useState({
    username: false,
    password: false,
    confirmPassword: false,
    email: false,
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { colors } = useThemedStyles();
  const { darkMode, toggleDarkMode } = useTheme();

  const isSignup = !isLogin;

  const getPasswordStrength = (value: string) => {
    const checks = {
      length: value.length >= 10,
      upper: /[A-Z]/.test(value),
      lower: /[a-z]/.test(value),
      number: /[0-9]/.test(value),
      special: /[^A-Za-z0-9]/.test(value),
    };
    const score = Object.values(checks).filter(Boolean).length;
    if (!value) return { label: "", color: colors.textSecondary, score, checks };
    if (score >= 5) return { label: "Strong", color: colors.success, score, checks };
    if (score >= 3) return { label: "Medium", color: colors.accent, score, checks };
    return { label: "Weak", color: colors.error, score, checks };
  };

  const passwordStrength = getPasswordStrength(password);
  const isStrongEnough = isSignup ? passwordStrength.label === "Strong" : true;

  const disableSubmit =
    loading ||
    !username.trim() ||
    !password ||
    (isSignup ? password.length < 8 : false) ||
    (isSignup && (!email.trim() || !isStrongEnough || confirmPassword !== password)) ||
    Boolean(
      fieldErrors.username ||
      fieldErrors.password ||
      (isSignup && (fieldErrors.email || fieldErrors.confirmPassword))
    );

  const validate = () => {
    const nextErrors = { username: "", password: "", confirmPassword: "", email: "" };

    if (!username.trim()) {
      nextErrors.username = "Username is required.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (isSignup && password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    } else if (isSignup && !isStrongEnough) {
      nextErrors.password = "Use a stronger password (length 10+, upper, lower, number, symbol).";
    }

    if (!isLogin) {
      if (!email.trim()) {
        nextErrors.email = "Email is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        nextErrors.email = "Enter a valid email address.";
      }

      if (!confirmPassword) {
        nextErrors.confirmPassword = "Please confirm your password.";
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
    }

    setFieldErrors(nextErrors);
    return (
      !nextErrors.username &&
      !nextErrors.password &&
      !nextErrors.email &&
      !nextErrors.confirmPassword
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validate()) {
      setTouched({ username: true, password: true, confirmPassword: true, email: true });
      return;
    }

    setLoading(true);

    const endpoint = isLogin
      ? "http://127.0.0.1:8000/user/login/"
      : "http://127.0.0.1:8000/user/signup/";

    const body = isLogin
      ? { username, password }
      : { username, password, email };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (response.ok) {
        if (isLogin) {
          // Store token in localStorage
          localStorage.setItem("authToken", data.token);
          // Navigate to dashboard
          navigate("/");
        } else {
          // After successful signup, switch to login
          setIsLogin(true);
          setError("Account created successfully! Please log in.");
          setPassword("");
          setConfirmPassword("");
          setEmail("");
          setFieldErrors({ username: "", password: "", confirmPassword: "", email: "" });
          setTouched({ username: false, password: false, confirmPassword: false, email: false });
        }
      } else {
        setError(data.error || "An error occurred. Please try again.");
      }
    } catch {
      setError("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="h-screen w-screen flex items-center justify-center"
      style={{
        backgroundColor: colors.background,
        backgroundImage: darkMode
          ? `radial-gradient(1200px at 20% 20%, ${colors.accent}20, transparent), radial-gradient(900px at 80% 10%, ${colors.textSecondary}15, transparent)`
          : `radial-gradient(1200px at 20% 20%, ${colors.accent}25, transparent), radial-gradient(900px at 80% 10%, ${colors.textSecondary}12, transparent)`
      }}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-3xl shadow-2xl"
        style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}
      >
        {/* Left hero panel */}
        <div
          className="hidden lg:flex flex-col justify-center p-10"
          style={{
            background: `linear-gradient(135deg, ${colors.accent}25, ${colors.accent}10)`,
            borderRight: `1px solid ${colors.border}`,
          }}
        >
          <div>
            <p className="text-sm uppercase tracking-[0.2em] mb-3" style={{ color: colors.textSecondary }}>
              Trading Suite
            </p>
            <h2 className="text-4xl font-light leading-tight" style={{ color: colors.text }}>
              Secure access to your trading dashboard
            </h2>
            <p className="mt-4 text-base" style={{ color: colors.textSecondary }}>
              Manage portfolios, place orders, and monitor markets in one place. Seamless across light and dark themes.
            </p>
          </div>
        </div>

        {/* Right form panel */}
        <div className="p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between mb-10 gap-3">
            <div>
              <p className="text-sm" style={{ color: colors.textSecondary }}>Welcome</p>
              <h2 className="text-3xl font-light" style={{ color: colors.text }}>
                {isLogin ? "Sign in" : "Create account"}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleDarkMode}
                className="px-1 rounded-lg text-sm font-normal transition-colors"
                style={{
                  backgroundColor: colors.background,
                  color: colors.text,
                  border: `1px solid ${colors.border}`,
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background}
              >
                {darkMode ? "Light mode" : "Dark mode"}
              </button>
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                  setPassword("");
                  setConfirmPassword("");
                  setEmail("");
                  setFieldErrors({ username: "", password: "", confirmPassword: "", email: "" });
                  setTouched({ username: false, password: false, confirmPassword: false, email: false });
                }}
                className="px-1 rounded-lg text-sm font-normal transition-colors"
                style={{
                  backgroundColor: colors.accent,
                  color: 'white',
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accentHover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.accent}
              >
                {isLogin ? "Create account" : "Sign in"}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div>
              <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (touched.username) validate();
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, username: true }));
                  validate();
                }}
                className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                style={{
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: fieldErrors.username ? colors.error : colors.border,
                }}
                placeholder="Enter your username"
              />
              {fieldErrors.username && (
                <p className="text-xs mt-1 font-light" style={{ color: colors.error }}>
                  {fieldErrors.username}
                </p>
              )}
            </div>

            {/* Email (only for signup) */}
            {!isLogin && (
              <div>
                <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (touched.email) validate();
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, email: true }));
                    validate();
                  }}
                  className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                  style={{
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: fieldErrors.email ? colors.error : colors.border,
                  }}
                  placeholder="Enter your email"
                />
                {fieldErrors.email && (
                  <p className="text-xs mt-1 font-light" style={{ color: colors.error }}>
                    {fieldErrors.email}
                  </p>
                )}
              </div>
            )}

            {/* Password */}
            <div>
              <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (touched.password) validate();
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, password: true }));
                  validate();
                }}
                className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                style={{
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: fieldErrors.password ? colors.error : colors.border,
                }}
                placeholder="Enter your password"
              />
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs font-light" style={{ color: fieldErrors.password ? colors.error : colors.textSecondary }}>
                  {isSignup ? "Min 10 chars • upper • lower • number • symbol" : "Enter your password"}
                </p>
                {isSignup && passwordStrength.label && (
                  <span
                    className="text-xs font-medium px-2 py-1 rounded-lg"
                    style={{ backgroundColor: `${passwordStrength.color}15`, color: passwordStrength.color }}
                  >
                    {passwordStrength.label}
                  </span>
                )}
              </div>
              {fieldErrors.password && (
                <p className="text-xs mt-1 font-light" style={{ color: colors.error }}>
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Confirm Password (signup only) */}
            {!isLogin && (
              <div>
                <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (touched.confirmPassword) validate();
                  }}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, confirmPassword: true }));
                    validate();
                  }}
                  className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                  style={{
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: fieldErrors.confirmPassword ? colors.error : colors.border,
                  }}
                  placeholder="Re-enter your password"
                />
                {fieldErrors.confirmPassword && (
                  <p className="text-xs mt-1 font-light" style={{ color: colors.error }}>
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div
                className="text-sm font-light"
                style={{ color: error.includes("successfully") ? colors.success : colors.error }}
              >
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={disableSubmit}
              className="w-full font-normal py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: colors.accent, color: "white" }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accentHover}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.accent}
            >
              {loading ? "Loading..." : isLogin ? "Login" : "Sign Up"}
            </button>

            {/* Toggle between login and signup */}
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                  setPassword("");
                  setConfirmPassword("");
                  setEmail("");
                  setFieldErrors({ username: "", password: "", confirmPassword: "", email: "" });
                  setTouched({ username: false, password: false, confirmPassword: false, email: false });
                }}
                className="text-sm transition-colors font-light px-3 py-2 rounded-lg"
                style={{ color: colors.text, backgroundColor: colors.background }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background}
              >
                {isLogin
                  ? "Don't have an account? Sign up"
                  : "Already have an account? Login"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
