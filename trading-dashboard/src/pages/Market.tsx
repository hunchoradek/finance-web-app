import { useState, useEffect } from "react";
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

interface PriceData {
  symbol: string;
  price: string;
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

  const popularPairs = [
    { symbol: "BTCUSDT", label: "BTC/USD" },
    { symbol: "ETHEUR", label: "ETH/EUR" },
    { symbol: "BNBUSDT", label: "BNB/USD" },
    { symbol: "ADAUSDT", label: "ADA/USD" },
  ];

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
  }, [selectedPair, timeframe, selectedExchange]);

  // Fetch data on mount and when dependencies change
  useEffect(() => {
    fetchAllPrices();
    fetchCurrentPrice();

    const interval = setInterval(() => {
      fetchCurrentPrice();
    }, 10000); // Update every 10 seconds (less frequent)

    return () => clearInterval(interval);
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
    <div className="px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <span className="text-2xl">📊</span> Market Data
        </h1>

        {/* Exchange Selector */}
        <div className="flex items-center gap-2 bg-[#1a1f2e] px-4 py-2 rounded-lg">
          <span className="text-gray-400 text-sm">Choose API</span>
          <select
            value={selectedExchange}
            onChange={(e) => setSelectedExchange(e.target.value)}
            className="bg-[#0f1419] text-white px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:border-green-500"
          >
            <option value="Binance">Binance</option>
            <option value="Testnet">Testnet</option>
          </select>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-[#1a1f2e] rounded-lg p-6 mb-6">
        {/* Current Pair Display */}
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-white">{selectedPair}</h2>
          <p className="text-gray-400 text-sm mt-1">
            Current Price:{" "}
            <span className="text-green-400 font-semibold">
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

        {/* Timeframe Selector */}
        <div className="flex items-center gap-2 mb-4">
          {["30m", "1h", "1D", "1W"].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                timeframe === tf
                  ? "bg-green-500 text-white"
                  : "bg-[#0f1419] text-gray-400 hover:text-white"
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
                  backgroundColor: "#0f1419",
                  border: "1px solid #2b2f3e",
                  borderRadius: "8px",
                  padding: "10px 14px",
                }}
                labelStyle={{ display: "none" }}
                formatter={(_: number, __: string, props: any) => {
                  const entry = chartData[props.payload.index];
                  if (entry) {
                    const isGreen = entry.close >= entry.open;
                    return [
                      <div key="tooltip" className="space-y-2">
                        <div className="text-white font-semibold text-sm border-b border-gray-700 pb-2">
                          {entry.dateTime}
                        </div>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between gap-4">
                            <span className="text-gray-400">Open:</span>
                            <span className="text-white font-medium">
                              $
                              {entry.open.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-gray-400">High:</span>
                            <span className="text-white font-medium">
                              $
                              {entry.high.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-gray-400">Low:</span>
                            <span className="text-white font-medium">
                              $
                              {entry.low.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4 border-t border-gray-700 pt-1">
                            <span className="text-gray-400">Close:</span>
                            <span
                              className={`font-bold ${
                                isGreen ? "text-green-400" : "text-red-400"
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
                shape={(props: any) => {
                  const { x, y, width, height, payload } = props;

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

      {/* Popular Pairs */}
      <div className="flex gap-3 mb-6">
        {popularPairs.map((pair) => (
          <button
            key={pair.symbol}
            onClick={() => setSelectedPair(pair.symbol)}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              selectedPair === pair.symbol
                ? "bg-green-500 text-white border-2 border-green-400"
                : "bg-[#1a1f2e] text-gray-300 border-2 border-transparent hover:border-gray-600"
            }`}
          >
            {pair.label}
          </button>
        ))}

        <button className="ml-auto p-3 bg-green-500 text-white rounded-lg hover:bg-green-600">
          ☰
        </button>
      </div>

      {/* Price Table */}
      <div className="bg-[#1a1f2e] rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="text-left p-4 text-gray-400 font-medium">Pair</th>
              <th className="text-right p-4 text-gray-400 font-medium">
                Price
              </th>
            </tr>
          </thead>
          <tbody>
            {prices.slice(0, 10).map((item, index) => (
              <tr
                key={index}
                className="border-b border-gray-800 hover:bg-[#0f1419] cursor-pointer transition-colors"
                onClick={() => setSelectedPair(item.symbol)}
              >
                <td className="p-4 text-white font-medium">{item.symbol}</td>
                <td className="p-4 text-right text-white">
                  ${formatPrice(item.price)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Market;
