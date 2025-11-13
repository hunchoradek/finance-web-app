import { useState, useEffect } from "react";
import { Visibility, VisibilityOff } from "@mui/icons-material";

const Settings = () => {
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

  useEffect(() => {
    // Load existing API keys
    fetchApiKeys();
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
    } catch (err) {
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
    } catch (err) {
      setMessage("Failed to connect to the server");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <h1 className="text-3xl font-light text-[#F1F5F9] mb-8">API Settings</h1>

      {/* Message */}
      {message && (
        <div
          className={`mb-6 p-4 rounded-xl ${
            messageType === "success"
              ? "bg-[#22C55E] bg-opacity-20 text-[#22C55E]"
              : "bg-[#EF4444] bg-opacity-20 text-[#EF4444]"
          }`}
        >
          {message}
        </div>
      )}

      {/* Testnet API Keys Section */}
      <div className="bg-[#1E293B] rounded-2xl p-6 mb-6">
        <h2 className="text-2xl font-light text-[#F1F5F9] mb-6">
          Testnet API Keys
        </h2>

        <div className="space-y-4">
          {/* Testnet API Key */}
          <div>
            <label className="block text-[#94A3B8] font-light mb-2">
              API Key
            </label>
            <input
              type="text"
              value={testnetApiKey}
              onChange={(e) => setTestnetApiKey(e.target.value)}
              className="w-full bg-[#0F172A] text-[#F1F5F9] px-4 py-3 rounded-xl border-2 border-transparent focus:border-[#22C55E] outline-none transition-colors font-light"
              placeholder="Enter your testnet API key"
            />
          </div>

          {/* Testnet Secret Key */}
          <div>
            <label className="block text-[#94A3B8] font-light mb-2">
              Secret Key
            </label>
            <div className="relative">
              <input
                type={showTestnetSecret ? "text" : "password"}
                value={testnetSecretKey}
                onChange={(e) => setTestnetSecretKey(e.target.value)}
                className="w-full bg-[#0F172A] text-[#F1F5F9] px-4 py-3 pr-12 rounded-xl border-2 border-transparent focus:border-[#22C55E] outline-none transition-colors font-light"
                placeholder="Enter your testnet secret key"
              />
              <button
                type="button"
                onClick={() => setShowTestnetSecret(!showTestnetSecret)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
              >
                {showTestnetSecret ? <VisibilityOff /> : <Visibility />}
              </button>
            </div>
          </div>

          {/* Save Testnet Button */}
          <button
            onClick={handleSaveTestnet}
            disabled={loading}
            className="w-full bg-[#22C55E] hover:bg-[#16A34A] text-white font-normal py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Saving..." : "Save Testnet Keys"}
          </button>
        </div>
      </div>

      {/* Binance API Keys Section */}
      <div className="bg-[#1E293B] rounded-2xl p-6">
        <h2 className="text-2xl font-light text-[#F1F5F9] mb-6">
          Binance API Keys
        </h2>

        <div className="space-y-4">
          {/* Binance API Key */}
          <div>
            <label className="block text-[#94A3B8] font-light mb-2">
              API Key
            </label>
            <input
              type="text"
              value={binanceApiKey}
              onChange={(e) => setBinanceApiKey(e.target.value)}
              className="w-full bg-[#0F172A] text-[#F1F5F9] px-4 py-3 rounded-xl border-2 border-transparent focus:border-[#22C55E] outline-none transition-colors font-light"
              placeholder="Enter your Binance API key"
            />
          </div>

          {/* Binance Secret Key */}
          <div>
            <label className="block text-[#94A3B8] font-light mb-2">
              Secret Key
            </label>
            <div className="relative">
              <input
                type={showBinanceSecret ? "text" : "password"}
                value={binanceSecretKey}
                onChange={(e) => setBinanceSecretKey(e.target.value)}
                className="w-full bg-[#0F172A] text-[#F1F5F9] px-4 py-3 pr-12 rounded-xl border-2 border-transparent focus:border-[#22C55E] outline-none transition-colors font-light"
                placeholder="Enter your Binance secret key"
              />
              <button
                type="button"
                onClick={() => setShowBinanceSecret(!showBinanceSecret)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
              >
                {showBinanceSecret ? <VisibilityOff /> : <Visibility />}
              </button>
            </div>
          </div>

          {/* Save Binance Button */}
          <button
            onClick={handleSaveBinance}
            disabled={loading}
            className="w-full bg-[#22C55E] hover:bg-[#16A34A] text-white font-normal py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Saving..." : "Save Binance Keys"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
