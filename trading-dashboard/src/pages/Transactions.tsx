import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CloseIcon from "@mui/icons-material/Close";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { useThemedStyles } from "../hooks/useThemedStyles";
import { useTheme } from "../contexts/ThemeContext";

interface Transaction {
  symbol: string;
  orderId: number;
  price: string;
  origQty: string;
  executedQty: string;
  status: string;
  type: string;
  side: string;
  time: number;
  updateTime: number;
}

interface TransactionDetail {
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
  updateTime: number;
}

const Transactions = () => {
  const navigate = useNavigate();
  const { colors } = useThemedStyles();
  const { darkMode } = useTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<
    Transaction[]
  >([]);
  const [selectedExchange, setSelectedExchange] = useState("all");
  const [selectedAsset, setSelectedAsset] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [selectedTransaction, setSelectedTransaction] =
    useState<TransactionDetail | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sortColumn, setSortColumn] = useState<string>("time");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedTransaction) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedTransaction(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedTransaction]);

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

  // Fetch avatar on mount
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
    fetchAvatar();
  }, []);

  const exchanges = ["all", "Binance", "Binance Testnet"];
  const assets = [
    "all",
    "BTC",
    "ETH",
    "BNB",
    "ADA",
    "SOL",
    "XRP",
    "DOGE",
    "DOT",
    "MATIC",
    "LTC",
  ];

  // Fetch all transactions
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const token = localStorage.getItem("authToken");

        // Trading pairs to fetch
        const tradingPairs = [
          "BTCUSDT",
          "ETHUSDT",
          "BNBUSDT",
          "ADAUSDT",
          "SOLUSDT",
          "XRPUSDT",
          "DOGEUSDT",
          "DOTUSDT",
          "MATICUSDT",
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

        // Fetch from both exchanges for all pairs
        const fetchPromises = [];

        for (const pair of tradingPairs) {
          fetchPromises.push(
            fetch(
              `http://127.0.0.1:8000/binance-order/all-orders/?symbol=${pair}`,
              {
                headers: {
                  Authorization: `Token ${token}`,
                },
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
                headers: {
                  Authorization: `Token ${token}`,
                },
              }
            ).then(async (res) => ({
              data: res.ok ? await res.json() : [],
              exchange: "Binance Testnet",
            }))
          );
        }

        const results = await Promise.all(fetchPromises);

        // Combine all transactions and mark exchange
        const allTransactions: any[] = [];
        results.forEach((result) => {
          if (Array.isArray(result.data)) {
            result.data.forEach((t: Transaction) => {
              allTransactions.push({
                ...t,
                exchange: result.exchange,
              });
            });
          }
        });

        // Sort by time (newest first)
        allTransactions.sort((a, b) => b.time - a.time);

        setTransactions(allTransactions);
        setFilteredTransactions(allTransactions);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching transactions:", error);
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Apply filters
  useEffect(() => {
    let filtered = [...transactions];

    // Exchange filter
    if (selectedExchange !== "all") {
      filtered = filtered.filter((t: any) => t.exchange === selectedExchange);
    }

    // Asset filter
    if (selectedAsset !== "all") {
      filtered = filtered.filter((t) => t.symbol.includes(selectedAsset));
    }

    // Date filter
    if (dateFilter !== "all") {
      const now = Date.now();
      const dayMs = 24 * 60 * 60 * 1000;

      filtered = filtered.filter((t) => {
        switch (dateFilter) {
          case "today":
            return now - t.time < dayMs;
          case "week":
            return now - t.time < 7 * dayMs;
          case "month":
            return now - t.time < 30 * dayMs;
          default:
            return true;
        }
      });
    }

    setFilteredTransactions(filtered);
  }, [selectedExchange, selectedAsset, dateFilter, transactions]);

  const handleViewDetails = (transaction: Transaction) => {
    setSelectedTransaction(transaction as TransactionDetail);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getAssetFromSymbol = (symbol: string) => {
    return symbol.replace("USDT", "").replace("EUR", "").replace("BUSD", "");
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("desc");
    }
  };

  const sortedTransactions = [...filteredTransactions].sort(
    (a: any, b: any) => {
      let aValue: any;
      let bValue: any;

      switch (sortColumn) {
        case "type":
          aValue = a.side;
          bValue = b.side;
          break;
        case "asset":
          aValue = getAssetFromSymbol(a.symbol);
          bValue = getAssetFromSymbol(b.symbol);
          break;
        case "price":
          aValue =
            a.price === "0.00000000" || parseFloat(a.price) === 0
              ? parseFloat(a.cummulativeQuoteQty) / parseFloat(a.executedQty)
              : parseFloat(a.price);
          bValue =
            b.price === "0.00000000" || parseFloat(b.price) === 0
              ? parseFloat(b.cummulativeQuoteQty) / parseFloat(b.executedQty)
              : parseFloat(b.price);
          break;
        case "amount":
          aValue = parseFloat(a.executedQty);
          bValue = parseFloat(b.executedQty);
          break;
        case "status":
          aValue = a.status;
          bValue = b.status;
          break;
        case "time":
          aValue = a.time;
          bValue = b.time;
          break;
        case "exchange":
          aValue = a.exchange;
          bValue = b.exchange;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
      return 0;
    }
  );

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
          <ReceiptLongIcon sx={{ fontSize: 28 }} />
          Transactions
        </h1>
        <div className="flex items-center gap-2 md:gap-4 w-full md:w-auto">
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
        {/* Filters */}
        <div className="flex flex-wrap gap-3 md:gap-4 mb-6 px-4 md:px-0">
          {/* Exchange Filter */}
          <div className="flex items-center gap-2 rounded-xl px-4 py-2 w-full sm:w-auto" style={{ backgroundColor: colors.surface }}>
            <span className="text-sm" style={{ color: colors.textSecondary }}>Exchange</span>
            <select
              key={`exchange-${darkMode}`}
              value={selectedExchange}
              onChange={(e) => setSelectedExchange(e.target.value)}
              className="bg-transparent outline-none cursor-pointer"
              style={{ color: colors.text }}
            >
              {exchanges.map((exchange) => (
                <option
                  key={exchange}
                  value={exchange}
                  style={{ backgroundColor: colors.surface }}
                >
                  {exchange === "all" ? "All Exchanges" : exchange}
                </option>
              ))}
            </select>
            <ArrowDropDownIcon
              sx={{ fontSize: 20 }}
              style={{ color: colors.textSecondary }}
            />
          </div>

          {/* Date Filter */}
          <div className="flex items-center gap-2 rounded-xl px-4 py-2 w-full sm:w-auto" style={{ backgroundColor: colors.surface }}>
            <span className="text-sm" style={{ color: colors.textSecondary }}>Date</span>
            <select
              key={`date-${darkMode}`}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent outline-none cursor-pointer"
              style={{ color: colors.text }}
            >
              <option value="all" style={{ backgroundColor: colors.surface }}>
                All Time
              </option>
              <option value="today" style={{ backgroundColor: colors.surface }}>
                Today
              </option>
              <option value="week" style={{ backgroundColor: colors.surface }}>
                Last 7 Days
              </option>
              <option value="month" style={{ backgroundColor: colors.surface }}>
                Last 30 Days
              </option>
            </select>
            <ArrowDropDownIcon
              sx={{ fontSize: 20 }}
              style={{ color: colors.textSecondary }}
            />
          </div>

          {/* Asset Filter */}
          <div className="flex items-center gap-2 rounded-xl px-4 py-2 w-full sm:w-auto" style={{ backgroundColor: colors.surface }}>
            <span className="text-sm" style={{ color: colors.textSecondary }}>Asset</span>
            <select
              key={`asset-${darkMode}`}
              value={selectedAsset}
              onChange={(e) => setSelectedAsset(e.target.value)}
              className="bg-transparent outline-none cursor-pointer"
              style={{ color: colors.text }}
            >
              {assets.map((asset) => (
                <option key={asset} value={asset} style={{ backgroundColor: colors.surface }}>
                  {asset === "all" ? "All Assets" : asset}
                </option>
              ))}
            </select>
            <ArrowDropDownIcon
              sx={{ fontSize: 20 }}
              style={{ color: colors.textSecondary }}
            />
          </div>
        </div>

        {/* Transactions Table */}
        <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: colors.surface }}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px]">
            <thead>
              <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                <th
                  className="text-left px-3 sm:px-6 py-3 sm:py-4 font-normal text-sm cursor-pointer transition-colors"
                  style={{ color: colors.textSecondary }}
                  onClick={() => handleSort("type")}
                  onMouseEnter={(e) => e.currentTarget.style.color = colors.text}
                  onMouseLeave={(e) => e.currentTarget.style.color = colors.textSecondary}
                >
                  <div className="flex items-center gap-2">
                    Type
                    {sortColumn === "type" &&
                      (sortDirection === "asc" ? (
                        <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                      ) : (
                        <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                      ))}
                  </div>
                </th>
                <th
                  className="text-left px-3 sm:px-6 py-3 sm:py-4 font-normal text-sm cursor-pointer transition-colors"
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
                  className="text-left px-3 sm:px-6 py-3 sm:py-4 font-normal text-sm cursor-pointer transition-colors"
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
                  className="text-left px-3 sm:px-6 py-3 sm:py-4 font-normal text-sm cursor-pointer transition-colors"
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
                  className="text-left px-3 sm:px-6 py-3 sm:py-4 font-normal text-sm cursor-pointer transition-colors"
                  style={{ color: colors.textSecondary }}
                  onClick={() => handleSort("status")}
                  onMouseEnter={(e) => e.currentTarget.style.color = colors.text}
                  onMouseLeave={(e) => e.currentTarget.style.color = colors.textSecondary}
                >
                  <div className="flex items-center gap-2">
                    Status
                    {sortColumn === "status" &&
                      (sortDirection === "asc" ? (
                        <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                      ) : (
                        <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                      ))}
                  </div>
                </th>
                <th
                  className="text-left px-3 sm:px-6 py-3 sm:py-4 font-normal text-sm cursor-pointer transition-colors"
                  style={{ color: colors.textSecondary }}
                  onClick={() => handleSort("time")}
                  onMouseEnter={(e) => e.currentTarget.style.color = colors.text}
                  onMouseLeave={(e) => e.currentTarget.style.color = colors.textSecondary}
                >
                  <div className="flex items-center gap-2">
                    Date
                    {sortColumn === "time" &&
                      (sortDirection === "asc" ? (
                        <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                      ) : (
                        <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                      ))}
                  </div>
                </th>
                <th
                  className="text-left px-3 sm:px-6 py-3 sm:py-4 font-normal text-sm cursor-pointer transition-colors"
                  style={{ color: colors.textSecondary }}
                  onClick={() => handleSort("exchange")}
                  onMouseEnter={(e) => e.currentTarget.style.color = colors.text}
                  onMouseLeave={(e) => e.currentTarget.style.color = colors.textSecondary}
                >
                  <div className="flex items-center gap-2">
                    Exchange
                    {sortColumn === "exchange" &&
                      (sortDirection === "asc" ? (
                        <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                      ) : (
                        <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                      ))}
                  </div>
                </th>
                <th className="text-right px-3 sm:px-6 py-3 sm:py-4 font-normal text-sm" style={{ color: colors.textSecondary }}></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-12" style={{ color: colors.textSecondary }}>
                    Loading transactions...
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12" style={{ color: colors.textSecondary }}>
                    No transactions found
                  </td>
                </tr>
              ) : (
                sortedTransactions.map((transaction: any) => (
                  <tr
                    key={`${transaction.orderId}-${transaction.exchange}`}
                    className="transition-colors"
                    style={{ borderBottom: `1px solid ${colors.border}` }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td className="px-3 sm:px-6 py-3 sm:py-4">
                      <span
                        className="font-normal"
                        style={{
                          color: transaction.side === "BUY" ? colors.success : colors.error
                        }}
                      >
                        {transaction.side === "BUY" ? "Buy" : "Sell"}
                      </span>
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 font-normal" style={{ color: colors.text }}>
                      {getAssetFromSymbol(transaction.symbol)}
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4" style={{ color: colors.text }}>
                      $
                      {transaction.price === "0.00000000" ||
                      parseFloat(transaction.price) === 0
                        ? (
                            parseFloat(transaction.cummulativeQuoteQty) /
                            parseFloat(transaction.executedQty)
                          ).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })
                        : parseFloat(transaction.price).toLocaleString()}
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4" style={{ color: colors.text }}>
                      {parseFloat(transaction.executedQty).toFixed(4)}
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4">
                      <span
                        className="px-3 py-1 rounded-full text-xs"
                        style={{
                          backgroundColor: transaction.status === "FILLED"
                            ? `${colors.success}20`
                            : transaction.status === "CANCELED"
                            ? `${colors.error}20`
                            : '#eab30820',
                          color: transaction.status === "FILLED"
                            ? colors.success
                            : transaction.status === "CANCELED"
                            ? colors.error
                            : '#eab308'
                        }}
                      >
                        {transaction.status}
                      </span>
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 text-sm" style={{ color: colors.textSecondary }}>
                      {formatDate(transaction.time)}
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 text-sm" style={{ color: colors.textSecondary }}>
                      {transaction.exchange}
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 text-right">
                      <button
                        key={`btn-${transaction.orderId}-${transaction.exchange}-${darkMode}`}
                        onClick={() => handleViewDetails(transaction)}
                        className="transition-colors w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: colors.surface, color: colors.accent }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = colors.accent;
                          e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = colors.surface;
                          e.currentTarget.style.color = colors.accent;
                        }}
                      >
                        <OpenInNewIcon sx={{ fontSize: 20, color: 'inherit' }} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Transaction Details Modal */}
      {selectedTransaction && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedTransaction(null);
            }
          }}
        >
          <div
            className="rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            style={{ backgroundColor: colors.surface }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-light" style={{ color: colors.text }}>
                Transaction Details
              </h2>
              <button
                onClick={() => setSelectedTransaction(null)}
                className="transition-colors w-10 h-10 rounded-lg flex items-center justify-center"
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
                <CloseIcon sx={{ fontSize: 24, color: 'inherit' }} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg p-4" style={{ backgroundColor: colors.background }}>
                  <div className="text-sm mb-1" style={{ color: colors.textSecondary }}>Order ID</div>
                  <div className="font-normal" style={{ color: colors.text }}>
                    {selectedTransaction.orderId}
                  </div>
                </div>
                <div className="rounded-lg p-4" style={{ backgroundColor: colors.background }}>
                  <div className="text-sm mb-1" style={{ color: colors.textSecondary }}>Type</div>
                  <div
                    className="font-normal"
                    style={{
                      color: selectedTransaction.side === "BUY" ? colors.success : colors.error
                    }}
                  >
                    {selectedTransaction.side}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg p-4" style={{ backgroundColor: colors.background }}>
                  <div className="text-sm mb-1" style={{ color: colors.textSecondary }}>Symbol</div>
                  <div className="font-normal" style={{ color: colors.text }}>
                    {selectedTransaction.symbol}
                  </div>
                </div>
                <div className="rounded-lg p-4" style={{ backgroundColor: colors.background }}>
                  <div className="text-sm mb-1" style={{ color: colors.textSecondary }}>Order Type</div>
                  <div className="font-normal" style={{ color: colors.text }}>
                    {selectedTransaction.type}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg p-4" style={{ backgroundColor: colors.background }}>
                  <div className="text-sm mb-1" style={{ color: colors.textSecondary }}>Price</div>
                  <div className="font-normal" style={{ color: colors.text }}>
                    $
                    {selectedTransaction.price === "0.00000000" ||
                    parseFloat(selectedTransaction.price) === 0
                      ? (
                          parseFloat(selectedTransaction.cummulativeQuoteQty) /
                          parseFloat(selectedTransaction.executedQty)
                        ).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })
                      : parseFloat(selectedTransaction.price).toLocaleString()}
                  </div>
                </div>
                <div className="rounded-lg p-4" style={{ backgroundColor: colors.background }}>
                  <div className="text-sm mb-1" style={{ color: colors.textSecondary }}>Quantity</div>
                  <div className="font-normal" style={{ color: colors.text }}>
                    {parseFloat(selectedTransaction.origQty).toFixed(4)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg p-4" style={{ backgroundColor: colors.background }}>
                  <div className="text-sm mb-1" style={{ color: colors.textSecondary }}>
                    Executed Quantity
                  </div>
                  <div className="font-normal" style={{ color: colors.text }}>
                    {parseFloat(selectedTransaction.executedQty).toFixed(4)}
                  </div>
                </div>
                <div className="rounded-lg p-4" style={{ backgroundColor: colors.background }}>
                  <div className="text-sm mb-1" style={{ color: colors.textSecondary }}>Status</div>
                  <div>
                    <span
                      className="px-3 py-1 rounded-full text-xs"
                      style={{
                        backgroundColor: selectedTransaction.status === "FILLED"
                          ? `${colors.success}20`
                          : selectedTransaction.status === "CANCELED"
                          ? `${colors.error}20`
                          : '#eab30820',
                        color: selectedTransaction.status === "FILLED"
                          ? colors.success
                          : selectedTransaction.status === "CANCELED"
                          ? colors.error
                          : '#eab308'
                      }}
                    >
                      {selectedTransaction.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg p-4" style={{ backgroundColor: colors.background }}>
                <div className="text-sm mb-1" style={{ color: colors.textSecondary }}>Total Value</div>
                <div className="font-normal text-xl" style={{ color: colors.accent }}>
                  $
                  {parseFloat(
                    selectedTransaction.cummulativeQuoteQty
                  ).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg p-4" style={{ backgroundColor: colors.background }}>
                  <div className="text-sm mb-1" style={{ color: colors.textSecondary }}>Order Time</div>
                  <div className="text-sm" style={{ color: colors.text }}>
                    {formatDate(selectedTransaction.time)}
                  </div>
                </div>
                <div className="rounded-lg p-4" style={{ backgroundColor: colors.background }}>
                  <div className="text-sm mb-1" style={{ color: colors.textSecondary }}>Update Time</div>
                  <div className="text-sm" style={{ color: colors.text }}>
                    {formatDate(selectedTransaction.updateTime)}
                  </div>
                </div>
              </div>
            </div>

            <button
              key={`close-${darkMode}`}
              onClick={() => setSelectedTransaction(null)}
              className="w-full mt-6 py-3 rounded-lg transition-colors"
              style={{ 
                backgroundColor: colors.accent, 
                color: 'white' 
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.accentHover}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.accent}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
