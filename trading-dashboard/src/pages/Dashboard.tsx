import { useState } from "react";
import { useNavigate } from "react-router-dom";
import HomeIcon from "@mui/icons-material/Home";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";

const Dashboard = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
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

  return (
    <div className="px-8">
      {/* Header with search and profile */}
      <div className="flex items-center justify-between mb-8 px-8">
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
                <div className="absolute right-0 top-full w-56 z-50">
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
      <div className="grid grid-cols-2 gap-6 auto-rows-fr">
        {/* Overview Panel */}
        <div className="bg-[#1E293B] rounded-2xl p-6 flex flex-col">
          <h2 className="text-2xl font-normal text-[#F1F5F9] mb-6">Overview</h2>
          {/* Content will be added later with API */}
          <div className="space-y-4 flex-1 flex flex-col justify-center">
            <div className="flex justify-between items-center py-3 border-b border-[#0F172A]">
              <span className="text-[#F1F5F9] font-light">Binance</span>
              <span className="text-[#F1F5F9] font-light">$0.00</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-[#0F172A]">
              <span className="text-[#F1F5F9] font-light">Other #1</span>
              <span className="text-[#F1F5F9] font-light">$0.00</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-[#0F172A]">
              <span className="text-[#F1F5F9] font-light">Other #2</span>
              <span className="text-[#F1F5F9] font-light">$0.00</span>
            </div>
            <div className="flex justify-between items-center py-3 pt-6">
              <span className="text-[#F1F5F9] font-normal text-lg">Total:</span>
              <span className="text-[#F1F5F9] font-normal text-lg">$0.00</span>
            </div>
          </div>
        </div>

        {/* Wallet's Value Panel */}
        <div className="bg-[#1E293B] rounded-2xl p-6 flex flex-col">
          <h2 className="text-2xl font-normal text-[#F1F5F9] mb-6">
            Wallet's value
          </h2>
          {/* Chart will be added later with API */}
          <div className="flex-1 flex items-center justify-center">
            <p className="text-[#94A3B8] font-light">Chart placeholder</p>
          </div>
        </div>

        {/* Quick Summary Panel */}
        <div className="bg-[#1E293B] rounded-2xl p-6 flex flex-col">
          <h2 className="text-2xl font-normal text-[#F1F5F9] mb-6">
            Quick Summary
          </h2>
          {/* Summary data will be added later with API */}
          <div className="grid grid-cols-2 gap-8 flex-1 items-center">
            <div className="text-center">
              <p className="text-[#94A3B8] font-light mb-2">Last 7 days</p>
              <p className="text-3xl font-light text-[#EF4444] mb-1">-0.00%</p>
              <p className="text-[#94A3B8] text-sm">LOSS</p>
            </div>
            <div className="text-center">
              <p className="text-[#94A3B8] font-light mb-2">Last 30 days</p>
              <p className="text-3xl font-light text-[#22C55E] mb-1">+0.00%</p>
              <p className="text-[#94A3B8] text-sm">GAIN</p>
            </div>
          </div>
        </div>

        {/* Latest Transactions Panel */}
        <div className="bg-[#1E293B] rounded-2xl p-6 flex flex-col">
          <h2 className="text-2xl font-normal text-[#F1F5F9] mb-6">
            Latest Transactions
          </h2>
          {/* Transactions will be added later with API */}
          <div className="space-y-4 flex-1 flex flex-col justify-center">
            <div className="flex items-center justify-between py-3 border-b border-[#0F172A]">
              <span className="text-[#22C55E] font-normal w-16">BUY</span>
              <span className="text-[#F1F5F9] font-light flex-1">0.00 BTC</span>
              <span className="text-[#F1F5F9] font-light">$0.00</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-[#0F172A]">
              <span className="text-[#EF4444] font-normal w-16">SELL</span>
              <span className="text-[#F1F5F9] font-light flex-1">0.00 ETH</span>
              <span className="text-[#F1F5F9] font-light">$0.00</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[#22C55E] font-normal w-16">BUY</span>
              <span className="text-[#F1F5F9] font-light flex-1">0.00 SOL</span>
              <span className="text-[#F1F5F9] font-light">$0.00</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
