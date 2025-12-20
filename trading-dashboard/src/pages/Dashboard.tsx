import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import HomeIcon from "@mui/icons-material/Home";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import { useThemedStyles } from "../hooks/useThemedStyles";
import { useTheme } from "../contexts/ThemeContext";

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
  const { colors } = useThemedStyles();
  const { darkMode } = useTheme();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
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
    fetchAvatar();
    fetchUserProfile();
  }, []);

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

  useEffect(() => {
    const handleToggleSidebar = () => {
      window.dispatchEvent(new CustomEvent('sidebar-toggle-requested'));
    };
    window.addEventListener('toggle-sidebar', handleToggleSidebar);
    return () => window.removeEventListener('toggle-sidebar', handleToggleSidebar);
  }, []);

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
      {/* Header with search and profile */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-6 md:mb-8 px-4 md:px-8 pt-4 md:pt-8 gap-4">
        <h1 className="text-2xl md:text-3xl font-light flex items-center gap-2 md:gap-3" style={{ color: colors.text }}>
          <HomeIcon sx={{ fontSize: 28, color: colors.text }} />
          <span>Dashboard</span>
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
            <SearchIcon sx={{ fontSize: { xs: 20, md: 24 }, color: colors.text }} />
          </button>
          {/* Profile */}
          <div className="flex items-center gap-2 md:gap-3 px-3 md:px-4 py-2 rounded-xl flex-1 md:flex-none" style={{ backgroundColor: colors.surface }}>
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
                    onClick={handleAccountSettings}
                    className="w-full flex items-center gap-3 px-4 py-3 transition-colors font-light"
                    style={{ color: colors.text, backgroundColor: 'transparent' }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.hover; e.currentTarget.style.color = colors.accent; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = colors.text; }}
                  >
                    <SettingsIcon sx={{ fontSize: 20, color: 'inherit' }} />
                    Account Settings
                  </button>
                  <button
                    onClick={handleLogout}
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

      {/* Grid layout for panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 auto-rows-fr px-4 md:px-8">
        {/* Overview Panel */}
        <div className="rounded-2xl p-4 flex flex-col" style={{ backgroundColor: colors.surface }}>
          <h2 className="text-lg font-normal mb-3" style={{ color: colors.text }}>
            Portfolio Overview
          </h2>
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <p style={{ color: colors.textSecondary }}>Loading...</p>
            </div>
          ) : (
            <div className="space-y-1.5 flex-1 flex flex-col justify-center">
              <div className="flex justify-between items-center py-1.5 border-b" style={{ borderColor: colors.border }}>
                <span className="font-light text-sm" style={{ color: colors.text }}>
                  Binance
                </span>
                <span className="font-light text-sm" style={{ color: colors.text }}>
                  {formatCurrency(portfolioData.binance)}
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b" style={{ borderColor: colors.border }}>
                <span className="font-light text-sm" style={{ color: colors.text }}>
                  Binance Testnet
                </span>
                <span className="font-light text-sm" style={{ color: colors.text }}>
                  {formatCurrency(portfolioData.testnet)}
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5 pt-2">
                <span className="font-normal text-sm" style={{ color: colors.text }}>
                  Total:
                </span>
                <span className="font-normal text-lg" style={{ color: colors.accent }}>
                  {formatCurrency(portfolioData.total)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Top Assets Panel */}
        <div className="rounded-2xl p-4 flex flex-col" style={{ backgroundColor: colors.surface }}>
          <h2 className="text-lg font-normal mb-3" style={{ color: colors.text }}>
            Top Assets
          </h2>
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <p style={{ color: colors.textSecondary }}>Loading...</p>
            </div>
          ) : topAssets.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p style={{ color: colors.textSecondary }}>No assets found</p>
            </div>
          ) : (
            <div className="space-y-2 flex-1 flex flex-col justify-center">
              {topAssets.map((asset, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center py-2 border-b last:border-0"
                  style={{ borderColor: colors.border }}
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-normal text-sm relative" style={{ backgroundColor: colors.accent }}>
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
                      <p className="font-normal text-sm" style={{ color: colors.text }}>
                        {asset.asset}
                      </p>
                      <p className="text-xs" style={{ color: colors.textSecondary }}>
                        {asset.amount.toFixed(6)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-normal text-sm" style={{ color: colors.text }}>
                      {formatCurrency(asset.value)}
                    </p>
                    <p
                      className="text-xs flex items-center gap-1 justify-end"
                      style={{ color: asset.change24h >= 0 ? "#10B981" : "#EF4444" }}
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
        <div className="rounded-2xl p-4 flex flex-col" style={{ backgroundColor: colors.surface }}>
          <h2 className="text-lg font-normal mb-3" style={{ color: colors.text }}>
            24h Performance
          </h2>
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <p style={{ color: colors.textSecondary }}>Loading...</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center">
              <div className="text-center mb-3">
                <p className="font-light text-xs mb-2" style={{ color: colors.textSecondary }}>
                  Total Portfolio Change
                </p>
                <div className="flex items-center justify-center gap-2 mb-1">
                  {totalChange24h >= 0 ? (
                    <TrendingUpIcon
                      sx={{ fontSize: 28, color: "#10B981" }}
                    />
                  ) : (
                    <TrendingDownIcon
                      sx={{ fontSize: 28, color: "#EF4444" }}
                    />
                  )}
                  <p
                    className="text-3xl font-light"
                    style={{ color: totalChange24h >= 0 ? colors.accent : "#EF4444" }}
                  >
                    {totalChange24h >= 0 ? "+" : ""}
                    {totalChange24h.toFixed(2)}%
                  </p>
                </div>
                <p className="text-xs" style={{ color: colors.textSecondary }}>
                  {totalChange24h >= 0 ? "GAIN" : "LOSS"}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t" style={{ borderColor: colors.border }}>
                <div className="text-center">
                  <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>Portfolio Value</p>
                  <p className="font-normal text-sm" style={{ color: colors.text }}>
                    {formatCurrency(portfolioData.total)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>Top Asset</p>
                  <p className="font-normal text-sm" style={{ color: colors.text }}>
                    {topAssets.length > 0 ? topAssets[0].asset : "N/A"}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>24h Change ($)</p>
                  <p
                    className="font-normal text-sm"
                    style={{ color: totalChange24h >= 0 ? colors.accent : "#EF4444" }}
                  >
                    {totalChange24h >= 0 ? "+" : ""}
                    {formatCurrency(
                      (portfolioData.total * totalChange24h) / 100
                    )}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs mb-1" style={{ color: colors.textSecondary }}>Assets Count</p>
                  <p className="font-normal text-sm" style={{ color: colors.text }}>
                    {topAssets.length}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Latest Transactions Panel */}
        <div className="rounded-2xl p-4 flex flex-col" style={{ backgroundColor: colors.surface }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-normal" style={{ color: colors.text }}>
              Recent Transactions
            </h2>
            <button
              onClick={() => navigate("/transactions")}
              className="text-sm transition-colors px-3 py-1 rounded-lg"
              style={{ color: colors.accent, backgroundColor: 'transparent' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = colors.accentHover; e.currentTarget.style.backgroundColor = colors.hover; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = colors.accent; e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              View All →
            </button>
          </div>
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <p style={{ color: colors.textSecondary }}>Loading...</p>
            </div>
          ) : recentTransactions.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p style={{ color: colors.textSecondary }}>No transactions found</p>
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
                    className="flex items-center justify-between py-1 border-b last:border-0"
                    style={{ borderColor: colors.border }}
                  >
                    <span
                      className="font-normal w-12 text-sm"
                      style={{ color: tx.side === "BUY" ? colors.accent : "#EF4444" }}
                    >
                      {tx.side}
                    </span>
                    <span className="font-light flex-1 text-sm" style={{ color: colors.text }}>
                      {parseFloat(tx.executedQty).toFixed(4)}{" "}
                      {getAssetFromSymbol(tx.symbol)}
                    </span>
                    <div className="text-right">
                      <p className="font-light text-sm" style={{ color: colors.text }}>
                        {formatCurrency(total)}
                      </p>
                      <p className="text-xs" style={{ color: colors.textSecondary }}>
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
