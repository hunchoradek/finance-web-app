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
    <div className="px-8 max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-8 pt-8">
        <h1 className="text-3xl font-light text-[#F1F5F9] flex items-center gap-3">
          <ReceiptLongIcon sx={{ fontSize: 32 }} />
          Transactions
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

      <div>
        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          {/* Exchange Filter */}
          <div className="flex items-center gap-2 bg-[#1E293B] rounded-xl px-4 py-2">
            <span className="text-[#94A3B8] text-sm">Exchange</span>
            <select
              value={selectedExchange}
              onChange={(e) => setSelectedExchange(e.target.value)}
              className="bg-transparent text-[#F1F5F9] outline-none cursor-pointer"
            >
              {exchanges.map((exchange) => (
                <option
                  key={exchange}
                  value={exchange}
                  className="bg-[#1E293B]"
                >
                  {exchange === "all" ? "All Exchanges" : exchange}
                </option>
              ))}
            </select>
            <ArrowDropDownIcon
              sx={{ fontSize: 20 }}
              className="text-[#94A3B8]"
            />
          </div>

          {/* Date Filter */}
          <div className="flex items-center gap-2 bg-[#1E293B] rounded-xl px-4 py-2">
            <span className="text-[#94A3B8] text-sm">Date</span>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent text-[#F1F5F9] outline-none cursor-pointer"
            >
              <option value="all" className="bg-[#1E293B]">
                All Time
              </option>
              <option value="today" className="bg-[#1E293B]">
                Today
              </option>
              <option value="week" className="bg-[#1E293B]">
                Last 7 Days
              </option>
              <option value="month" className="bg-[#1E293B]">
                Last 30 Days
              </option>
            </select>
            <ArrowDropDownIcon
              sx={{ fontSize: 20 }}
              className="text-[#94A3B8]"
            />
          </div>

          {/* Asset Filter */}
          <div className="flex items-center gap-2 bg-[#1E293B] rounded-xl px-4 py-2">
            <span className="text-[#94A3B8] text-sm">Asset</span>
            <select
              value={selectedAsset}
              onChange={(e) => setSelectedAsset(e.target.value)}
              className="bg-transparent text-[#F1F5F9] outline-none cursor-pointer"
            >
              {assets.map((asset) => (
                <option key={asset} value={asset} className="bg-[#1E293B]">
                  {asset === "all" ? "All Assets" : asset}
                </option>
              ))}
            </select>
            <ArrowDropDownIcon
              sx={{ fontSize: 20 }}
              className="text-[#94A3B8]"
            />
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-[#1E293B] rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#334155]">
                <th
                  className="text-left px-6 py-4 text-[#94A3B8] font-normal text-sm cursor-pointer hover:text-[#F1F5F9] transition-colors"
                  onClick={() => handleSort("type")}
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
                  className="text-left px-6 py-4 text-[#94A3B8] font-normal text-sm cursor-pointer hover:text-[#F1F5F9] transition-colors"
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
                  className="text-left px-6 py-4 text-[#94A3B8] font-normal text-sm cursor-pointer hover:text-[#F1F5F9] transition-colors"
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
                  className="text-left px-6 py-4 text-[#94A3B8] font-normal text-sm cursor-pointer hover:text-[#F1F5F9] transition-colors"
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
                  className="text-left px-6 py-4 text-[#94A3B8] font-normal text-sm cursor-pointer hover:text-[#F1F5F9] transition-colors"
                  onClick={() => handleSort("status")}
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
                  className="text-left px-6 py-4 text-[#94A3B8] font-normal text-sm cursor-pointer hover:text-[#F1F5F9] transition-colors"
                  onClick={() => handleSort("time")}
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
                  className="text-left px-6 py-4 text-[#94A3B8] font-normal text-sm cursor-pointer hover:text-[#F1F5F9] transition-colors"
                  onClick={() => handleSort("exchange")}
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
                <th className="text-right px-6 py-4 text-[#94A3B8] font-normal text-sm"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-[#94A3B8]">
                    Loading transactions...
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-[#94A3B8]">
                    No transactions found
                  </td>
                </tr>
              ) : (
                sortedTransactions.map((transaction: any) => (
                  <tr
                    key={`${transaction.orderId}-${transaction.exchange}`}
                    className="border-b border-[#334155] hover:bg-[#0F172A] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <span
                        className={`font-normal ${
                          transaction.side === "BUY"
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {transaction.side === "BUY" ? "Buy" : "Sell"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#F1F5F9] font-normal">
                      {getAssetFromSymbol(transaction.symbol)}
                    </td>
                    <td className="px-6 py-4 text-[#F1F5F9]">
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
                    <td className="px-6 py-4 text-[#F1F5F9]">
                      {parseFloat(transaction.executedQty).toFixed(4)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          transaction.status === "FILLED"
                            ? "bg-green-500/20 text-green-400"
                            : transaction.status === "CANCELED"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#94A3B8] text-sm">
                      {formatDate(transaction.time)}
                    </td>
                    <td className="px-6 py-4 text-[#94A3B8] text-sm">
                      {transaction.exchange}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleViewDetails(transaction)}
                        className="text-[#22C55E] hover:text-[#16A34A] transition-colors"
                      >
                        <OpenInNewIcon sx={{ fontSize: 20 }} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Details Modal */}
      {selectedTransaction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1E293B] rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-light text-[#F1F5F9]">
                Transaction Details
              </h2>
              <button
                onClick={() => setSelectedTransaction(null)}
                className="text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
              >
                <CloseIcon sx={{ fontSize: 24 }} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#0F172A] rounded-lg p-4">
                  <div className="text-[#94A3B8] text-sm mb-1">Order ID</div>
                  <div className="text-[#F1F5F9] font-normal">
                    {selectedTransaction.orderId}
                  </div>
                </div>
                <div className="bg-[#0F172A] rounded-lg p-4">
                  <div className="text-[#94A3B8] text-sm mb-1">Type</div>
                  <div
                    className={`font-normal ${
                      selectedTransaction.side === "BUY"
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {selectedTransaction.side}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#0F172A] rounded-lg p-4">
                  <div className="text-[#94A3B8] text-sm mb-1">Symbol</div>
                  <div className="text-[#F1F5F9] font-normal">
                    {selectedTransaction.symbol}
                  </div>
                </div>
                <div className="bg-[#0F172A] rounded-lg p-4">
                  <div className="text-[#94A3B8] text-sm mb-1">Order Type</div>
                  <div className="text-[#F1F5F9] font-normal">
                    {selectedTransaction.type}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#0F172A] rounded-lg p-4">
                  <div className="text-[#94A3B8] text-sm mb-1">Price</div>
                  <div className="text-[#F1F5F9] font-normal">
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
                <div className="bg-[#0F172A] rounded-lg p-4">
                  <div className="text-[#94A3B8] text-sm mb-1">Quantity</div>
                  <div className="text-[#F1F5F9] font-normal">
                    {parseFloat(selectedTransaction.origQty).toFixed(4)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#0F172A] rounded-lg p-4">
                  <div className="text-[#94A3B8] text-sm mb-1">
                    Executed Quantity
                  </div>
                  <div className="text-[#F1F5F9] font-normal">
                    {parseFloat(selectedTransaction.executedQty).toFixed(4)}
                  </div>
                </div>
                <div className="bg-[#0F172A] rounded-lg p-4">
                  <div className="text-[#94A3B8] text-sm mb-1">Status</div>
                  <div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs ${
                        selectedTransaction.status === "FILLED"
                          ? "bg-green-500/20 text-green-400"
                          : selectedTransaction.status === "CANCELED"
                          ? "bg-red-500/20 text-red-400"
                          : "bg-yellow-500/20 text-yellow-400"
                      }`}
                    >
                      {selectedTransaction.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#0F172A] rounded-lg p-4">
                <div className="text-[#94A3B8] text-sm mb-1">Total Value</div>
                <div className="text-[#22C55E] font-normal text-xl">
                  $
                  {parseFloat(
                    selectedTransaction.cummulativeQuoteQty
                  ).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#0F172A] rounded-lg p-4">
                  <div className="text-[#94A3B8] text-sm mb-1">Order Time</div>
                  <div className="text-[#F1F5F9] text-sm">
                    {formatDate(selectedTransaction.time)}
                  </div>
                </div>
                <div className="bg-[#0F172A] rounded-lg p-4">
                  <div className="text-[#94A3B8] text-sm mb-1">Update Time</div>
                  <div className="text-[#F1F5F9] text-sm">
                    {formatDate(selectedTransaction.updateTime)}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedTransaction(null)}
              className="w-full mt-6 py-3 bg-[#22C55E] hover:bg-[#16A34A] text-white rounded-lg transition-colors"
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
