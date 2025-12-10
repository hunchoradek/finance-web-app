import { useEffect, useMemo, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import { useNavigate } from "react-router-dom";
import { useThemedStyles } from "../hooks/useThemedStyles";

interface SearchItem {
  label: string;
  description: string;
  path: string;
  tags?: string[];
}

interface Props {
  open: boolean;
  onClose: () => void;
}

const SearchOverlay = ({ open, onClose }: Props) => {
  const { colors } = useThemedStyles();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);

  // Build base items and merge dynamic pairs
  const baseItems = useMemo<SearchItem[]>(() => {
    const pages: SearchItem[] = [
      {
        label: "Dashboard",
        description: "Portfolio overview",
        path: "/",
        tags: ["home", "overview", "metrics"],
      },
      {
        label: "Market",
        description: "Prices and charts",
        path: "/market",
        tags: ["chart", "candles", "quotes", "klines", "pairs"],
      },
      {
        label: "Trading",
        description: "Place orders",
        path: "/trading",
        tags: ["buy", "sell", "orders", "limit", "market"],
      },
      {
        label: "Portfolio",
        description: "Holdings breakdown",
        path: "/portfolio",
        tags: ["assets", "wallet", "positions"],
      },
      {
        label: "Transactions",
        description: "Order history",
        path: "/transactions",
        tags: ["history", "fills", "orders", "executions"],
      },
      {
        label: "Settings",
        description: "Account and preferences",
        path: "/settings",
        tags: ["preferences", "profile", "account"],
      },
      {
        label: "API Keys",
        description: "Manage API keys (Settings)",
        path: "/settings",
        tags: ["api", "keys", "credentials", "binance", "testnet"],
      },
      {
        label: "Theme & Appearance",
        description: "Dark/light mode and colors (Settings)",
        path: "/settings",
        tags: ["theme", "dark", "light", "appearance"],
      },
      {
        label: "Notifications",
        description: "Alerts & preferences (Settings)",
        path: "/settings",
        tags: ["alerts", "emails", "preferences"],
      },
      {
        label: "Exchange Selection",
        description: "Switch Binance / Testnet (Market)",
        path: "/market",
        tags: ["api", "exchange", "binance", "testnet"],
      },
      {
        label: "Pinned Pairs",
        description: "Customize quick pairs (Market)",
        path: "/market",
        tags: ["pairs", "favorites", "shortcuts", "customize"],
      },
      {
        label: "Portfolio Performance",
        description: "Value and change (Dashboard)",
        path: "/",
        tags: ["performance", "gain", "loss", "overview"],
      },
      {
        label: "Recent Orders",
        description: "Latest transactions list",
        path: "/transactions",
        tags: ["orders", "recent", "history", "fills"],
      },
    ];

    // Pull pinned pairs for quick jump to Market
    try {
      const saved = localStorage.getItem("selectedPairs");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          parsed.slice(0, 10).forEach((symbol: string) => {
            pages.push({
              label: symbol,
              description: "Market pair",
              path: "/market",
              tags: ["pair", symbol],
            });
          });
        }
      }
    } catch (err) {
      console.error("Failed to read saved pairs", err);
    }

    return pages;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return baseItems;
    return baseItems.filter((item) => {
      const haystack = `${item.label} ${item.description} ${(item.tags || []).join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [query, baseItems]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setHighlighted(0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlighted((prev) => Math.min(prev + 1, Math.max(filtered.length - 1, 0)));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlighted((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = filtered[highlighted];
        if (item) handleSelect(item);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, filtered, highlighted]);

  const handleSelect = (item: SearchItem) => {
    navigate(item.path);
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 md:p-10"
      style={{ backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl shadow-2xl"
        style={{ backgroundColor: colors.surface, border: `1px solid ${colors.background}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: colors.background }}>
          <SearchIcon sx={{ fontSize: 22, color: colors.textSecondary }} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages or pairs"
            className="flex-1 bg-transparent text-base focus:outline-none"
            style={{ color: colors.text }}
          />
          <div className="flex items-center gap-1 text-xs font-light" style={{ color: colors.textSecondary }}>
            <ArrowUpwardIcon sx={{ fontSize: 14 }} />
            <ArrowDownwardIcon sx={{ fontSize: 14 }} />
            <span>Navigate</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ backgroundColor: colors.background, color: colors.textSecondary }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.hover)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = colors.background)}
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </button>
        </div>

        <div className="max-h-80 overflow-auto">
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-sm font-light" style={{ color: colors.textSecondary }}>
              No results found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === highlighted;
              return (
                <button
                  key={`${item.label}-${idx}`}
                  onClick={() => handleSelect(item)}
                  className="w-full text-left px-4 py-3 transition-colors"
                  style={{
                    backgroundColor: active ? colors.background : "transparent",
                    color: colors.text,
                  }}
                  onMouseEnter={() => setHighlighted(idx)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-normal text-sm" style={{ color: colors.text }}>
                        {item.label}
                      </p>
                      <p className="text-xs font-light" style={{ color: colors.textSecondary }}>
                        {item.description}
                      </p>
                    </div>
                    <span className="text-xs font-light" style={{ color: colors.textSecondary }}>
                      {item.path}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchOverlay;
