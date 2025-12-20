import { useState, useEffect } from "react";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import { useNavigate } from "react-router-dom";
import { useThemedStyles } from "../hooks/useThemedStyles";
import { useTheme } from "../contexts/ThemeContext";

interface OrderBookData {
  bids: [string, string][]; // [price, quantity]
  asks: [string, string][];
}

interface OrderPreview {
  pair: string;
  type: "buy" | "sell";
  quantity: number;
  price: number;
  total: number;
  exchange: string;
}

const Trading = () => {
  const navigate = useNavigate();
  const { colors } = useThemedStyles();
  const { darkMode } = useTheme();
  const [selectedExchange, setSelectedExchange] = useState("Binance Testnet");
  const [selectedPair, setSelectedPair] = useState("BTCUSDT");
  const [orderType, setOrderType] = useState<"market" | "limit">("market");
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState("");
  const [limitPrice, setLimitPrice] = useState("");
  const [orderBook, setOrderBook] = useState<OrderBookData>({
    bids: [],
    asks: [],
  });
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [orderPreview, setOrderPreview] = useState<OrderPreview | null>(null);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const popularPairs = [
    "BTCUSDT",
    "ETHUSDT",
    "BNBUSDT",
    "ADAUSDT",
    "SOLUSDT",
    "XRPUSDT",
    "DOGEUSDT",
    "DOTUSDT",
    "LTCUSDT",
    "AVAXUSDT",
    "LINKUSDT",
    "UNIUSDT",
    "ATOMUSDT",
    "ETCUSDT",
    "XLMUSDT",
    "TRXUSDT",
    "ALGOUSDT",
    "VETUSDT",
    "FILUSDT",
  ];

  // Fetch avatar and profile on mount
  useEffect(() => {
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
          setFirstName(data.first_name || "");
          setLastName(data.last_name || "");
        }
      } catch (err) {
        console.error("Failed to fetch user profile:", err);
      }
    };

    fetchAvatar();
    fetchUserProfile();
  }, []);

  // Fetch current price
  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const endpoint =
          selectedExchange === "Binance Testnet"
            ? "/binance-market-data/testnet/current-price/"
            : "/binance-market-data/current-price/";

        const response = await fetch(
          `http://127.0.0.1:8000${endpoint}?symbol=${selectedPair}`,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );
        const data = await response.json();
        setCurrentPrice(parseFloat(data.price));
      } catch (error) {
        console.error("Error fetching price:", error);
      }
    };

    fetchPrice();
    const interval = setInterval(fetchPrice, 5000);
    return () => clearInterval(interval);
  }, [selectedPair, selectedExchange]);

  // Fetch order book
  useEffect(() => {
    const fetchOrderBook = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const endpoint =
          selectedExchange === "Binance Testnet"
            ? "/binance-market-data/testnet/order-book/"
            : "/binance-market-data/order-book/";

        const response = await fetch(
          `http://127.0.0.1:8000${endpoint}?symbol=${selectedPair}`,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );
        const data = await response.json();
        setOrderBook(data);
      } catch (error) {
        console.error("Error fetching order book:", error);
      }
    };

    fetchOrderBook();
    const interval = setInterval(fetchOrderBook, 5000);
    return () => clearInterval(interval);
  }, [selectedPair, selectedExchange]);

  const handlePreviewOrder = () => {
    if (!quantity || parseFloat(quantity) <= 0) {
      setNotification({
        type: "error",
        message: "Please enter a valid quantity",
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    const price =
      orderType === "market" ? currentPrice : parseFloat(limitPrice);

    if (orderType === "limit" && (!limitPrice || price <= 0)) {
      setNotification({
        type: "error",
        message: "Please enter a valid limit price",
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    const total = parseFloat(quantity) * price;

    setOrderPreview({
      pair: selectedPair,
      type: tradeType,
      quantity: parseFloat(quantity),
      price: price,
      total: total,
      exchange: selectedExchange,
    });
    setShowConfirmation(true);
  };

  const handleConfirmOrder = async () => {
    try {
      const token = localStorage.getItem("authToken");

      // Use binance-order endpoints (registered in Django urls.py)
      let endpoint = "";
      if (orderType === "market") {
        endpoint =
          selectedExchange === "Binance Testnet"
            ? "/binance-order/testnet/market/"
            : "/binance-order/market/";
      } else {
        endpoint =
          selectedExchange === "Binance Testnet"
            ? "/binance-order/testnet/limit/"
            : "/binance-order/limit/";
      }

      const orderData = {
        symbol: selectedPair,
        side: tradeType.toUpperCase(),
        quantity: quantity,
        ...(orderType === "limit" && { price: limitPrice }),
      };

      const response = await fetch(`http://127.0.0.1:8000${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        setNotification({
          type: "success",
          message: `${tradeType.toUpperCase()} order placed successfully!`,
        });
        setQuantity("");
        setLimitPrice("");
        setShowConfirmation(false);
        setOrderPreview(null);
      } else {
        const error = await response.json();
        setNotification({
          type: "error",
          message: error.error || error.message || "Failed to place order",
        });
      }
    } catch (error) {
      setNotification({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Error placing order. Please try again.",
      });
    }

    setTimeout(() => setNotification(null), 5000);
  };

  const bestBid =
    orderBook.bids.length > 0 ? parseFloat(orderBook.bids[0][0]) : 0;
  const bestAsk =
    orderBook.asks.length > 0 ? parseFloat(orderBook.asks[0][0]) : 0;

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
          <TrendingUpIcon sx={{ fontSize: 28, color: "inherit" }} />
          Trading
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

      {/* Notification */}
      <div className="px-4 md:px-0">
        {notification && (
          <div
            className="mb-6 p-4 rounded-lg"
            style={{
              backgroundColor:
                notification.type === "success"
                  ? `${colors.success}20`
                  : `${colors.error}20`,
              border:
                notification.type === "success"
                  ? `1px solid ${colors.success}40`
                  : `1px solid ${colors.error}40`,
            }}
          >
            <p
              style={{
                color:
                  notification.type === "success"
                    ? colors.success
                    : colors.error,
              }}
            >
              {notification.message}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full overflow-hidden">
          {/* Left: Order Book */}
          <div className="rounded-2xl p-6 min-w-0 overflow-hidden" style={{ backgroundColor: colors.surface }}>
            <h2 className="text-xl font-normal mb-4" style={{ color: colors.text }}>Order Book</h2>

            {/* Asks (Sell Orders) */}
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2" style={{ color: colors.textSecondary }}>
                <span>Price</span>
                <span>Amount</span>
              </div>
              <div className="space-y-1">
                {orderBook.asks
                  .slice(0, 8)
                  .reverse()
                  .map((ask, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between text-sm"
                      style={{ color: colors.error }}
                    >
                      <span>${parseFloat(ask[0]).toLocaleString()}</span>
                      <span>{parseFloat(ask[1]).toFixed(4)}</span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Current Price */}
            <div
              className="py-3 my-3"
              style={{ borderTop: `1px solid ${colors.border}`, borderBottom: `1px solid ${colors.border}` }}
            >
              <div className="text-center">
                <div className="text-2xl font-light" style={{ color: colors.accent }}>
                  ${currentPrice.toLocaleString()}
                </div>
                <div className="text-xs" style={{ color: colors.textSecondary }}>Current Price</div>
              </div>
            </div>

            {/* Bids (Buy Orders) */}
            <div>
              <div className="space-y-1">
                {orderBook.bids.slice(0, 8).map((bid, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between text-sm"
                    style={{ color: colors.success }}
                  >
                    <span>${parseFloat(bid[0]).toLocaleString()}</span>
                    <span>{parseFloat(bid[1]).toFixed(4)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Center: Trading Panel */}
          <div className="rounded-2xl p-6 min-w-0 overflow-hidden" style={{ backgroundColor: colors.surface }}>
            <h2 className="text-xl font-normal mb-6" style={{ color: colors.text }}>Place Order</h2>

            {/* Exchange Selection */}
            <div className="mb-4">
              <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
                Exchange
              </label>
              <select
                value={selectedExchange}
                onChange={(e) => setSelectedExchange(e.target.value)}
                className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={{
                  backgroundColor: colors.background,
                  color: colors.text,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <option value="Binance" style={{ backgroundColor: colors.background, color: colors.text }}>
                  Binance
                </option>
                <option value="Binance Testnet" style={{ backgroundColor: colors.background, color: colors.text }}>
                  Binance Testnet
                </option>
              </select>
            </div>

            {/* Pair Selection */}
            <div className="mb-4">
              <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
                Trading Pair
              </label>
              <select
                value={selectedPair}
                onChange={(e) => setSelectedPair(e.target.value)}
                className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={{
                  backgroundColor: colors.background,
                  color: colors.text,
                  border: `1px solid ${colors.border}`,
                }}
              >
                {popularPairs.map((pair) => (
                  <option key={pair} value={pair} style={{ backgroundColor: colors.background, color: colors.text }}>
                    {pair}
                  </option>
                ))}
              </select>
            </div>

            {/* Buy/Sell Toggle */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setTradeType("buy")}
                className="flex-1 py-3 rounded-lg font-normal transition-colors"
                style={{
                  backgroundColor: tradeType === "buy" ? colors.success : colors.background,
                  color: tradeType === "buy" ? "white" : colors.textSecondary,
                }}
                onMouseEnter={(e) => {
                  if (tradeType !== "buy") e.currentTarget.style.backgroundColor = colors.hover;
                }}
                onMouseLeave={(e) => {
                  if (tradeType !== "buy") e.currentTarget.style.backgroundColor = colors.background;
                }}
              >
                Buy
              </button>
              <button
                onClick={() => setTradeType("sell")}
                className="flex-1 py-3 rounded-lg font-normal transition-colors"
                style={{
                  backgroundColor: tradeType === "sell" ? colors.error : colors.background,
                  color: tradeType === "sell" ? "white" : colors.textSecondary,
                }}
                onMouseEnter={(e) => {
                  if (tradeType !== "sell") e.currentTarget.style.backgroundColor = colors.hover;
                }}
                onMouseLeave={(e) => {
                  if (tradeType !== "sell") e.currentTarget.style.backgroundColor = colors.background;
                }}
              >
                Sell
              </button>
            </div>

            {/* Order Type */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setOrderType("market")}
                className="flex-1 py-2 rounded-lg text-sm transition-colors"
                style={{
                  backgroundColor: orderType === "market" ? colors.accent : colors.background,
                  color: orderType === "market" ? "white" : colors.textSecondary,
                }}
                onMouseEnter={(e) => {
                  if (orderType !== "market") e.currentTarget.style.backgroundColor = colors.hover;
                }}
                onMouseLeave={(e) => {
                  if (orderType !== "market") e.currentTarget.style.backgroundColor = colors.background;
                }}
              >
                Market
              </button>
              <button
                onClick={() => setOrderType("limit")}
                className="flex-1 py-2 rounded-lg text-sm transition-colors"
                style={{
                  backgroundColor: orderType === "limit" ? colors.accent : colors.background,
                  color: orderType === "limit" ? "white" : colors.textSecondary,
                }}
                onMouseEnter={(e) => {
                  if (orderType !== "limit") e.currentTarget.style.backgroundColor = colors.hover;
                }}
                onMouseLeave={(e) => {
                  if (orderType !== "limit") e.currentTarget.style.backgroundColor = colors.background;
                }}
              >
                Limit
              </button>
            </div>

            {/* Limit Price (if limit order) */}
            {orderType === "limit" && (
              <div className="mb-4">
                <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
                  Limit Price (USDT)
                </label>
                <input
                  type="number"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-4 py-3 rounded-lg focus:outline-none"
                  style={{
                    backgroundColor: colors.background,
                    color: colors.text,
                    border: `1px solid ${colors.border}`,
                  }}
                />
              </div>
            )}

            {/* Quantity */}
            <div className="mb-4">
              <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
                Quantity ({selectedPair.replace("USDT", "").replace("EUR", "")})
              </label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="0.00"
                step="0.01"
                className="w-full px-4 py-3 rounded-lg focus:outline-none"
                style={{
                  backgroundColor: colors.background,
                  color: colors.text,
                  border: `1px solid ${colors.border}`,
                }}
              />
              <div className="mt-2 text-xs rounded-lg p-3" style={{ backgroundColor: colors.background, color: colors.textSecondary }}>
                <div className="font-normal mb-1" style={{ color: colors.text }}>
                  💡 Lot Size Info:
                </div>
                <ul className="space-y-1 ml-4">
                  <li>• BTC: Min 0.00001 (step 0.00001)</li>
                  <li>• ETH: Min 0.0001 (step 0.0001)</li>
                  <li>• BNB/ADA/SOL: Min 0.01 (step 0.01)</li>
                  <li>• XRP/DOGE: Min 1 (step 1)</li>
                </ul>
                <div className="mt-2" style={{ color: '#eab308' }}>
                  ⚠️ Use whole numbers for XRP (e.g., 10, 50, 100)
                </div>
              </div>
            </div>

            {/* Current Bid/Ask Display */}
            <div className="rounded-lg p-4 mb-6" style={{ backgroundColor: colors.background }}>
              <div className="flex justify-between mb-2">
                <span className="text-sm" style={{ color: colors.textSecondary }}>Best Bid:</span>
                <span className="text-sm" style={{ color: colors.success }}>
                  ${bestBid.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm" style={{ color: colors.textSecondary }}>Best Ask:</span>
                <span className="text-sm" style={{ color: colors.error }}>
                  ${bestAsk.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Preview Order Button */}
            <button
              onClick={handlePreviewOrder}
              className="w-full py-4 rounded-lg font-normal transition-colors"
              style={{
                backgroundColor: tradeType === "buy" ? colors.success : colors.error,
                color: "white",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = "0.9";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "1";
              }}
            >
              Preview {tradeType === "buy" ? "Buy" : "Sell"} Order
            </button>
          </div>

          {/* Right: Order Preview / Confirmation */}
          <div className="rounded-2xl p-6 min-w-0 overflow-hidden" style={{ backgroundColor: colors.surface }}>
            <h2 className="text-xl font-normal mb-6" style={{ color: colors.text }}>Order Preview</h2>

            {showConfirmation && orderPreview ? (
              <div>
                <div className="rounded-lg p-4 mb-6 space-y-3" style={{ backgroundColor: colors.background }}>
                  <div className="flex justify-between">
                    <span style={{ color: colors.textSecondary }}>Type:</span>
                    <span
                      className="font-normal"
                      style={{ color: orderPreview.type === "buy" ? colors.success : colors.error }}
                    >
                      {orderPreview.type.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: colors.textSecondary }}>Pair:</span>
                    <span className="font-normal" style={{ color: colors.text }}>{orderPreview.pair}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: colors.textSecondary }}>Exchange:</span>
                    <span className="font-normal" style={{ color: colors.text }}>{orderPreview.exchange}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: colors.textSecondary }}>Order Type:</span>
                    <span className="font-normal" style={{ color: colors.text }}>
                      {orderType.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: colors.textSecondary }}>Quantity:</span>
                    <span className="font-normal" style={{ color: colors.text }}>{orderPreview.quantity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: colors.textSecondary }}>Price:</span>
                    <span className="font-normal" style={{ color: colors.text }}>
                      ${orderPreview.price.toLocaleString()}
                    </span>
                  </div>
                  <div className="pt-3 flex justify-between" style={{ borderTop: `1px solid ${colors.border}` }}>
                    <span className="font-normal" style={{ color: colors.text }}>Total:</span>
                    <span className="font-normal text-lg" style={{ color: colors.accent }}>
                      ${orderPreview.total.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleConfirmOrder}
                    className="w-full py-3 rounded-lg font-normal transition-colors"
                    style={{
                      backgroundColor: orderPreview.type === "buy" ? colors.success : colors.error,
                      color: "white",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
                  >
                    Confirm Order
                  </button>
                  <button
                    onClick={() => {
                      setShowConfirmation(false);
                      setOrderPreview(null);
                    }}
                    className="w-full py-3 rounded-lg transition-colors"
                    style={{
                      backgroundColor: colors.background,
                      color: colors.textSecondary,
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.hover; e.currentTarget.style.color = colors.text; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = colors.background; e.currentTarget.style.color = colors.textSecondary; }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12" style={{ color: colors.textSecondary }}>
                <p>
                  Fill in the order details and click preview to see your order
                  summary.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Trading;
