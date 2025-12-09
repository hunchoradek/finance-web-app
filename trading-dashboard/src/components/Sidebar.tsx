import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Switch } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CandlestickChartIcon from "@mui/icons-material/CandlestickChart";
import SettingsIcon from "@mui/icons-material/Settings";
import { useTheme } from "../contexts/ThemeContext";

interface SidebarProps {
  onLogout?: () => void;
}

const Sidebar: React.FC<SidebarProps> = () => {
  const location = useLocation();
  const { darkMode, toggleDarkMode, colors } = useTheme();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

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
      className="fixed top-0 left-0 w-[20vw] h-screen transition-colors"
      style={{ backgroundColor: colors.surface }}
    >
      {/* Logo space */}
      <div className="h-32"></div>

      <nav className="flex flex-col gap-6 px-6">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          const isHovered = hoveredItem === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className="flex items-center gap-10 py-0 px-8 rounded-3xl text-[25px] font-light w-full border-2 leading-none h-17 transition-all"
              onMouseEnter={() => setHoveredItem(item.path)}
              onMouseLeave={() => setHoveredItem(null)}
              style={{
                color: isActive ? colors.text : (isHovered ? colors.text : colors.textSecondary),
                backgroundColor: isActive || isHovered ? colors.surfaceLight : 'transparent',
                borderColor: isHovered ? colors.accent : 'transparent',
                fontWeight: isActive || isHovered ? 'normal' : 'light',
              }}
            >
              <span className="flex items-center justify-center w-10 h-10 min-w-[2.5rem] text-2xl">
                {item.icon}
              </span>
              <span>{item.text}</span>
            </Link>
          );
        })}
        <div 
          className="flex items-center gap-10 py-0 px-8 rounded-3xl text-[25px] font-light w-full border-2 border-transparent leading-none h-17 mt-8"
          style={{ color: colors.text }}
        >
          <span className="flex items-center justify-center w-10 h-10 min-w-[2.5rem] text-2xl">
            {darkMode ? "🌙" : "☀️"}
          </span>
          <span>Dark Mode</span>
          <Switch
            checked={darkMode}
            onChange={toggleDarkMode}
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
