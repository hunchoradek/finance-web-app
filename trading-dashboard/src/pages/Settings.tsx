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

  useEffect(() => {
    // Load existing API keys and avatar
    fetchApiKeys();
    fetchAvatar();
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
    <div className="px-8 max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-8 pt-8">
        <h1 className="text-3xl font-light flex items-center gap-3" style={{ color: colors.text }}>
          <SettingsIcon sx={{ fontSize: 32, color: "inherit" }} />
          Settings
        </h1>
        <div className="flex items-center gap-4">
          {/* Search button */}
          <button
            className="w-12 h-12 rounded-xl flex items-center justify-center transition-colors"
            style={{ backgroundColor: colors.surface }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accent}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.surface}
          >
            <SearchIcon sx={{ fontSize: 24, color: colors.text }} />
          </button>
          {/* Profile */}
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl" style={{ backgroundColor: colors.surface }}>
            <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center" style={{ backgroundColor: colors.textSecondary }}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div style={{ fontSize: "20px" }}>👤</div>
              )}
            </div>
            <span className="font-light" style={{ color: colors.text }}>Name Surname</span>
            <div className="relative">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="transition-colors w-8 h-8 rounded-lg flex items-center justify-center"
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        {/* Left avatar panel */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface }}>
          <h2 className="text-2xl font-normal mb-6" style={{ color: colors.text }}>Profile Picture</h2>

          {/* Avatar Message */}
          {avatarMessage && (
            <div
              className="mb-6 p-4 rounded-xl"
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

          <div className="space-y-6">
            {/* Avatar Display */}
            <div className="flex justify-center">
              <div
                className="w-40 h-40 rounded-2xl flex items-center justify-center transition-colors"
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
                    <CloudUploadIcon sx={{ fontSize: 48, marginBottom: 1 }} />
                    <p className="text-sm">No avatar</p>
                  </div>
                )}
              </div>
            </div>

            {/* Upload Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />

            {/* Upload Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarLoading}
              className="w-full flex items-center justify-center gap-2 font-normal py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: colors.accent, color: "white" }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accentHover}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.accent}
            >
              <CloudUploadIcon sx={{ fontSize: 20 }} />
              {avatarLoading ? "Uploading..." : "Upload Avatar"}
            </button>

            {/* Delete Button */}
            {avatarUrl && (
              <button
                onClick={handleAvatarDelete}
                disabled={avatarLoading}
                className="w-full flex items-center justify-center gap-2 font-normal py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: colors.error, color: "white" }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${colors.error}dd`}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.error}
              >
                <DeleteIcon sx={{ fontSize: 20 }} />
                Delete Avatar
              </button>
            )}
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
  );
};

export default Settings;
