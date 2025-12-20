import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useThemedStyles } from "../hooks/useThemedStyles";
import { useTheme } from "../contexts/ThemeContext";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({
    username: "",
    firstName: "",
    lastName: "",
    password: "",
    confirmPassword: "",
  });
  const [touched, setTouched] = useState({
    username: false,
    firstName: false,
    lastName: false,
    password: false,
    confirmPassword: false,
  });
  const [loading, setLoading] = useState(false);
  const [signupStep, setSignupStep] = useState<1 | 2>(1);
  const [signupToken, setSignupToken] = useState<string | null>(null);
  const [testnetApiKey, setTestnetApiKey] = useState("");
  const [testnetSecretKey, setTestnetSecretKey] = useState("");
  const [binanceApiKey, setBinanceApiKey] = useState("");
  const [binanceSecretKey, setBinanceSecretKey] = useState("");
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

  const disableSubmit = (() => {
    if (loading) return true;
    if (!isSignup) {
      return (
        !username.trim() ||
        !password ||
        Boolean(fieldErrors.username || fieldErrors.password)
      );
    }

    if (signupStep === 1) {
      return (
        !username.trim() ||
        !firstName.trim() ||
        !lastName.trim() ||
        !password ||
        password.length < 8 ||
        !isStrongEnough ||
        confirmPassword !== password ||
        Boolean(
          fieldErrors.username ||
          fieldErrors.firstName ||
          fieldErrors.lastName ||
          fieldErrors.password ||
          fieldErrors.confirmPassword
        )
      );
    }

    // Step 2: require at least one complete key pair
    const hasTestnet = testnetApiKey.trim() && testnetSecretKey.trim();
    const hasBinance = binanceApiKey.trim() && binanceSecretKey.trim();
    return !(hasTestnet || hasBinance);
  })();

  const validate = () => {
    const nextErrors = {
      username: "",
      firstName: "",
      lastName: "",
      password: "",
      confirmPassword: "",
    };

    if (!username.trim()) {
      nextErrors.username = "Username is required.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    }

    if (isSignup) {
      if (!firstName.trim()) {
        nextErrors.firstName = "First name is required.";
      }
      if (!lastName.trim()) {
        nextErrors.lastName = "Last name is required.";
      }
      if (password && password.length < 8) {
        nextErrors.password = "Password must be at least 8 characters.";
      } else if (password && !isStrongEnough) {
        nextErrors.password = "Use a stronger password (length 10+, upper, lower, number, symbol).";
      }
      if (!confirmPassword) {
        nextErrors.confirmPassword = "Please confirm your password.";
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
    }

    setFieldErrors(nextErrors);
    return Object.values(nextErrors).every((v) => !v);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isSignup && !validate()) {
      setTouched({ ...touched, username: true, password: true });
      return;
    }

    if (isSignup) {
      if (!validate()) {
        setTouched({ ...touched, username: true, firstName: true, lastName: true, password: true, confirmPassword: true });
        return;
      }

      if (signupStep === 1) {
        setLoading(true);
        try {
          const response = await fetch("http://127.0.0.1:8000/user/signup/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password, first_name: firstName, last_name: lastName }),
          });
          const data = await response.json();
          if (response.ok) {
            setSignupToken(data.token);
            setSignupStep(2);
            setError("Step 1 complete. Add at least one API key to finish.");
          } else {
            setError(data.detail || data.error || "Could not create account.");
          }
        } catch {
          setError("Failed to connect to the server.");
        } finally {
          setLoading(false);
        }
        return;
      }

      // Step 2: API keys
      setLoading(true);
      const token = signupToken;
      if (!token) {
        setError("Session lost. Please start signup again.");
        setLoading(false);
        return;
      }

      const hasTestnet = testnetApiKey.trim() && testnetSecretKey.trim();
      const hasBinance = binanceApiKey.trim() && binanceSecretKey.trim();
      if (!(hasTestnet || hasBinance)) {
        setError("Add at least one complete API key pair.");
        setLoading(false);
        return;
      }

      try {
        // send provided keys
        if (hasTestnet) {
          const res = await fetch("http://127.0.0.1:8000/api-keys/testnet/", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Token ${token}`,
            },
            body: JSON.stringify({ apiKey: testnetApiKey, secretKey: testnetSecretKey }),
          });
          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || "Failed to save testnet keys");
          }
        }

        if (hasBinance) {
          const res = await fetch("http://127.0.0.1:8000/api-keys/binance/", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Token ${token}`,
            },
            body: JSON.stringify({ apiKey: binanceApiKey, secretKey: binanceSecretKey }),
          });
          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || "Failed to save Binance keys");
          }
        }

        localStorage.setItem("authToken", token);
        navigate("/");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to save API keys.");
      } finally {
        setLoading(false);
      }
      return;
    }

    // Login flow
    setLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/user/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("authToken", data.token);
        navigate("/");
      } else {
        setError(data.detail || data.error || "An error occurred. Please try again.");
      }
    } catch {
      setError("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen min-h-[100dvh] w-full flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      style={{
        minHeight: "100vh",
        backgroundColor: colors.background,
        backgroundImage: darkMode
          ? `radial-gradient(1200px at 20% 20%, ${colors.accent}20, transparent), radial-gradient(900px at 80% 10%, ${colors.textSecondary}15, transparent)`
          : `radial-gradient(1200px at 20% 20%, ${colors.accent}25, transparent), radial-gradient(900px at 80% 10%, ${colors.textSecondary}12, transparent)`
      }}
    >
      <div
        className="w-full max-w-5xl max-h-none lg:max-h-[90vh] grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-3xl shadow-2xl"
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
        <div className="p-6 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between mb-10 gap-3">
            <div>
              <p className="text-sm" style={{ color: colors.textSecondary }}>Welcome</p>
              <p className="text-3xl font-light" style={{ color: colors.text }}>
                {isLogin ? "Sign in" : `Create account • Step ${signupStep} of 2`}
              </p>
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
                  setSignupStep(1);
                  setSignupToken(null);
                  setError("");
                  setPassword("");
                  setConfirmPassword("");
                  setFirstName("");
                  setLastName("");
                  setTestnetApiKey("");
                  setTestnetSecretKey("");
                  setBinanceApiKey("");
                  setBinanceSecretKey("");
                  setFieldErrors({ username: "", firstName: "", lastName: "", password: "", confirmPassword: "" });
                  setTouched({ username: false, firstName: false, lastName: false, password: false, confirmPassword: false });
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
            {isSignup && (
              <div className="flex gap-3 text-xs font-medium" style={{ color: colors.textSecondary }}>
                <div className={`flex-1 py-2 px-3 rounded-xl border ${signupStep === 1 ? "" : "opacity-70"}`} style={{ borderColor: colors.border, backgroundColor: signupStep === 1 ? colors.background : "transparent" }}>
                  <p>Step 1: Account</p>
                  <p className="font-light">Username • Names • Password</p>
                </div>
                <div className={`flex-1 py-2 px-3 rounded-xl border ${signupStep === 2 ? "" : "opacity-70"}`} style={{ borderColor: colors.border, backgroundColor: signupStep === 2 ? colors.background : "transparent" }}>
                  <p>Step 2: API Keys</p>
                  <p className="font-light">Testnet / Binance (one required)</p>
                </div>
              </div>
            )}

            {/* Step 1 fields */}
            {(isLogin || signupStep === 1) && (
              <>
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

                {!isLogin && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
                        First name
                      </label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value);
                          if (touched.firstName) validate();
                        }}
                        onBlur={() => {
                          setTouched((prev) => ({ ...prev, firstName: true }));
                          validate();
                        }}
                        className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                        style={{
                          backgroundColor: colors.background,
                          color: colors.text,
                          borderColor: fieldErrors.firstName ? colors.error : colors.border,
                        }}
                        placeholder="Enter first name"
                      />
                      {fieldErrors.firstName && (
                        <p className="text-xs mt-1 font-light" style={{ color: colors.error }}>
                          {fieldErrors.firstName}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
                        Last name
                      </label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => {
                          setLastName(e.target.value);
                          if (touched.lastName) validate();
                        }}
                        onBlur={() => {
                          setTouched((prev) => ({ ...prev, lastName: true }));
                          validate();
                        }}
                        className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                        style={{
                          backgroundColor: colors.background,
                          color: colors.text,
                          borderColor: fieldErrors.lastName ? colors.error : colors.border,
                        }}
                        placeholder="Enter last name"
                      />
                      {fieldErrors.lastName && (
                        <p className="text-xs mt-1 font-light" style={{ color: colors.error }}>
                          {fieldErrors.lastName}
                        </p>
                      )}
                    </div>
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
              </>
            )}

            {/* Step 2 fields */}
            {isSignup && signupStep === 2 && (
              <>
                <div className="rounded-2xl border p-4 space-y-4" style={{ borderColor: colors.border, backgroundColor: colors.background }}>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium" style={{ color: colors.text }}>API keys to finish signup</p>
                      <p className="text-xs font-light" style={{ color: colors.textSecondary }}>Add at least one pair (testnet or main Binance).</p>
                    </div>
                    <button
                      type="button"
                      className="text-xs px-3 py-2 rounded-lg"
                      style={{ color: colors.text, backgroundColor: colors.hover, border: `1px solid ${colors.border}` }}
                      onClick={() => setSignupStep(1)}
                    >
                      ← Back to account
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <p className="text-sm font-medium" style={{ color: colors.text }}>Binance Testnet</p>
                      <input
                        type="text"
                        value={testnetApiKey}
                        onChange={(e) => setTestnetApiKey(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                        style={{ backgroundColor: colors.background, color: colors.text, borderColor: colors.border }}
                        placeholder="Testnet API key"
                      />
                      <input
                        type="password"
                        value={testnetSecretKey}
                        onChange={(e) => setTestnetSecretKey(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                        style={{ backgroundColor: colors.background, color: colors.text, borderColor: colors.border }}
                        placeholder="Testnet Secret key"
                      />
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium" style={{ color: colors.text }}>Binance (Main)</p>
                      <input
                        type="text"
                        value={binanceApiKey}
                        onChange={(e) => setBinanceApiKey(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                        style={{ backgroundColor: colors.background, color: colors.text, borderColor: colors.border }}
                        placeholder="Binance API key"
                      />
                      <input
                        type="password"
                        value={binanceSecretKey}
                        onChange={(e) => setBinanceSecretKey(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                        style={{ backgroundColor: colors.background, color: colors.text, borderColor: colors.border }}
                        placeholder="Binance Secret key"
                      />
                    </div>
                  </div>
                  <p className="text-xs font-light" style={{ color: colors.textSecondary }}>
                    We never expose your secrets in the UI. You can edit these later in Settings.
                  </p>
                </div>
              </>
            )}

            {/* Error Message */}
            {error && (
              <div
                className="text-sm font-light"
                style={{ color: error.toLowerCase().includes("complete") ? colors.accent : colors.error }}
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
              {loading
                ? "Loading..."
                : isLogin
                  ? "Login"
                  : signupStep === 1
                    ? "Continue to API keys"
                    : "Save keys & finish"}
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
                  setFirstName("");
                  setLastName("");
                  setSignupStep(1);
                  setSignupToken(null);
                  setTestnetApiKey("");
                  setTestnetSecretKey("");
                  setBinanceApiKey("");
                  setBinanceSecretKey("");
                  setFieldErrors({ username: "", firstName: "", lastName: "", password: "", confirmPassword: "" });
                  setTouched({ username: false, firstName: false, lastName: false, password: false, confirmPassword: false });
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
