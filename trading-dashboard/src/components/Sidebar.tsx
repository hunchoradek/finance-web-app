import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Switch } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CandlestickChartIcon from "@mui/icons-material/CandlestickChart";
import SettingsIcon from "@mui/icons-material/Settings";

interface SidebarProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onLogout?: () => void; // Make optional since it's not used
}

const Sidebar: React.FC<SidebarProps> = ({ darkMode, onToggleDarkMode }) => {
  const location = useLocation();

  const menuItems = [
    { path: "/", icon: <DashboardIcon />, text: "Dashboard" },
    { path: "/market", icon: <ShowChartIcon />, text: "Market Data" },
    { path: "/portfolio", icon: <AccountBalanceWalletIcon />, text: "Wallet" },
    { path: "/transactions", icon: <ReceiptLongIcon />, text: "Transactions" },
    { path: "/trading", icon: <CandlestickChartIcon />, text: "Trading" },
    { path: "/settings", icon: <SettingsIcon />, text: "Settings" },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 w-[20vw] h-screen ${
        darkMode ? "bg-[#1E293B]" : "bg-white"
      }`}
    >
      {/* Logo space */}
      <div className="h-32"></div>

      <nav className="flex flex-col gap-6 px-6">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${
              location.pathname === item.path ? "active" : ""
            }`}
          >
            <span className="nav-item-icon">{item.icon}</span>
            <span>{item.text}</span>
          </Link>
        ))}
        <div className="nav-item dark-mode items-center mt-8">
          <span className="nav-item-icon">{darkMode ? "🌙" : "☀️"}</span>
          <span>Dark Mode</span>
          <Switch
            checked={darkMode}
            onChange={onToggleDarkMode}
            className="ml-auto"
            sx={{
              "& .MuiSwitch-switchBase.Mui-checked": {
                color: "#22C55E",
              },
              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                backgroundColor: "#22C55E",
              },
              "& .MuiSwitch-track": {
                backgroundColor: "#94A3B8",
              },
            }}
          />
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;
