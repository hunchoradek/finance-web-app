import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Line,
  CartesianGrid,
  Bar,
} from "recharts";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";

interface PriceData {
  symbol: string;
  price: string;
}

interface TickerData {
  symbol: string;
  priceChange: string;
  priceChangePercent: string;
  volume: string;
  quoteVolume: string;
  lastPrice: string;
}

interface CandleData {
  time: string;
  date: Date;
  dateTime: string;
  open: number;
  high: number;
  low: number;
  close: number;
  color: string;
  index: number;
}

const Market = () => {
  const [selectedPair, setSelectedPair] = useState("BTCUSDT");
  const [selectedExchange, setSelectedExchange] = useState("Binance");
  const [timeframe, setTimeframe] = useState("1h");
  const [prices, setPrices] = useState<PriceData[]>([]);
  const [currentPrice, setCurrentPrice] = useState<string>("");
  const [chartData, setChartData] = useState<CandleData[]>([]);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [tickerData, setTickerData] = useState<TickerData[]>([]);
  const [sortConfig, setSortConfig] = useState<{
    key: "pair" | "price" | "change" | "volume";
    direction: "asc" | "desc";
  } | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedPairsForButtons, setSelectedPairsForButtons] = useState<
    string[]
  >(["BTCUSDT", "ETHEUR", "BNBUSDT", "ADAUSDT", "SOLUSDT", "XRPUSDT"]);

  const navigate = useNavigate();

  const handleAccountSettings = () => {
    setIsMenuOpen(false);
    navigate("/settings");
  };

  const handleLogout = () => {
    setIsMenuOpen(false);
    localStorage.removeItem("authToken");
    window.location.reload();
  };

  const allAvailablePairs = [
    { symbol: "BTCUSDT", label: "BTC/USD" },
    { symbol: "ETHEUR", label: "ETH/EUR" },
    { symbol: "BNBUSDT", label: "BNB/USD" },
    { symbol: "ADAUSDT", label: "ADA/USD" },
    { symbol: "SOLUSDT", label: "SOL/USD" },
    { symbol: "XRPUSDT", label: "XRP/USD" },
    { symbol: "DOGEUSDT", label: "DOGE/USD" },
    { symbol: "DOTUSDT", label: "DOT/USD" },
    { symbol: "MATICUSDT", label: "MATIC/USD" },
    { symbol: "AVAXUSDT", label: "AVAX/USD" },
  ];

  const popularPairs = allAvailablePairs.filter((pair) =>
    selectedPairsForButtons.includes(pair.symbol)
  );

  const togglePairSelection = (symbol: string) => {
    setSelectedPairsForButtons((prev) => {
      if (prev.includes(symbol)) {
        // Don't allow removing if it's the last one
        if (prev.length === 1) return prev;
        return prev.filter((s) => s !== symbol);
      } else {
        // Don't allow more than 6
        if (prev.length >= 6) return prev;
        return [...prev, symbol];
      }
    });
  };

  const saveSettings = () => {
    // Save to localStorage for persistence
    localStorage.setItem(
      "selectedPairs",
      JSON.stringify(selectedPairsForButtons)
    );
    setShowSettingsModal(false);
  };

  const handleSort = (key: "pair" | "price" | "change" | "volume") => {
    let direction: "asc" | "desc" = "desc";
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === "desc"
    ) {
      direction = "asc";
    }
    setSortConfig({ key, direction });
  };

  const getSortedPrices = () => {
    if (!sortConfig) return prices.slice(0, 10);

    const sorted = [...prices].sort((a, b) => {
      const tickerA = tickerData.find((t) => t.symbol === a.symbol);
      const tickerB = tickerData.find((t) => t.symbol === b.symbol);

      let compareA: number | string = 0;
      let compareB: number | string = 0;

      switch (sortConfig.key) {
        case "pair":
          compareA = a.symbol;
          compareB = b.symbol;
          break;
        case "price":
          compareA = parseFloat(a.price);
          compareB = parseFloat(b.price);
          break;
        case "change":
          compareA = tickerA ? parseFloat(tickerA.priceChangePercent) : 0;
          compareB = tickerB ? parseFloat(tickerB.priceChangePercent) : 0;
          break;
        case "volume":
          compareA = tickerA ? parseFloat(tickerA.quoteVolume) : 0;
          compareB = tickerB ? parseFloat(tickerB.quoteVolume) : 0;
          break;
      }

      if (compareA < compareB) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (compareA > compareB) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });

    return sorted.slice(0, 10);
  };

  // Load saved pairs on mount
  useEffect(() => {
    const saved = localStorage.getItem("selectedPairs");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSelectedPairsForButtons(parsed);
        }
      } catch (e) {
        console.error("Error loading saved pairs:", e);
      }
    }
  }, []);

  // Fetch all prices
  const fetchAllPrices = async () => {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
      const endpoint =
        selectedExchange === "Testnet"
          ? "http://127.0.0.1:8000/binance-market-data/testnet/all-prices/"
          : "http://127.0.0.1:8000/binance-market-data/all-prices/";

      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPrices(data);
      }
    } catch (error) {
      console.error("Error fetching prices:", error);
    }
  };

  // Fetch 24hr ticker data (for volume and price change)
  const fetch24hrTicker = async () => {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
      const endpoint =
        selectedExchange === "Testnet"
          ? "http://127.0.0.1:8000/binance-market-data/testnet/24hr-ticker/"
          : "http://127.0.0.1:8000/binance-market-data/24hr-ticker/";

      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setTickerData(data);
      }
    } catch (error) {
      console.error("Error fetching 24hr ticker:", error);
    }
  };

  // Fetch current price for selected pair
  const fetchCurrentPrice = async () => {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
      const endpoint =
        selectedExchange === "Testnet"
          ? `http://127.0.0.1:8000/binance-market-data/testnet/current-price/?symbol=${selectedPair}`
          : `http://127.0.0.1:8000/binance-market-data/current-price/?symbol=${selectedPair}`;

      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentPrice(data.price);
      }
    } catch (error) {
      console.error("Error fetching current price:", error);
    }
  };

  // Fetch candlestick data from Binance Klines API
  const fetchKlinesData = async () => {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
      // Map frontend timeframe to Binance interval format
      const intervalMap: { [key: string]: string } = {
        "30m": "30m",
        "1h": "1h",
        "1D": "1d",
        "1W": "1w",
      };
      const interval = intervalMap[timeframe] || "1h";

      const endpoint =
        selectedExchange === "Testnet"
          ? `http://127.0.0.1:8000/binance-market-data/testnet/klines/?symbol=${selectedPair}&interval=${interval}&limit=50`
          : `http://127.0.0.1:8000/binance-market-data/klines/?symbol=${selectedPair}&interval=${interval}&limit=50`;

      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (response.ok) {
        const klines = await response.json();

        // Transform Binance klines format to our CandleData format
        const data: CandleData[] = klines
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((kline: any, index: number) => {
            const timestamp = kline[0]; // Open time
            const open = parseFloat(kline[1]);
            const high = parseFloat(kline[2]);
            const low = parseFloat(kline[3]);
            const close = parseFloat(kline[4]);

            const dateObj = new Date(timestamp);
            return {
              time: dateObj.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              date: dateObj,
              dateTime: dateObj.toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }),
              open,
              high,
              low,
              close,
              color: close > open ? "#26a69a" : "#ef5350",
              index, // Add index here directly
            };
          })
          .map((candle: CandleData, index: number) => ({ ...candle, index }));

        setChartData(data);
      }
    } catch (error) {
      console.error("Error fetching klines data:", error);
    }
  };

  // Render candlestick wicks as individual elements
  // Fetch chart data when selected pair or timeframe changes
  useEffect(() => {
    fetchKlinesData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPair, timeframe, selectedExchange]);

  // Fetch data on mount and when dependencies change
  useEffect(() => {
    fetchAllPrices();
    fetchCurrentPrice();
    fetch24hrTicker();

    const interval = setInterval(() => {
      fetchCurrentPrice();
      fetch24hrTicker();
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPair, selectedExchange]);

  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    return num >= 1
      ? num.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : price;
  };

  return (
    <div className="px-8 max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-8 pt-8">
        <h1 className="text-3xl font-light text-[#F1F5F9] flex items-center gap-3">
          <ShowChartIcon sx={{ fontSize: 32 }} />
          Market Data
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
                    onClick={handleAccountSettings}
                    className="w-full flex items-center gap-3 px-4 py-3 text-[#F1F5F9] hover:bg-[#1E293B] hover:text-[#22C55E] transition-colors font-light"
                  >
                    <SettingsIcon sx={{ fontSize: 20 }} />
                    Account Settings
                  </button>
                  <button
                    onClick={handleLogout}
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

      {/* Chart Section */}
      <div className="bg-[#1E293B] rounded-2xl p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          {/* Current Pair Display */}
          <div>
            <h2 className="text-2xl font-normal text-[#F1F5F9]">
              {selectedPair}
            </h2>
            <p className="text-[#94A3B8] text-sm mt-1 font-light">
              Current Price:{" "}
              <span className="text-[#22C55E] font-normal">
                $
                {currentPrice
                  ? parseFloat(currentPrice).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : "---"}
              </span>
            </p>
          </div>

          {/* Exchange Selector */}
          <div className="flex items-center gap-2 bg-[#0F172A] px-3 py-2 rounded-lg">
            <span className="text-[#94A3B8] text-xs font-light">API</span>
            <select
              value={selectedExchange}
              onChange={(e) => setSelectedExchange(e.target.value)}
              className="bg-transparent text-[#F1F5F9] text-sm focus:outline-none font-light cursor-pointer"
            >
              <option value="Binance">Binance</option>
              <option value="Testnet">Testnet</option>
            </select>
          </div>
        </div>

        {/* Timeframe Selector */}
        <div className="flex items-center gap-2 mb-4">
          {["30m", "1h", "1D", "1W"].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1 rounded text-sm font-light transition-colors ${
                timeframe === tf
                  ? "bg-[#22C55E] text-white"
                  : "bg-[#0F172A] text-[#94A3B8] hover:text-[#F1F5F9]"
              }`}
            >
              {tf}
            </button>
          ))}
        </div>

        {/* Chart Container */}
        <div className="w-full h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#2b2f3e"
                opacity={0.2}
                vertical={false}
              />
              <XAxis
                dataKey="index"
                tick={{ fill: "#6b7280", fontSize: 11 }}
                stroke="#2b2f3e"
                tickLine={false}
                interval={Math.floor(chartData.length / 10)}
                tickFormatter={(index) => chartData[index]?.time || ""}
              />
              <YAxis
                domain={["dataMin - 100", "dataMax + 100"]}
                tick={{ fill: "#6b7280", fontSize: 11 }}
                stroke="#2b2f3e"
                tickLine={false}
                orientation="right"
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  border: "1px solid #1E293B",
                  borderRadius: "8px",
                  padding: "10px 14px",
                }}
                labelStyle={{ display: "none" }}
                formatter={(
                  _value: number,
                  _name: string,
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  props: any
                ) => {
                  const entry = chartData[props.payload.index];
                  if (entry) {
                    const isGreen = entry.close >= entry.open;
                    return [
                      <div key="tooltip" className="space-y-2">
                        <div className="text-[#F1F5F9] font-normal text-sm border-b border-[#1E293B] pb-2">
                          {entry.dateTime}
                        </div>
                        <div className="space-y-1 text-xs font-light">
                          <div className="flex justify-between gap-4">
                            <span className="text-[#94A3B8]">Open:</span>
                            <span className="text-[#F1F5F9] font-normal">
                              $
                              {entry.open.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-[#94A3B8]">High:</span>
                            <span className="text-[#F1F5F9] font-normal">
                              $
                              {entry.high.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-[#94A3B8]">Low:</span>
                            <span className="text-[#F1F5F9] font-normal">
                              $
                              {entry.low.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4 border-t border-[#1E293B] pt-1">
                            <span className="text-[#94A3B8]">Close:</span>
                            <span
                              className={`font-normal ${
                                isGreen ? "text-[#22C55E]" : "text-red-400"
                              }`}
                            >
                              $
                              {entry.close.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          </div>
                        </div>
                      </div>,
                      "",
                    ];
                  }
                  return null;
                }}
              />
              {/* Candlesticks */}
              <Bar
                dataKey="high"
                fill="transparent"
                shape={(props: unknown) => {
                  const { x, y, width, height, payload } = props as {
                    x: number;
                    y: number;
                    width: number;
                    height: number;
                    payload: CandleData;
                  };

                  if (
                    !payload ||
                    !payload.high ||
                    !payload.low ||
                    !payload.open ||
                    !payload.close
                  ) {
                    return <g />;
                  }

                  const { high, low, open, close } = payload;
                  const isGreen = close >= open;
                  const color = isGreen ? "#26a69a" : "#ef5350";

                  const allData = chartData;
                  if (allData.length === 0) return <g />;

                  const dataMax = Math.max(...allData.map((d) => d.high));
                  const padding = 100;
                  const domainMax = dataMax + padding;

                  // Calculate pixels per price unit
                  // height represents distance from 'high' to domainMin
                  const priceRangeForThisBar = domainMax - high;
                  const pixelsPerPriceUnit =
                    priceRangeForThisBar > 0
                      ? height / priceRangeForThisBar
                      : 0;

                  // Calculate Y positions relative to y (which is at 'high')
                  const yHigh = y;
                  const yLow = y + (high - low) * pixelsPerPriceUnit;
                  const yOpen = y + (high - open) * pixelsPerPriceUnit;
                  const yClose = y + (high - close) * pixelsPerPriceUnit;
                  const candleWidth = Math.min(width * 0.8, 12);
                  const centerX = x + width / 2;

                  const bodyTop = Math.min(yOpen, yClose);
                  const bodyHeight = Math.max(Math.abs(yClose - yOpen), 2);

                  return (
                    <g>
                      {/* Wick */}
                      <line
                        x1={centerX}
                        y1={yHigh}
                        x2={centerX}
                        y2={yLow}
                        stroke={color}
                        strokeWidth={2}
                        opacity={0.9}
                      />
                      {/* Body */}
                      <rect
                        x={centerX - candleWidth / 2}
                        y={bodyTop}
                        width={candleWidth}
                        height={bodyHeight}
                        fill={color}
                        opacity={1}
                      />
                    </g>
                  );
                }}
                isAnimationActive={false}
              />
              {/* Moving average line */}
              <Line
                type="monotone"
                dataKey="close"
                stroke="#26a69a"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={true}
                animationDuration={800}
                opacity={0.3}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Popular Pairs with Settings */}
      <div className="flex items-center justify-between gap-3 mb-6">
        {/* Left side - 6 pair buttons */}
        <div className="flex gap-3">
          {popularPairs.map((pair) => (
            <button
              key={pair.symbol}
              onClick={() => setSelectedPair(pair.symbol)}
              className={`px-6 py-3 rounded-xl font-light transition-all ${
                selectedPair === pair.symbol
                  ? "bg-[#22C55E] text-white shadow-lg shadow-[#22C55E]/30"
                  : "bg-[#1E293B] text-[#F1F5F9] hover:bg-[#22C55E]/20"
              }`}
            >
              {pair.label}
            </button>
          ))}
        </div>

        {/* Right side - Settings button */}
        <button
          onClick={() => setShowSettingsModal(true)}
          className="p-3 px-5 bg-[#1E293B] text-[#F1F5F9] rounded-xl hover:bg-[#22C55E]/20 transition-all flex items-center gap-2"
        >
          <SettingsIcon sx={{ fontSize: 20 }} />
          <span className="font-light">Settings</span>
        </button>
      </div>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#1E293B] rounded-2xl p-6 max-w-2xl w-full mx-4 border border-[#0F172A]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-normal text-[#F1F5F9]">
                Customize Pairs
              </h2>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-[#94A3B8] hover:text-[#F1F5F9] text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-[#94A3B8] font-light">
                Select up to 6 trading pairs to display as quick access buttons
                (currently {selectedPairsForButtons.length}/6 selected):
              </p>

              <div className="grid grid-cols-2 gap-3">
                {allAvailablePairs.map((pair) => {
                  const isSelected = selectedPairsForButtons.includes(
                    pair.symbol
                  );
                  return (
                    <button
                      key={pair.symbol}
                      onClick={() => togglePairSelection(pair.symbol)}
                      className={`px-4 py-3 rounded-xl transition-all text-left ${
                        isSelected
                          ? "bg-[#22C55E] text-white shadow-lg shadow-[#22C55E]/30"
                          : "bg-[#0F172A] text-[#F1F5F9] hover:bg-[#22C55E]/20"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-normal">{pair.label}</span>
                          <span className="text-xs text-[#94A3B8] ml-2 font-light">
                            {pair.symbol}
                          </span>
                        </div>
                        {isSelected && <span className="text-lg">✓</span>}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[#0F172A]">
                <button
                  onClick={() => {
                    setShowSettingsModal(false);
                    // Reset to saved state
                    const saved = localStorage.getItem("selectedPairs");
                    if (saved) {
                      setSelectedPairsForButtons(JSON.parse(saved));
                    }
                  }}
                  className="px-6 py-2 bg-[#0F172A] text-[#F1F5F9] rounded-xl hover:bg-[#1E293B] transition-colors font-light"
                >
                  Cancel
                </button>
                <button
                  onClick={saveSettings}
                  className="px-6 py-2 bg-[#22C55E] text-white rounded-xl hover:bg-[#22C55E]/80 transition-colors font-light"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Price Table */}
      <div className="bg-[#1E293B] rounded-2xl overflow-hidden max-w-4xl my-20 mx-auto">
        <div className="px-6 py-4 border-b border-[#0F172A]">
          <h3 className="text-xl font-normal text-[#F1F5F9]">
            Market Overview
          </h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#0F172A] bg-[#0F172A]">
              <th
                className="text-left p-5 text-[#94A3B8] font-normal text-base cursor-pointer hover:text-[#F1F5F9] transition-colors"
                onClick={() => handleSort("pair")}
              >
                <div className="flex items-center gap-2">
                  Pair
                  {sortConfig?.key === "pair" && (
                    <span className="text-[#22C55E]">
                      {sortConfig.direction === "asc" ? "↑" : "↓"}
                    </span>
                  )}
                </div>
              </th>
              <th
                className="text-right p-5 text-[#94A3B8] font-normal text-base cursor-pointer hover:text-[#F1F5F9] transition-colors"
                onClick={() => handleSort("price")}
              >
                <div className="flex items-center justify-end gap-2">
                  Price
                  {sortConfig?.key === "price" && (
                    <span className="text-[#22C55E]">
                      {sortConfig.direction === "asc" ? "↑" : "↓"}
                    </span>
                  )}
                </div>
              </th>
              <th
                className="text-right p-5 text-[#94A3B8] font-normal text-base cursor-pointer hover:text-[#F1F5F9] transition-colors"
                onClick={() => handleSort("change")}
              >
                <div className="flex items-center justify-end gap-2">
                  24h Change
                  {sortConfig?.key === "change" && (
                    <span className="text-[#22C55E]">
                      {sortConfig.direction === "asc" ? "↑" : "↓"}
                    </span>
                  )}
                </div>
              </th>
              <th
                className="text-right p-5 text-[#94A3B8] font-normal text-base cursor-pointer hover:text-[#F1F5F9] transition-colors"
                onClick={() => handleSort("volume")}
              >
                <div className="flex items-center justify-end gap-2">
                  Volume
                  {sortConfig?.key === "volume" && (
                    <span className="text-[#22C55E]">
                      {sortConfig.direction === "asc" ? "↑" : "↓"}
                    </span>
                  )}
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {getSortedPrices().map((item, index) => {
              // Find matching ticker data for this symbol
              const ticker = tickerData.find((t) => t.symbol === item.symbol);
              const change24h = ticker
                ? parseFloat(ticker.priceChangePercent).toFixed(2)
                : "0.00";
              const isPositive = parseFloat(change24h) > 0;
              const volume = ticker
                ? parseFloat(ticker.quoteVolume).toFixed(0)
                : "0";

              return (
                <tr
                  key={index}
                  className="border-b border-[#0F172A] hover:bg-[#0F172A] cursor-pointer transition-colors"
                  onClick={() => setSelectedPair(item.symbol)}
                >
                  <td className="p-5">
                    <div className="flex items-center gap-2">
                      <span className="text-[#F1F5F9] font-normal text-base">
                        {item.symbol}
                      </span>
                    </div>
                  </td>
                  <td className="p-5 text-right">
                    <span className="text-[#F1F5F9] font-normal text-base">
                      ${formatPrice(item.price)}
                    </span>
                  </td>
                  <td className="p-5 text-right">
                    <span
                      className={`font-normal text-base ${
                        isPositive ? "text-[#22C55E]" : "text-red-400"
                      }`}
                    >
                      {isPositive ? "+" : ""}
                      {change24h}%
                    </span>
                  </td>
                  <td className="p-5 text-right">
                    <span className="text-[#94A3B8] font-light text-base">
                      ${parseInt(volume).toLocaleString()}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Market;
