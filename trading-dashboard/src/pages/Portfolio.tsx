import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { useThemedStyles } from "../hooks/useThemedStyles";
import { useTheme } from "../contexts/ThemeContext";

interface Balance {
  asset: string;
  free: string;
  locked: string;
}

interface AssetData {
  asset: string;
  amount: number;
  value: number;
  price: number;
  change24h: number;
}

const Portfolio = () => {
  const navigate = useNavigate();
  const { colors } = useThemedStyles();
  const { darkMode } = useTheme();
  const [balances, setBalances] = useState<AssetData[]>([]);
  const [totalValue, setTotalValue] = useState(0);
  const [totalChange, setTotalChange] = useState(0);
  const [totalChangePercent, setTotalChangePercent] = useState(0);
  const [currency, setCurrency] = useState<"USD" | "EUR" | "PLN">("USD");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedExchange, setSelectedExchange] = useState("Binance Testnet");
  const [sortColumn, setSortColumn] = useState<string>("value");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const currencySymbols = {
    USD: "$",
    EUR: "€",
    PLN: "zł",
  };

  // Approximate conversion rates (you can fetch these from an API for real-time rates)
  const conversionRates = {
    USD: 1,
    EUR: 0.92,
    PLN: 4.05,
  };

  // Fetch account balances
  useEffect(() => {
    fetchBalances();
    fetchAvatar();
    fetchUserProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExchange]);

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

  const fetchBalances = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      const endpoint =
        selectedExchange === "Binance Testnet"
          ? "/binance-market-data/testnet/"
          : "/binance-market-data/";

      console.log("Fetching account data from:", endpoint);

      // Get account data
      const accountRes = await fetch(`http://127.0.0.1:8000${endpoint}`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (!accountRes.ok) {
        const errorText = await accountRes.text();
        console.error("Account fetch failed:", accountRes.status, errorText);
        setLoading(false);
        return;
      }

      const accountData = await accountRes.json();
      console.log("Account data:", accountData);

      if (!accountData.balances) {
        console.error("No balances in account data");
        setLoading(false);
        return;
      }

      // Filter balances with meaningful amounts (> 0.0001 to avoid dust)
      const nonZeroBalances = accountData.balances.filter((b: Balance) => {
        const total = parseFloat(b.free) + parseFloat(b.locked);
        return total > 0.0001;
      });

      if (nonZeroBalances.length === 0) {
        console.log("No assets with balance found");
        setBalances([]);
        setTotalValue(0);
        setTotalChange(0);
        setTotalChangePercent(0);
        setLoading(false);
        return;
      }

      console.log(
        "Non-zero balances:",
        nonZeroBalances.map((b: Balance) => `${b.asset}: ${b.free}`)
      );

      // Fetch prices for all assets
      const pricesEndpoint =
        selectedExchange === "Binance Testnet"
          ? "/binance-market-data/testnet/all-prices/"
          : "/binance-market-data/all-prices/";

      const pricesRes = await fetch(`http://127.0.0.1:8000${pricesEndpoint}`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (!pricesRes.ok) {
        console.error("Prices fetch failed:", pricesRes.status);
        setLoading(false);
        return;
      }

      const pricesData = await pricesRes.json();
      console.log("Prices data count:", pricesData.length);

      // Fetch 24hr ticker for all symbols
      const tickerEndpoint =
        selectedExchange === "Binance Testnet"
          ? "/binance-market-data/testnet/24hr-ticker/"
          : "/binance-market-data/24hr-ticker/";

      const tickerRes = await fetch(`http://127.0.0.1:8000${tickerEndpoint}`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (!tickerRes.ok) {
        console.error("Ticker fetch failed:", tickerRes.status);
        setLoading(false);
        return;
      }

      const tickerData = await tickerRes.json();
      console.log("Ticker data count:", tickerData.length);

      // Create price map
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

      // Create asset data
      const assetsData = nonZeroBalances.map((balance: Balance) => {
        const amount = parseFloat(balance.free) + parseFloat(balance.locked);
        let price = 0;
        let change24h = 0;

        if (balance.asset === "USDT" || balance.asset === "BUSD") {
          price = 1;
          change24h = 0;
        } else {
          price = priceMap[balance.asset] || 0;
          change24h = changeMap[balance.asset] || 0;
        }

        const value = amount * price;

        return {
          asset: balance.asset,
          amount,
          value,
          price,
          change24h,
        };
      });

      // Sort by value (highest first)
      assetsData.sort((a: AssetData, b: AssetData) => b.value - a.value);

      // Calculate total portfolio value
      const total = assetsData.reduce(
        (sum: number, asset: AssetData) => sum + asset.value,
        0
      );

      // Calculate total change (weighted average)
      const totalChangeValue = assetsData.reduce(
        (sum: number, asset: AssetData) =>
          sum + (asset.value * asset.change24h) / 100,
        0
      );
      const changePercent = total > 0 ? (totalChangeValue / total) * 100 : 0;

      setBalances(assetsData);
      setTotalValue(total);
      setTotalChange(totalChangeValue);
      setTotalChangePercent(changePercent);
      setLoading(false);

      console.log("Portfolio loaded successfully:", {
        assets: assetsData.length,
        totalValue: total,
      });
    } catch (error) {
      console.error("Error fetching balances:", error);
      setLoading(false);
    }
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("desc");
    }
  };

  const sortedBalances = [...balances].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (sortColumn) {
      case "asset":
        aValue = a.asset;
        bValue = b.asset;
        break;
      case "amount":
        aValue = a.amount;
        bValue = b.amount;
        break;
      case "price":
        aValue = a.price;
        bValue = b.price;
        break;
      case "value":
        aValue = a.value;
        bValue = b.value;
        break;
      case "performance":
        aValue = a.change24h;
        bValue = b.change24h;
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
    if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  const formatCurrency = (value: number) => {
    const convertedValue = value * conversionRates[currency];
    return `${currencySymbols[currency]}${convertedValue.toLocaleString(
      undefined,
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    )}`;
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
          <AccountBalanceWalletIcon sx={{ fontSize: 28 }} />
          Wallet
        </h1>
        <div className="flex items-center gap-2 md:gap-4 w-full md:w-auto">
          {/* Refresh button */}
          <button
            onClick={fetchBalances}
            className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
            style={{ backgroundColor: colors.surface }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accent}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.surface}
          >
            <RefreshIcon sx={{ fontSize: 22, color: colors.text }} />
          </button>
          {/* Search button */}
          <button 
            className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
            style={{ backgroundColor: colors.surface }}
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

      <div>
        {/* Exchange Selector */}
        <div className="mb-6 px-4 md:px-0">
          <select
            value={selectedExchange}
            onChange={(e) => setSelectedExchange(e.target.value)}
            className="w-full sm:w-auto px-4 py-3 rounded-xl focus:outline-none"
            style={{ 
              backgroundColor: colors.surface, 
              color: colors.text,
              border: `1px solid ${colors.border}`,
            }}
            onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
            onBlur={(e) => e.currentTarget.style.borderColor = colors.border}
          >
            <option value="Binance">Binance</option>
            <option value="Binance Testnet">Binance Testnet</option>
          </select>
        </div>

        {/* Current Balance Section */}
        <div className="rounded-2xl p-6 md:p-8 mb-6" style={{ backgroundColor: colors.surface }}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h2 className="text-xl font-light" style={{ color: colors.text }}>
              Current Balance
            </h2>
            <div className="flex flex-wrap gap-2">
              {(["USD", "EUR", "PLN"] as const).map((curr) => (
                <button
                  key={curr}
                  onClick={() => setCurrency(curr)}
                  className="px-3 sm:px-4 py-2 rounded-lg transition-colors"
                  style={{
                    backgroundColor: currency === curr ? colors.accent : colors.background,
                    color: currency === curr ? 'white' : colors.textSecondary
                  }}
                  onMouseEnter={(e) => {
                    if (currency !== curr) {
                      e.currentTarget.style.backgroundColor = colors.surfaceLight;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (currency !== curr) {
                      e.currentTarget.style.backgroundColor = colors.background;
                    }
                  }}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8" style={{ color: colors.textSecondary }}>
              Loading balance...
            </div>
          ) : (
            <>
              <div className="text-3xl sm:text-5xl font-light mb-4" style={{ color: colors.text }}>
                {formatCurrency(totalValue)}
              </div>
              <div
                className="flex flex-wrap items-center gap-2 text-lg sm:text-xl"
                style={{
                  color: totalChangePercent >= 0 ? colors.success : colors.error
                }}
              >
                {totalChangePercent >= 0 ? (
                  <TrendingUpIcon sx={{ fontSize: 24 }} />
                ) : (
                  <TrendingDownIcon sx={{ fontSize: 24 }} />
                )}
                <span>
                  {formatCurrency(Math.abs(totalChange))} (
                  {totalChangePercent >= 0 ? "+" : ""}
                  {totalChangePercent.toFixed(2)}%)
                </span>
              </div>
            </>
          )}
        </div>

        {/* Assets Section */}
        <div className="rounded-2xl p-6" style={{ backgroundColor: colors.surface }}>
          <h2 className="text-xl sm:text-2xl font-light mb-6" style={{ color: colors.text }}>Assets</h2>

          {loading ? (
            <div className="text-center py-8" style={{ color: colors.textSecondary }}>
              Loading assets...
            </div>
          ) : balances.length === 0 ? (
            <div className="text-center py-8" style={{ color: colors.textSecondary }}>
              No assets found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                    <th
                      className="text-left px-3 sm:px-4 py-3 sm:py-4 font-normal text-sm cursor-pointer transition-colors"
                      style={{ color: colors.textSecondary }}
                      onClick={() => handleSort("asset")}
                      onMouseEnter={(e) => e.currentTarget.style.color = colors.text}
                      onMouseLeave={(e) => e.currentTarget.style.color = colors.textSecondary}
                    >
                      <div className="flex items-center gap-2">
                        Asset
                        {sortColumn === "asset" &&
                          (sortDirection === "asc" ? (
                            <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                          ) : (
                            <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                          ))}
                      </div>
                    </th>
                    <th
                      className="text-left px-3 sm:px-4 py-3 sm:py-4 font-normal text-sm cursor-pointer transition-colors"
                      style={{ color: colors.textSecondary }}
                      onClick={() => handleSort("amount")}
                      onMouseEnter={(e) => e.currentTarget.style.color = colors.text}
                      onMouseLeave={(e) => e.currentTarget.style.color = colors.textSecondary}
                    >
                      <div className="flex items-center gap-2">
                        Amount
                        {sortColumn === "amount" &&
                          (sortDirection === "asc" ? (
                            <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                          ) : (
                            <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                          ))}
                      </div>
                    </th>
                    <th
                      className="text-left px-3 sm:px-4 py-3 sm:py-4 font-normal text-sm cursor-pointer transition-colors"
                      style={{ color: colors.textSecondary }}
                      onClick={() => handleSort("price")}
                      onMouseEnter={(e) => e.currentTarget.style.color = colors.text}
                      onMouseLeave={(e) => e.currentTarget.style.color = colors.textSecondary}
                    >
                      <div className="flex items-center gap-2">
                        Price
                        {sortColumn === "price" &&
                          (sortDirection === "asc" ? (
                            <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                          ) : (
                            <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                          ))}
                      </div>
                    </th>
                    <th
                      className="text-left px-3 sm:px-4 py-3 sm:py-4 font-normal text-sm cursor-pointer transition-colors"
                      style={{ color: colors.textSecondary }}
                      onClick={() => handleSort("value")}
                      onMouseEnter={(e) => e.currentTarget.style.color = colors.text}
                      onMouseLeave={(e) => e.currentTarget.style.color = colors.textSecondary}
                    >
                      <div className="flex items-center gap-2">
                        Value
                        {sortColumn === "value" &&
                          (sortDirection === "asc" ? (
                            <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                          ) : (
                            <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                          ))}
                      </div>
                    </th>
                    <th
                      className="text-left px-3 sm:px-4 py-3 sm:py-4 font-normal text-sm cursor-pointer transition-colors"
                      style={{ color: colors.textSecondary }}
                      onClick={() => handleSort("performance")}
                      onMouseEnter={(e) => e.currentTarget.style.color = colors.text}
                      onMouseLeave={(e) => e.currentTarget.style.color = colors.textSecondary}
                    >
                      <div className="flex items-center gap-2">
                        Performance
                        {sortColumn === "performance" &&
                          (sortDirection === "asc" ? (
                            <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                          ) : (
                            <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                          ))}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedBalances.map((asset) => (
                    <tr
                      key={asset.asset}
                      className="transition-colors"
                      style={{ borderBottom: `1px solid ${colors.border}` }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td className="px-3 sm:px-4 py-3 sm:py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center font-normal" style={{ backgroundColor: colors.accent, color: 'white' }}>
                            {asset.asset.substring(0, 2)}
                          </div>
                          <span className="font-normal" style={{ color: colors.text }}>
                            {asset.asset}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 sm:px-4 py-3 sm:py-4" style={{ color: colors.text }}>
                        {asset.amount.toFixed(6)}
                      </td>
                      <td className="px-3 sm:px-4 py-3 sm:py-4" style={{ color: colors.text }}>
                        {formatCurrency(asset.price)}
                      </td>
                      <td className="px-3 sm:px-4 py-3 sm:py-4 font-normal" style={{ color: colors.text }}>
                        {formatCurrency(asset.value)}
                      </td>
                      <td className="px-3 sm:px-4 py-3 sm:py-4">
                        <div
                          className="flex items-center gap-1"
                          style={{
                            color: asset.change24h >= 0 ? colors.success : colors.error
                          }}
                        >
                          {asset.change24h >= 0 ? (
                            <TrendingUpIcon sx={{ fontSize: 18 }} />
                          ) : (
                            <TrendingDownIcon sx={{ fontSize: 18 }} />
                          )}
                          <span>
                            {asset.change24h >= 0 ? "+" : ""}
                            {asset.change24h.toFixed(2)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Portfolio;
