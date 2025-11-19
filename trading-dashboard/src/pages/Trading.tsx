import { useState, useEffect } from "react";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import { useNavigate } from "react-router-dom";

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
    <div className="px-8 max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-8 pt-8">
        <h1 className="text-3xl font-light text-[#F1F5F9] flex items-center gap-3">
          <TrendingUpIcon sx={{ fontSize: 32 }} />
          Trading
        </h1>
        <div className="flex items-center gap-4">
          {/* Search button */}
          <button className="w-12 h-12 bg-[#1E293B] rounded-xl flex items-center justify-center hover:bg-[#22C55E] transition-colors group">
            <SearchIcon
              sx={{ fontSize: 24 }}
              className="text-[#F1F5F9] group-hover:text-white"
            />
          </button>
          {/* Profile */}
          <div className="flex items-center gap-3 bg-[#1E293B] px-4 py-2 rounded-xl">
            <div className="w-10 h-10 bg-[#94A3B8] rounded-full"></div>
            <span className="text-[#F1F5F9] font-light">Name Surname</span>
            <div className="relative">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-[#94A3B8] hover:text-[#22C55E] transition-colors w-6 h-6 flex items-center justify-center"
              >
                <ArrowDropDownIcon sx={{ fontSize: 18 }} />
              </button>

              {/* Context Menu */}
              {isMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-[#0F172A] rounded-xl shadow-lg overflow-hidden z-50">
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate("/settings");
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-[#F1F5F9] hover:bg-[#1E293B] hover:text-[#22C55E] transition-colors font-light"
                  >
                    <SettingsIcon sx={{ fontSize: 20 }} />
                    Account Settings
                  </button>
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      localStorage.removeItem("authToken");
                      window.location.reload();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-[#F1F5F9] hover:bg-[#1E293B] hover:text-[#22C55E] transition-colors font-light"
                  >
                    <LogoutIcon sx={{ fontSize: 20 }} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Notification */}
      <div>
        {notification && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              notification.type === "success"
                ? "bg-green-500/20 border border-green-500/50"
                : "bg-red-500/20 border border-red-500/50"
            }`}
          >
            <p
              className={
                notification.type === "success"
                  ? "text-green-400"
                  : "text-red-400"
              }
            >
              {notification.message}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full overflow-hidden">
          {/* Left: Order Book */}
          <div className="bg-[#1E293B] rounded-2xl p-6 min-w-0 overflow-hidden">
            <h2 className="text-xl font-normal mb-4">Order Book</h2>

            {/* Asks (Sell Orders) */}
            <div className="mb-4">
              <div className="flex justify-between text-sm text-[#94A3B8] mb-2">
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
                      className="flex justify-between text-sm text-red-400"
                    >
                      <span>${parseFloat(ask[0]).toLocaleString()}</span>
                      <span>{parseFloat(ask[1]).toFixed(4)}</span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Current Price */}
            <div className="py-3 my-3 border-y border-[#334155]">
              <div className="text-center">
                <div className="text-2xl font-light text-[#22C55E]">
                  ${currentPrice.toLocaleString()}
                </div>
                <div className="text-xs text-[#94A3B8]">Current Price</div>
              </div>
            </div>

            {/* Bids (Buy Orders) */}
            <div>
              <div className="space-y-1">
                {orderBook.bids.slice(0, 8).map((bid, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between text-sm text-green-400"
                  >
                    <span>${parseFloat(bid[0]).toLocaleString()}</span>
                    <span>{parseFloat(bid[1]).toFixed(4)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Center: Trading Panel */}
          <div className="bg-[#1E293B] rounded-2xl p-6 min-w-0 overflow-hidden">
            <h2 className="text-xl font-normal mb-6">Place Order</h2>

            {/* Exchange Selection */}
            <div className="mb-4">
              <label className="block text-sm text-[#94A3B8] mb-2">
                Exchange
              </label>
              <select
                value={selectedExchange}
                onChange={(e) => setSelectedExchange(e.target.value)}
                className="w-full bg-[#0F172A] text-[#F1F5F9] px-4 py-3 rounded-lg border border-[#334155] focus:border-[#22C55E] focus:outline-none"
              >
                <option value="Binance">Binance</option>
                <option value="Binance Testnet">Binance Testnet</option>
              </select>
            </div>

            {/* Pair Selection */}
            <div className="mb-4">
              <label className="block text-sm text-[#94A3B8] mb-2">
                Trading Pair
              </label>
              <select
                value={selectedPair}
                onChange={(e) => setSelectedPair(e.target.value)}
                className="w-full bg-[#0F172A] text-[#F1F5F9] px-4 py-3 rounded-lg border border-[#334155] focus:border-[#22C55E] focus:outline-none"
              >
                {popularPairs.map((pair) => (
                  <option key={pair} value={pair}>
                    {pair}
                  </option>
                ))}
              </select>
            </div>

            {/* Buy/Sell Toggle */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setTradeType("buy")}
                className={`flex-1 py-3 rounded-lg font-normal transition-colors ${
                  tradeType === "buy"
                    ? "bg-green-500 text-white"
                    : "bg-[#0F172A] text-[#94A3B8] hover:bg-[#334155]"
                }`}
              >
                Buy
              </button>
              <button
                onClick={() => setTradeType("sell")}
                className={`flex-1 py-3 rounded-lg font-normal transition-colors ${
                  tradeType === "sell"
                    ? "bg-red-500 text-white"
                    : "bg-[#0F172A] text-[#94A3B8] hover:bg-[#334155]"
                }`}
              >
                Sell
              </button>
            </div>

            {/* Order Type */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setOrderType("market")}
                className={`flex-1 py-2 rounded-lg text-sm transition-colors ${
                  orderType === "market"
                    ? "bg-[#22C55E] text-white"
                    : "bg-[#0F172A] text-[#94A3B8] hover:bg-[#334155]"
                }`}
              >
                Market
              </button>
              <button
                onClick={() => setOrderType("limit")}
                className={`flex-1 py-2 rounded-lg text-sm transition-colors ${
                  orderType === "limit"
                    ? "bg-[#22C55E] text-white"
                    : "bg-[#0F172A] text-[#94A3B8] hover:bg-[#334155]"
                }`}
              >
                Limit
              </button>
            </div>

            {/* Limit Price (if limit order) */}
            {orderType === "limit" && (
              <div className="mb-4">
                <label className="block text-sm text-[#94A3B8] mb-2">
                  Limit Price (USDT)
                </label>
                <input
                  type="number"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-[#0F172A] text-[#F1F5F9] px-4 py-3 rounded-lg border border-[#334155] focus:border-[#22C55E] focus:outline-none"
                />
              </div>
            )}

            {/* Quantity */}
            <div className="mb-4">
              <label className="block text-sm text-[#94A3B8] mb-2">
                Quantity ({selectedPair.replace("USDT", "").replace("EUR", "")})
              </label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="0.00"
                step="0.01"
                className="w-full bg-[#0F172A] text-[#F1F5F9] px-4 py-3 rounded-lg border border-[#334155] focus:border-[#22C55E] focus:outline-none"
              />
              <div className="mt-2 text-xs text-[#94A3B8] bg-[#0F172A] rounded-lg p-3">
                <div className="font-normal text-[#F1F5F9] mb-1">
                  💡 Lot Size Info:
                </div>
                <ul className="space-y-1 ml-4">
                  <li>• BTC: Min 0.00001 (step 0.00001)</li>
                  <li>• ETH: Min 0.0001 (step 0.0001)</li>
                  <li>• BNB/ADA/SOL: Min 0.01 (step 0.01)</li>
                  <li>• XRP/DOGE: Min 1 (step 1)</li>
                </ul>
                <div className="mt-2 text-yellow-400">
                  ⚠️ Use whole numbers for XRP (e.g., 10, 50, 100)
                </div>
              </div>
            </div>

            {/* Current Bid/Ask Display */}
            <div className="bg-[#0F172A] rounded-lg p-4 mb-6">
              <div className="flex justify-between mb-2">
                <span className="text-sm text-[#94A3B8]">Best Bid:</span>
                <span className="text-sm text-green-400">
                  ${bestBid.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-[#94A3B8]">Best Ask:</span>
                <span className="text-sm text-red-400">
                  ${bestAsk.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Preview Order Button */}
            <button
              onClick={handlePreviewOrder}
              className={`w-full py-4 rounded-lg font-normal transition-colors ${
                tradeType === "buy"
                  ? "bg-green-500 hover:bg-green-600 text-white"
                  : "bg-red-500 hover:bg-red-600 text-white"
              }`}
            >
              Preview {tradeType === "buy" ? "Buy" : "Sell"} Order
            </button>
          </div>

          {/* Right: Order Preview / Confirmation */}
          <div className="bg-[#1E293B] rounded-2xl p-6 min-w-0 overflow-hidden">
            <h2 className="text-xl font-normal mb-6">Order Preview</h2>

            {showConfirmation && orderPreview ? (
              <div>
                <div className="bg-[#0F172A] rounded-lg p-4 mb-6 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">Type:</span>
                    <span
                      className={`font-normal ${
                        orderPreview.type === "buy"
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {orderPreview.type.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">Pair:</span>
                    <span className="font-normal">{orderPreview.pair}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">Exchange:</span>
                    <span className="font-normal">{orderPreview.exchange}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">Order Type:</span>
                    <span className="font-normal">
                      {orderType.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">Quantity:</span>
                    <span className="font-normal">{orderPreview.quantity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">Price:</span>
                    <span className="font-normal">
                      ${orderPreview.price.toLocaleString()}
                    </span>
                  </div>
                  <div className="border-t border-[#334155] pt-3 flex justify-between">
                    <span className="text-[#F1F5F9] font-normal">Total:</span>
                    <span className="text-[#22C55E] font-normal text-lg">
                      ${orderPreview.total.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleConfirmOrder}
                    className={`w-full py-3 rounded-lg font-normal transition-colors ${
                      orderPreview.type === "buy"
                        ? "bg-green-500 hover:bg-green-600 text-white"
                        : "bg-red-500 hover:bg-red-600 text-white"
                    }`}
                  >
                    Confirm Order
                  </button>
                  <button
                    onClick={() => {
                      setShowConfirmation(false);
                      setOrderPreview(null);
                    }}
                    className="w-full py-3 rounded-lg bg-[#0F172A] hover:bg-[#334155] text-[#94A3B8] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center text-[#94A3B8] py-12">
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
