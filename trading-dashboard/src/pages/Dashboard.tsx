import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import HomeIcon from "@mui/icons-material/Home";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";

interface AssetData {
  asset: string;
  amount: number;
  value: number;
  price: number;
  change24h: number;
  exchange: string;
}

interface Transaction {
  symbol: string;
  orderId: number;
  price: string;
  origQty: string;
  executedQty: string;
  cummulativeQuoteQty: string;
  status: string;
  type: string;
  side: string;
  time: number;
  exchange: string;
}

const Dashboard = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [portfolioData, setPortfolioData] = useState({
    binance: 0,
    testnet: 0,
    total: 0,
  });
  const [topAssets, setTopAssets] = useState<AssetData[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>(
    []
  );
  const [totalChange24h, setTotalChange24h] = useState(0);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");

      // Fetch data from both exchanges in parallel
      const [binanceData, testnetData, transactionsData] = await Promise.all([
        fetchExchangeBalance(token, false),
        fetchExchangeBalance(token, true),
        fetchRecentTransactions(token),
      ]);

      const total = binanceData.total + testnetData.total;
      const totalChange =
        binanceData.total > 0 || testnetData.total > 0
          ? ((binanceData.change + testnetData.change) / total) * 100
          : 0;

      setPortfolioData({
        binance: binanceData.total,
        testnet: testnetData.total,
        total: total,
      });

      // Combine and get top 3 assets by value
      const allAssets = [...binanceData.assets, ...testnetData.assets];
      const sortedAssets = allAssets
        .sort((a, b) => b.value - a.value)
        .slice(0, 3);
      setTopAssets(sortedAssets);

      setTotalChange24h(totalChange);
      setRecentTransactions(transactionsData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setLoading(false);
    }
  };

  const fetchExchangeBalance = async (
    token: string | null,
    isTestnet: boolean
  ) => {
    const endpoint = isTestnet
      ? "/binance-market-data/testnet/"
      : "/binance-market-data/";

    try {
      const accountRes = await fetch(`http://127.0.0.1:8000${endpoint}`, {
        headers: { Authorization: `Token ${token}` },
      });

      if (!accountRes.ok) return { total: 0, change: 0, assets: [] };

      const accountData = await accountRes.json();
      if (!accountData.balances) return { total: 0, change: 0, assets: [] };

      const nonZeroBalances = accountData.balances.filter(
        (b: any) => parseFloat(b.free) + parseFloat(b.locked) > 0.0001
      );

      if (nonZeroBalances.length === 0)
        return { total: 0, change: 0, assets: [] };

      // Fetch prices and ticker
      const pricesEndpoint = isTestnet
        ? "/binance-market-data/testnet/all-prices/"
        : "/binance-market-data/all-prices/";
      const tickerEndpoint = isTestnet
        ? "/binance-market-data/testnet/24hr-ticker/"
        : "/binance-market-data/24hr-ticker/";

      const [pricesRes, tickerRes] = await Promise.all([
        fetch(`http://127.0.0.1:8000${pricesEndpoint}`, {
          headers: { Authorization: `Token ${token}` },
        }),
        fetch(`http://127.0.0.1:8000${tickerEndpoint}`, {
          headers: { Authorization: `Token ${token}` },
        }),
      ]);

      if (!pricesRes.ok || !tickerRes.ok)
        return { total: 0, change: 0, assets: [] };

      const pricesData = await pricesRes.json();
      const tickerData = await tickerRes.json();

      const priceMap: { [key: string]: number } = {};
      const changeMap: { [key: string]: number } = {};

      pricesData.forEach((p: any) => {
        const asset = p.symbol.replace("USDT", "");
        priceMap[asset] = parseFloat(p.price);
      });

      tickerData.forEach((t: any) => {
        const asset = t.symbol.replace("USDT", "");
        changeMap[asset] = parseFloat(t.priceChangePercent);
      });

      const assetsData = nonZeroBalances.map((balance: any) => {
        const amount = parseFloat(balance.free) + parseFloat(balance.locked);
        const price =
          balance.asset === "USDT" || balance.asset === "BUSD"
            ? 1
            : priceMap[balance.asset] || 0;
        const change24h =
          balance.asset === "USDT" || balance.asset === "BUSD"
            ? 0
            : changeMap[balance.asset] || 0;
        const value = amount * price;

        return {
          asset: balance.asset,
          amount,
          value,
          price,
          change24h,
          exchange: isTestnet ? "Testnet" : "Binance",
        };
      });

      const total = assetsData.reduce(
        (sum: number, asset: any) => sum + asset.value,
        0
      );
      const totalChange = assetsData.reduce(
        (sum: number, asset: any) =>
          sum + (asset.value * asset.change24h) / 100,
        0
      );

      return { total, change: totalChange, assets: assetsData };
    } catch (error) {
      return { total: 0, change: 0, assets: [] };
    }
  };

  const fetchRecentTransactions = async (token: string | null) => {
    try {
      const pairs = ["BTCUSDT", "ETHUSDT", "BNBUSDT"];
      const fetchPromises = [];

      for (const pair of pairs) {
        fetchPromises.push(
          fetch(
            `http://127.0.0.1:8000/binance-order/all-orders/?symbol=${pair}`,
            {
              headers: { Authorization: `Token ${token}` },
            }
          ).then(async (res) => ({
            data: res.ok ? await res.json() : [],
            exchange: "Binance",
          }))
        );

        fetchPromises.push(
          fetch(
            `http://127.0.0.1:8000/binance-order/testnet/all-orders/?symbol=${pair}`,
            {
              headers: { Authorization: `Token ${token}` },
            }
          ).then(async (res) => ({
            data: res.ok ? await res.json() : [],
            exchange: "Binance Testnet",
          }))
        );
      }

      const results = await Promise.all(fetchPromises);
      const allTransactions: Transaction[] = [];

      results.forEach((result) => {
        if (Array.isArray(result.data)) {
          result.data.forEach((t: any) => {
            allTransactions.push({ ...t, exchange: result.exchange });
          });
        }
      });

      allTransactions.sort((a, b) => b.time - a.time);
      return allTransactions.slice(0, 5);
    } catch (error) {
      return [];
    }
  };

  const getAssetFromSymbol = (symbol: string) => {
    return symbol.replace("USDT", "").replace("EUR", "").replace("BUSD", "");
  };

  const formatCurrency = (value: number) => {
    return `$${value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleAccountSettings = () => {
    setIsMenuOpen(false);
    navigate("/settings");
  };

  const handleLogout = () => {
    setIsMenuOpen(false);
    localStorage.removeItem("authToken");
    window.location.reload();
  };

  return (
    <div className="px-8 max-w-full overflow-x-hidden">
      {/* Header with search and profile */}
      <div className="flex items-center justify-between mb-8 px-8 pt-8">
        <h1 className="text-3xl font-light text-[#F1F5F9] flex items-center gap-3">
          <HomeIcon sx={{ fontSize: 32 }} />
          Dashboard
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

      {/* Grid layout for panels */}
      <div className="grid grid-cols-2 gap-3 auto-rows-fr">
        {/* Overview Panel */}
        <div className="bg-[#1E293B] rounded-2xl p-4 flex flex-col">
          <h2 className="text-lg font-normal text-[#F1F5F9] mb-3">
            Portfolio Overview
          </h2>
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[#94A3B8]">Loading...</p>
            </div>
          ) : (
            <div className="space-y-1.5 flex-1 flex flex-col justify-center">
              <div className="flex justify-between items-center py-1.5 border-b border-[#0F172A]">
                <span className="text-[#F1F5F9] font-light text-sm">
                  Binance
                </span>
                <span className="text-[#F1F5F9] font-light text-sm">
                  {formatCurrency(portfolioData.binance)}
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-[#0F172A]">
                <span className="text-[#F1F5F9] font-light text-sm">
                  Binance Testnet
                </span>
                <span className="text-[#F1F5F9] font-light text-sm">
                  {formatCurrency(portfolioData.testnet)}
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5 pt-2">
                <span className="text-[#F1F5F9] font-normal text-sm">
                  Total:
                </span>
                <span className="text-[#22C55E] font-normal text-lg">
                  {formatCurrency(portfolioData.total)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Top Assets Panel */}
        <div className="bg-[#1E293B] rounded-2xl p-4 flex flex-col">
          <h2 className="text-lg font-normal text-[#F1F5F9] mb-3">
            Top Assets
          </h2>
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[#94A3B8]">Loading...</p>
            </div>
          ) : topAssets.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[#94A3B8]">No assets found</p>
            </div>
          ) : (
            <div className="space-y-2 flex-1 flex flex-col justify-center">
              {topAssets.map((asset, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center py-2 border-b border-[#0F172A] last:border-0"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className="w-9 h-9 bg-[#22C55E] rounded-full flex items-center justify-center text-white font-normal text-sm relative">
                      {asset.asset.substring(0, 2)}
                      <div
                        className={`absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold ${
                          asset.exchange === "Binance"
                            ? "bg-[#F0B90B]"
                            : "bg-[#64748B]"
                        }`}
                      >
                        {asset.exchange === "Binance" ? "B" : "T"}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[#F1F5F9] font-normal text-sm">
                        {asset.asset}
                      </p>
                      <p className="text-[#94A3B8] text-xs">
                        {asset.amount.toFixed(6)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[#F1F5F9] font-normal text-sm">
                      {formatCurrency(asset.value)}
                    </p>
                    <p
                      className={`text-xs flex items-center gap-1 justify-end ${
                        asset.change24h >= 0 ? "text-green-400" : "text-red-400"
                      }`}
                    >
                      {asset.change24h >= 0 ? (
                        <TrendingUpIcon sx={{ fontSize: 12 }} />
                      ) : (
                        <TrendingDownIcon sx={{ fontSize: 12 }} />
                      )}
                      {asset.change24h >= 0 ? "+" : ""}
                      {asset.change24h.toFixed(2)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 24h Performance Panel */}
        <div className="bg-[#1E293B] rounded-2xl p-4 flex flex-col">
          <h2 className="text-lg font-normal text-[#F1F5F9] mb-3">
            24h Performance
          </h2>
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[#94A3B8]">Loading...</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center">
              <div className="text-center mb-3">
                <p className="text-[#94A3B8] font-light text-xs mb-2">
                  Total Portfolio Change
                </p>
                <div className="flex items-center justify-center gap-2 mb-1">
                  {totalChange24h >= 0 ? (
                    <TrendingUpIcon
                      sx={{ fontSize: 28 }}
                      className="text-green-400"
                    />
                  ) : (
                    <TrendingDownIcon
                      sx={{ fontSize: 28 }}
                      className="text-red-400"
                    />
                  )}
                  <p
                    className={`text-3xl font-light ${
                      totalChange24h >= 0 ? "text-[#22C55E]" : "text-[#EF4444]"
                    }`}
                  >
                    {totalChange24h >= 0 ? "+" : ""}
                    {totalChange24h.toFixed(2)}%
                  </p>
                </div>
                <p className="text-[#94A3B8] text-xs">
                  {totalChange24h >= 0 ? "GAIN" : "LOSS"}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-[#0F172A]">
                <div className="text-center">
                  <p className="text-[#94A3B8] text-xs mb-1">Portfolio Value</p>
                  <p className="text-[#F1F5F9] font-normal text-sm">
                    {formatCurrency(portfolioData.total)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-[#94A3B8] text-xs mb-1">Top Asset</p>
                  <p className="text-[#F1F5F9] font-normal text-sm">
                    {topAssets.length > 0 ? topAssets[0].asset : "N/A"}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-[#94A3B8] text-xs mb-1">24h Change ($)</p>
                  <p
                    className={`font-normal text-sm ${
                      totalChange24h >= 0 ? "text-[#22C55E]" : "text-[#EF4444]"
                    }`}
                  >
                    {totalChange24h >= 0 ? "+" : ""}
                    {formatCurrency(
                      (portfolioData.total * totalChange24h) / 100
                    )}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-[#94A3B8] text-xs mb-1">Assets Count</p>
                  <p className="text-[#F1F5F9] font-normal text-sm">
                    {topAssets.length}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Latest Transactions Panel */}
        <div className="bg-[#1E293B] rounded-2xl p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-normal text-[#F1F5F9]">
              Recent Transactions
            </h2>
            <button
              onClick={() => navigate("/transactions")}
              className="text-[#22C55E] hover:text-[#16A34A] text-sm transition-colors"
            >
              View All →
            </button>
          </div>
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[#94A3B8]">Loading...</p>
            </div>
          ) : recentTransactions.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[#94A3B8]">No transactions found</p>
            </div>
          ) : (
            <div className="space-y-2 flex-1 flex flex-col justify-center">
              {recentTransactions.map((tx, idx) => {
                const price =
                  tx.price === "0.00000000" || parseFloat(tx.price) === 0
                    ? parseFloat(tx.cummulativeQuoteQty) /
                      parseFloat(tx.executedQty)
                    : parseFloat(tx.price);
                const total = parseFloat(tx.executedQty) * price;

                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-1 border-b border-[#0F172A] last:border-0"
                  >
                    <span
                      className={`font-normal w-12 text-sm ${
                        tx.side === "BUY" ? "text-[#22C55E]" : "text-[#EF4444]"
                      }`}
                    >
                      {tx.side}
                    </span>
                    <span className="text-[#F1F5F9] font-light flex-1 text-sm">
                      {parseFloat(tx.executedQty).toFixed(4)}{" "}
                      {getAssetFromSymbol(tx.symbol)}
                    </span>
                    <div className="text-right">
                      <p className="text-[#F1F5F9] font-light text-sm">
                        {formatCurrency(total)}
                      </p>
                      <p className="text-[#94A3B8] text-xs">
                        {formatDate(tx.time)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
