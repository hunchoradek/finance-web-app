import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";
import { useThemedStyles } from "../hooks/useThemedStyles";
import { useTheme } from "../contexts/ThemeContext";

const Settings = () => {
  const navigate = useNavigate();
  const { colors } = useThemedStyles();
  const { darkMode } = useTheme();
  const [testnetApiKey, setTestnetApiKey] = useState("");
  const [testnetSecretKey, setTestnetSecretKey] = useState("");
  const [binanceApiKey, setBinanceApiKey] = useState("");
  const [binanceSecretKey, setBinanceSecretKey] = useState("");
  const [showTestnetSecret, setShowTestnetSecret] = useState(false);
  const [showBinanceSecret, setShowBinanceSecret] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState("");
  const [avatarMessageType, setAvatarMessageType] = useState<"success" | "error">("success");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [userLoading, setUserLoading] = useState(false);
  const [userMessage, setUserMessage] = useState("");
  const [userMessageType, setUserMessageType] = useState<"success" | "error">("success");
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordMessageType, setPasswordMessageType] = useState<"success" | "error">("success");

  useEffect(() => {
    // Load existing API keys, avatar, and user profile
    fetchApiKeys();
    fetchAvatar();
    fetchUserProfile();
  }, []);

  const fetchApiKeys = async () => {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
      // Fetch testnet keys
      const testnetResponse = await fetch(
        "http://127.0.0.1:8000/api-keys/testnet",
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      if (testnetResponse.ok) {
        const testnetData = await testnetResponse.json();
        setTestnetApiKey(testnetData.apiKey || "");
        setTestnetSecretKey(testnetData.secretKey || "");
      }

      // Fetch binance keys
      const binanceResponse = await fetch(
        "http://127.0.0.1:8000/api-keys/binance",
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      if (binanceResponse.ok) {
        const binanceData = await binanceResponse.json();
        setBinanceApiKey(binanceData.apiKey || "");
        setBinanceSecretKey(binanceData.secretKey || "");
      }
    } catch (err) {
      console.error("Failed to fetch API keys:", err);
    }
  };

  const fetchAvatar = async () => {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
      const response = await fetch("http://127.0.0.1:8000/user/avatar", {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.picture) {
          setAvatarUrl(`http://127.0.0.1:8000${data.picture}`);
        }
      }
    } catch (err) {
      console.error("Failed to fetch avatar:", err);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarLoading(true);
    setAvatarMessage("");
    const token = localStorage.getItem("authToken");

    try {
      const formData = new FormData();
      formData.append("picture", file);

      const response = await fetch("http://127.0.0.1:8000/user/avatar", {
        method: "POST",
        headers: {
          Authorization: `Token ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setAvatarUrl(`http://127.0.0.1:8000${data.picture}`);
        setAvatarMessage("Avatar uploaded successfully!");
        setAvatarMessageType("success");
      } else {
        const data = await response.json();
        setAvatarMessage(data.error || "Failed to upload avatar");
        setAvatarMessageType("error");
      }
    } catch (err) {
      console.error("Failed to upload avatar:", err);
      setAvatarMessage("Failed to upload avatar");
      setAvatarMessageType("error");
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleAvatarDelete = async () => {
    setAvatarLoading(true);
    setAvatarMessage("");
    const token = localStorage.getItem("authToken");

    try {
      const response = await fetch("http://127.0.0.1:8000/user/avatar", {
        method: "DELETE",
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (response.ok) {
        setAvatarUrl(null);
        setAvatarMessage("Avatar deleted successfully!");
        setAvatarMessageType("success");
      } else {
        setAvatarMessage("Failed to delete avatar");
        setAvatarMessageType("error");
      }
    } catch (err) {
      console.error("Failed to delete avatar:", err);
      setAvatarMessage("Failed to delete avatar");
      setAvatarMessageType("error");
    } finally {
      setAvatarLoading(false);
    }
  };

  const fetchUserProfile = async () => {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
      const response = await fetch("http://127.0.0.1:8000/user/profile", {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUsername(data.username || "");
        setFirstName(data.first_name || "");
        setLastName(data.last_name || "");
        setEmail(data.email || "");
      }
    } catch (err) {
      console.error("Failed to fetch user profile:", err);
    }
  };

  const handleUpdateProfile = async () => {
    setUserLoading(true);
    setUserMessage("");
    const token = localStorage.getItem("authToken");

    try {
      const response = await fetch("http://127.0.0.1:8000/user/profile/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email: email,
        }),
      });

      if (response.ok) {
        setUserMessage("Profile updated successfully!");
        setUserMessageType("success");
      } else {
        const data = await response.json();
        setUserMessage(data.detail || "Failed to update profile");
        setUserMessageType("error");
      }
    } catch (err) {
      console.error("Failed to update profile:", err);
      setUserMessage("Failed to update profile");
      setUserMessageType("error");
    } finally {
      setUserLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      setPasswordMessage("New passwords do not match");
      setPasswordMessageType("error");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage("New password must be at least 6 characters");
      setPasswordMessageType("error");
      return;
    }

    setPasswordLoading(true);
    setPasswordMessage("");
    const token = localStorage.getItem("authToken");

    try {
      const response = await fetch("http://127.0.0.1:8000/user/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword,
        }),
      });

      if (response.ok) {
        setPasswordMessage("Password changed successfully!");
        setPasswordMessageType("success");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowPasswordSection(false);
      } else {
        const data = await response.json();
        setPasswordMessage(data.detail || "Failed to change password");
        setPasswordMessageType("error");
      }
    } catch (err) {
      console.error("Failed to change password:", err);
      setPasswordMessage("Failed to change password");
      setPasswordMessageType("error");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSaveTestnet = async () => {
    setLoading(true);
    setMessage("");
    const token = localStorage.getItem("authToken");

    try {
      const response = await fetch("http://127.0.0.1:8000/api-keys/testnet/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          apiKey: testnetApiKey,
          secretKey: testnetSecretKey,
        }),
      });

      if (response.ok) {
        setMessage("Testnet API keys saved successfully!");
        setMessageType("success");
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to save testnet keys");
        setMessageType("error");
      }
    } catch {
      setMessage("Failed to connect to the server");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBinance = async () => {
    setLoading(true);
    setMessage("");
    const token = localStorage.getItem("authToken");

    try {
      const response = await fetch("http://127.0.0.1:8000/api-keys/binance/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          apiKey: binanceApiKey,
          secretKey: binanceSecretKey,
        }),
      });

      if (response.ok) {
        setMessage("Binance API keys saved successfully!");
        setMessageType("success");
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to save Binance keys");
        setMessageType("error");
      }
    } catch {
      setMessage("Failed to connect to the server");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full px-0 md:px-8 overflow-x-hidden">
      {/* Mobile burger menu button */}
      <div className="lg:hidden flex items-center gap-2 mb-4 px-4 pt-4">
        <button
          onClick={() => window.dispatchEvent(new CustomEvent('toggle-sidebar'))}
          className="p-2 rounded-lg transition-colors flex-shrink-0"
          style={{ backgroundColor: colors.surface, color: colors.text }}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-6 md:mb-8 px-4 md:px-8 pt-4 md:pt-8 gap-4">
        <h1 className="text-2xl md:text-3xl font-light flex items-center gap-2 md:gap-3" style={{ color: colors.text }}>
          <SettingsIcon sx={{ fontSize: 28, color: "inherit" }} />
          Settings
        </h1>
        <div className="flex items-center gap-2 md:gap-4 w-full md:w-auto">
          {/* Search button */}
          <button
            className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
            style={{ backgroundColor: colors.surface }}
            onClick={() => window.dispatchEvent(new Event("global-search:open"))}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accent}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.surface}
          >
            <SearchIcon sx={{ fontSize: 22, color: colors.text }} />
          </button>
          {/* Profile */}
          <div className="flex items-center gap-2 md:gap-3 px-3 md:px-4 py-2 rounded-xl flex-1 md:flex-none min-w-0" style={{ backgroundColor: colors.surface }}>
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0" style={{ backgroundColor: colors.textSecondary }}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div style={{ fontSize: "16px" }}>👤</div>
              )}
            </div>
            <span className="font-light text-sm md:text-base truncate" style={{ color: colors.text }}>
              {`${firstName || ""} ${lastName || ""}`.trim() || "Name Surname"}
            </span>
            <div className="relative ml-auto md:ml-0">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="transition-colors w-7 h-7 md:w-8 md:h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: colors.surface }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accent}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.surface}
              >
                <ArrowDropDownIcon 
                  key={darkMode ? 'dark' : 'light'}
                  style={{ fontSize: 18, color: colors.text }} 
                />
              </button>

              {/* Context Menu */}
              {isMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-xl shadow-lg overflow-hidden z-50" style={{ backgroundColor: colors.surface }}>
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate("/settings");
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 transition-colors font-light"
                    style={{ color: colors.text, backgroundColor: 'transparent' }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.hover; e.currentTarget.style.color = colors.accent; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = colors.text; }}
                  >
                    <SettingsIcon sx={{ fontSize: 20, color: 'inherit' }} />
                    Account Settings
                  </button>
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      localStorage.removeItem("authToken");
                      window.location.reload();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 transition-colors font-light"
                    style={{ color: colors.text, backgroundColor: 'transparent' }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.hover; e.currentTarget.style.color = colors.accent; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = colors.text; }}
                  >
                    <LogoutIcon sx={{ fontSize: 20, color: 'inherit' }} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        {/* Left: Profile Panel */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface }}>
          <h2 className="text-2xl font-normal mb-6" style={{ color: colors.text }}>Profile</h2>

          {/* User Message */}
          {userMessage && (
            <div
              className="mb-6 p-4 rounded-xl"
              style={{
                backgroundColor:
                  userMessageType === "success" ? `${colors.success}20` : `${colors.error}20`,
                color: userMessageType === "success" ? colors.success : colors.error,
                border:
                  userMessageType === "success"
                    ? `1px solid ${colors.success}40`
                    : `1px solid ${colors.error}40`,
              }}
            >
              {userMessage}
            </div>
          )}

          <div className="space-y-6">
            {/* Avatar Section */}
            <div>
              <h3 className="text-lg font-light mb-4" style={{ color: colors.text }}>Profile Picture</h3>
              
              {/* Avatar Message */}
              {avatarMessage && (
                <div
                  className="mb-4 p-4 rounded-xl"
                  style={{
                    backgroundColor:
                      avatarMessageType === "success" ? `${colors.success}20` : `${colors.error}20`,
                    color: avatarMessageType === "success" ? colors.success : colors.error,
                    border:
                      avatarMessageType === "success"
                        ? `1px solid ${colors.success}40`
                        : `1px solid ${colors.error}40`,
                  }}
                >
                  {avatarMessage}
                </div>
              )}

              <div className="flex justify-center mb-4">
                <div
                  className="w-32 h-32 rounded-2xl flex items-center justify-center"
                  style={{
                    backgroundColor: colors.background,
                    border: `2px solid ${colors.border}`,
                  }}
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Profile"
                      className="w-full h-full object-cover rounded-2xl"
                    />
                  ) : (
                    <div style={{ color: colors.textSecondary }} className="text-center">
                      <CloudUploadIcon sx={{ fontSize: 40, marginBottom: 1 }} />
                      <p className="text-sm">No avatar</p>
                    </div>
                  )}
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarLoading}
                className="w-full flex items-center justify-center gap-2 font-normal py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                style={{ backgroundColor: colors.accent, color: "white" }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accentHover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.accent}
              >
                <CloudUploadIcon sx={{ fontSize: 18 }} />
                {avatarLoading ? "Uploading..." : "Upload Avatar"}
              </button>

              {avatarUrl && (
                <button
                  onClick={handleAvatarDelete}
                  disabled={avatarLoading}
                  className="w-full flex items-center justify-center gap-2 font-normal py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm mt-2"
                  style={{ backgroundColor: colors.error, color: "white" }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${colors.error}dd`}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.error}
                >
                  <DeleteIcon sx={{ fontSize: 18 }} />
                  Delete Avatar
                </button>
              )}
            </div>

            {/* Divider */}
            <div style={{ borderTop: `1px solid ${colors.border}` }}></div>

            {/* Profile Information */}
            <div>
              <h3 className="text-lg font-light mb-4" style={{ color: colors.text }}>Profile Information</h3>

              {/* Username (Read-only) */}
              <div className="mb-4">
                <label className="block font-light mb-2" style={{ color: colors.textSecondary }}>
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  disabled
                  className="w-full px-4 py-3 rounded-xl border-2 outline-none font-light opacity-60"
                  style={{
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border,
                  }}
                />
              </div>

              {/* First Name */}
              <div className="mb-4">
                <label className="block font-light mb-2" style={{ color: colors.textSecondary }}>
                  First Name
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                  style={{
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border,
                  }}
                  placeholder="Enter your first name"
                />
              </div>

              {/* Last Name */}
              <div className="mb-4">
                <label className="block font-light mb-2" style={{ color: colors.textSecondary }}>
                  Last Name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                  style={{
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border,
                  }}
                  placeholder="Enter your last name"
                />
              </div>

              {/* Email */}
              <div className="mb-6">
                <label className="block font-light mb-2" style={{ color: colors.textSecondary }}>
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                  style={{
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border,
                  }}
                  placeholder="Enter your email"
                />
              </div>

              {/* Save Profile Button */}
              <button
                onClick={handleUpdateProfile}
                disabled={userLoading}
                className="w-full font-normal py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-4"
                style={{ backgroundColor: colors.accent, color: "white" }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accentHover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.accent}
              >
                {userLoading ? "Saving..." : "Save Profile"}
              </button>

              {/* Change Password Section */}
              <button
                onClick={() => setShowPasswordSection(!showPasswordSection)}
                className="w-full font-normal py-3 rounded-xl transition-colors"
                style={{ backgroundColor: colors.background, color: colors.accent }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${colors.background}dd`}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background}
              >
                {showPasswordSection ? "Hide" : "Change Password"}
              </button>

              {/* Password Message */}
              {passwordMessage && (
                <div
                  className="mt-4 p-4 rounded-xl"
                  style={{
                    backgroundColor:
                      passwordMessageType === "success" ? `${colors.success}20` : `${colors.error}20`,
                    color: passwordMessageType === "success" ? colors.success : colors.error,
                    border:
                      passwordMessageType === "success"
                        ? `1px solid ${colors.success}40`
                        : `1px solid ${colors.error}40`,
                  }}
                >
                  {passwordMessage}
                </div>
              )}

              {/* Change Password Form */}
              {showPasswordSection && (
                <div className="mt-4 space-y-4 p-4 rounded-xl" style={{ backgroundColor: colors.background }}>
                  {/* Old Password */}
                  <div>
                    <label className="block font-light mb-2" style={{ color: colors.textSecondary }}>
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showOldPassword ? "text" : "password"}
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                        className="w-full px-4 py-3 pr-12 rounded-lg border-2 outline-none transition-colors font-light"
                        style={{
                          backgroundColor: colors.surface,
                          color: colors.text,
                          borderColor: colors.border,
                        }}
                        placeholder="Enter current password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowOldPassword(!showOldPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 transition-colors w-9 h-9 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: colors.background, color: colors.textSecondary }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = colors.accent;
                          e.currentTarget.style.color = "white";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = colors.background;
                          e.currentTarget.style.color = colors.textSecondary;
                        }}
                      >
                        {showOldPassword ? <VisibilityOff /> : <Visibility />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div>
                    <label className="block font-light mb-2" style={{ color: colors.textSecondary }}>
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-4 py-3 pr-12 rounded-lg border-2 outline-none transition-colors font-light"
                        style={{
                          backgroundColor: colors.surface,
                          color: colors.text,
                          borderColor: colors.border,
                        }}
                        placeholder="Enter new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 transition-colors w-9 h-9 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: colors.background, color: colors.textSecondary }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = colors.accent;
                          e.currentTarget.style.color = "white";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = colors.background;
                          e.currentTarget.style.color = colors.textSecondary;
                        }}
                      >
                        {showNewPassword ? <VisibilityOff /> : <Visibility />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block font-light mb-2" style={{ color: colors.textSecondary }}>
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-3 pr-12 rounded-lg border-2 outline-none transition-colors font-light"
                        style={{
                          backgroundColor: colors.surface,
                          color: colors.text,
                          borderColor: colors.border,
                        }}
                        placeholder="Confirm new password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 transition-colors w-9 h-9 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: colors.background, color: colors.textSecondary }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = colors.accent;
                          e.currentTarget.style.color = "white";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = colors.background;
                          e.currentTarget.style.color = colors.textSecondary;
                        }}
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </button>
                    </div>
                  </div>

                  {/* Change Password Button */}
                  <button
                    onClick={handleChangePassword}
                    disabled={passwordLoading || !oldPassword || !newPassword || !confirmPassword}
                    className="w-full font-normal py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ backgroundColor: colors.accent, color: "white" }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accentHover}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.accent}
                  >
                    {passwordLoading ? "Changing..." : "Change Password"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right settings panel */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface }}>
          <h2 className="text-2xl font-normal mb-3" style={{ color: colors.text }}>API Settings</h2>

          {/* Message */}
          {message && (
            <div
              className="mb-6 p-4 rounded-xl"
              style={{
                backgroundColor:
                  messageType === "success" ? `${colors.success}20` : `${colors.error}20`,
                color: messageType === "success" ? colors.success : colors.error,
                border:
                  messageType === "success"
                    ? `1px solid ${colors.success}40`
                    : `1px solid ${colors.error}40`,
              }}
            >
              {message}
            </div>
          )}

          {/* Testnet API Keys Section */}
          <div className="rounded-2xl p-6 mb-6" style={{ backgroundColor: colors.background }}>
            <h2 className="text-xl font-light mb-6" style={{ color: colors.text }}>
              Testnet API Keys
            </h2>

            <div className="space-y-4">
              {/* Testnet API Key */}
              <div>
                <label className="block font-light mb-2" style={{ color: colors.textSecondary }}>
                  API Key
                </label>
                <input
                  type="text"
                  value={testnetApiKey}
                  onChange={(e) => setTestnetApiKey(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                  style={{
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border,
                  }}
                  placeholder="Enter your testnet API key"
                />
              </div>

              {/* Testnet Secret Key */}
              <div>
                <label className="block font-light mb-2" style={{ color: colors.textSecondary }}>
                  Secret Key
                </label>
                <div className="relative">
                  <input
                    type={showTestnetSecret ? "text" : "password"}
                    value={testnetSecretKey}
                    onChange={(e) => setTestnetSecretKey(e.target.value)}
                    className="w-full px-4 py-3 pr-12 rounded-xl border-2 outline-none transition-colors font-light"
                    style={{
                      backgroundColor: colors.background,
                      color: colors.text,
                      borderColor: colors.border,
                    }}
                    placeholder="Enter your testnet secret key"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTestnetSecret(!showTestnetSecret)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 transition-colors w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: colors.surface, color: colors.textSecondary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = colors.accent;
                      e.currentTarget.style.color = 'white';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = colors.surface;
                      e.currentTarget.style.color = colors.textSecondary;
                    }}
                  >
                    {showTestnetSecret ? <VisibilityOff /> : <Visibility />}
                  </button>
                </div>
              </div>

              {/* Save Testnet Button */}
              <button
                onClick={handleSaveTestnet}
                disabled={loading}
                className="w-full font-normal py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: colors.accent, color: 'white' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accentHover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.accent}
              >
                {loading ? "Saving..." : "Save Testnet Keys"}
              </button>
            </div>
          </div>

          {/* Binance API Keys Section */}
          <div className="rounded-2xl p-6" style={{ backgroundColor: colors.background }}>
            <h2 className="text-xl font-light mb-6" style={{ color: colors.text }}>
              Binance API Keys
            </h2>

            <div className="space-y-4">
              {/* Binance API Key */}
              <div>
                <label className="block font-light mb-2" style={{ color: colors.textSecondary }}>
                  API Key
                </label>
                <input
                  type="text"
                  value={binanceApiKey}
                  onChange={(e) => setBinanceApiKey(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-colors font-light"
                  style={{
                    backgroundColor: colors.background,
                    color: colors.text,
                    borderColor: colors.border,
                  }}
                  placeholder="Enter your Binance API key"
                />
              </div>

              {/* Binance Secret Key */}
              <div>
                <label className="block font-light mb-2" style={{ color: colors.textSecondary }}>
                  Secret Key
                </label>
                <div className="relative">
                  <input
                    type={showBinanceSecret ? "text" : "password"}
                    value={binanceSecretKey}
                    onChange={(e) => setBinanceSecretKey(e.target.value)}
                    className="w-full px-4 py-3 pr-12 rounded-xl border-2 outline-none transition-colors font-light"
                    style={{
                      backgroundColor: colors.background,
                      color: colors.text,
                      borderColor: colors.border,
                    }}
                    placeholder="Enter your Binance secret key"
                  />
                  <button
                    type="button"
                    onClick={() => setShowBinanceSecret(!showBinanceSecret)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 transition-colors w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: colors.surface, color: colors.textSecondary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = colors.accent;
                      e.currentTarget.style.color = 'white';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = colors.surface;
                      e.currentTarget.style.color = colors.textSecondary;
                    }}
                  >
                    {showBinanceSecret ? <VisibilityOff /> : <Visibility />}
                  </button>
                </div>
              </div>

              {/* Save Binance Button */}
              <button
                onClick={handleSaveBinance}
                disabled={loading}
                className="w-full font-normal py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: colors.accent, color: 'white' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accentHover}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.accent}
              >
                {loading ? "Saving..." : "Save Binance Keys"}
              </button>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Settings;
