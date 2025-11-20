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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExchange]);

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
    <div className="px-8 max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-8 pt-8">
        <h1 className="text-3xl font-light text-[#F1F5F9] flex items-center gap-3">
          <AccountBalanceWalletIcon sx={{ fontSize: 32 }} />
          Wallet
        </h1>
        <div className="flex items-center gap-4">
          {/* Refresh button */}
          <button
            onClick={fetchBalances}
            className="w-12 h-12 bg-[#1E293B] rounded-xl flex items-center justify-center hover:bg-[#22C55E] transition-colors group"
          >
            <RefreshIcon
              sx={{ fontSize: 24 }}
              className="text-[#F1F5F9] group-hover:text-white"
            />
          </button>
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

      <div>
        {/* Exchange Selector */}
        <div className="mb-6">
          <select
            value={selectedExchange}
            onChange={(e) => setSelectedExchange(e.target.value)}
            className="bg-[#1E293B] text-[#F1F5F9] px-4 py-3 rounded-xl border border-[#334155] focus:border-[#22C55E] focus:outline-none"
          >
            <option value="Binance">Binance</option>
            <option value="Binance Testnet">Binance Testnet</option>
          </select>
        </div>

        {/* Current Balance Section */}
        <div className="bg-[#1E293B] rounded-2xl p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-light text-[#F1F5F9]">
              Current Balance
            </h2>
            <div className="flex gap-2">
              {(["USD", "EUR", "PLN"] as const).map((curr) => (
                <button
                  key={curr}
                  onClick={() => setCurrency(curr)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    currency === curr
                      ? "bg-[#22C55E] text-white"
                      : "bg-[#0F172A] text-[#94A3B8] hover:bg-[#334155]"
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8 text-[#94A3B8]">
              Loading balance...
            </div>
          ) : (
            <>
              <div className="text-5xl font-light text-[#F1F5F9] mb-4">
                {formatCurrency(totalValue)}
              </div>
              <div
                className={`flex items-center gap-2 text-xl ${
                  totalChangePercent >= 0 ? "text-green-400" : "text-red-400"
                }`}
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
        <div className="bg-[#1E293B] rounded-2xl p-6">
          <h2 className="text-2xl font-light text-[#F1F5F9] mb-6">Assets</h2>

          {loading ? (
            <div className="text-center py-8 text-[#94A3B8]">
              Loading assets...
            </div>
          ) : balances.length === 0 ? (
            <div className="text-center py-8 text-[#94A3B8]">
              No assets found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#334155]">
                    <th
                      className="text-left px-4 py-4 text-[#94A3B8] font-normal text-sm cursor-pointer hover:text-[#F1F5F9] transition-colors"
                      onClick={() => handleSort("asset")}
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
                      className="text-left px-4 py-4 text-[#94A3B8] font-normal text-sm cursor-pointer hover:text-[#F1F5F9] transition-colors"
                      onClick={() => handleSort("amount")}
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
                      className="text-left px-4 py-4 text-[#94A3B8] font-normal text-sm cursor-pointer hover:text-[#F1F5F9] transition-colors"
                      onClick={() => handleSort("price")}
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
                      className="text-left px-4 py-4 text-[#94A3B8] font-normal text-sm cursor-pointer hover:text-[#F1F5F9] transition-colors"
                      onClick={() => handleSort("value")}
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
                      className="text-left px-4 py-4 text-[#94A3B8] font-normal text-sm cursor-pointer hover:text-[#F1F5F9] transition-colors"
                      onClick={() => handleSort("performance")}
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
                      className="border-b border-[#334155] hover:bg-[#0F172A] transition-colors"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#22C55E] rounded-full flex items-center justify-center text-white font-normal">
                            {asset.asset.substring(0, 2)}
                          </div>
                          <span className="text-[#F1F5F9] font-normal">
                            {asset.asset}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-[#F1F5F9]">
                        {asset.amount.toFixed(6)}
                      </td>
                      <td className="px-4 py-4 text-[#F1F5F9]">
                        {formatCurrency(asset.price)}
                      </td>
                      <td className="px-4 py-4 text-[#F1F5F9] font-normal">
                        {formatCurrency(asset.value)}
                      </td>
                      <td className="px-4 py-4">
                        <div
                          className={`flex items-center gap-1 ${
                            asset.change24h >= 0
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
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
