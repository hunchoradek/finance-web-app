import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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
    } catch (err) {
      setError("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-screen h-screen bg-[#0F172A] flex items-center justify-center p-8">
      <div className="bg-[#1E293B] rounded-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-light text-[#F1F5F9] mb-8 text-center">
          {isLogin ? "Welcome Back" : "Create Account"}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Username */}
          <div>
            <label className="block text-[#94A3B8] font-light mb-2">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full bg-[#0F172A] text-[#F1F5F9] px-4 py-3 rounded-xl border-2 border-transparent focus:border-[#22C55E] outline-none transition-colors font-light"
              placeholder="Enter your username"
            />
          </div>

          {/* Email (only for signup) */}
          {!isLogin && (
            <div>
              <label className="block text-[#94A3B8] font-light mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#0F172A] text-[#F1F5F9] px-4 py-3 rounded-xl border-2 border-transparent focus:border-[#22C55E] outline-none transition-colors font-light"
                placeholder="Enter your email"
              />
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-[#94A3B8] font-light mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#0F172A] text-[#F1F5F9] px-4 py-3 rounded-xl border-2 border-transparent focus:border-[#22C55E] outline-none transition-colors font-light"
              placeholder="Enter your password"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div
              className={`text-sm ${
                error.includes("successfully")
                  ? "text-[#22C55E]"
                  : "text-[#EF4444]"
              } font-light`}
            >
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#22C55E] hover:bg-[#16A34A] text-white font-normal py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Loading..." : isLogin ? "Login" : "Sign Up"}
          </button>
        </form>

        {/* Toggle between login and signup */}
        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
              setPassword("");
            }}
            className="text-[#94A3B8] hover:text-[#22C55E] transition-colors font-light"
          >
            {isLogin
              ? "Don't have an account? Sign up"
              : "Already have an account? Login"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
