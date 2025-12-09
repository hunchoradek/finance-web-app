import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useThemedStyles } from "../hooks/useThemedStyles";
import { useTheme } from "../contexts/ThemeContext";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { colors } = useThemedStyles();
  const { darkMode, toggleDarkMode } = useTheme();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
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
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                style={{
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: colors.border,
                }}
                placeholder="Enter your username"
              />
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
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                  style={{
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border,
                  }}
                  placeholder="Enter your email"
                />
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
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                style={{
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: colors.border,
                }}
                placeholder="Enter your password"
              />
            </div>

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
              disabled={loading}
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
