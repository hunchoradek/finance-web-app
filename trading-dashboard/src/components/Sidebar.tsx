import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Switch } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CandlestickChartIcon from "@mui/icons-material/CandlestickChart";
import SettingsIcon from "@mui/icons-material/Settings";
import CloseIcon from "@mui/icons-material/Close";
import { useTheme } from "../contexts/ThemeContext";

interface SidebarProps {
  onLogout?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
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

  const sidebarContent = (
    <>
      {/* Logo space */}
      <div className="h-20 lg:h-32"></div>

      <nav className="flex flex-col gap-4 lg:gap-6 px-4 lg:px-6">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          const isHovered = hoveredItem === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className="flex items-center justify-center lg:justify-start gap-2 lg:gap-6 py-3 px-3 lg:px-6 rounded-2xl lg:rounded-3xl text-xs md:text-sm lg:text-[25px] font-light w-full border-2 transition-all"
              onMouseEnter={() => setHoveredItem(item.path)}
              onMouseLeave={() => setHoveredItem(null)}
              onClick={() => onClose?.()}
              style={{
                color: isActive ? colors.text : (isHovered ? colors.text : colors.textSecondary),
                backgroundColor: isActive || isHovered ? colors.surfaceLight : 'transparent',
                borderColor: isHovered ? colors.accent : 'transparent',
                fontWeight: isActive || isHovered ? 'normal' : 'light',
              }}
            >
              <span className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 min-w-[2rem] lg:min-w-[2.5rem] text-xl lg:text-2xl flex-shrink-0">
                {item.icon}
              </span>
              <span className="text-center line-clamp-2">{item.text}</span>
            </Link>
          );
        })}
        <div 
          className="flex items-center justify-center lg:justify-start gap-2 lg:gap-6 py-3 px-3 lg:px-6 rounded-2xl lg:rounded-3xl text-xs md:text-sm lg:text-[25px] font-light w-full border-2 border-transparent mt-6 lg:mt-8"
          style={{ color: colors.text }}
        >
          <span className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 min-w-[2rem] lg:min-w-[2.5rem] text-xl lg:text-2xl flex-shrink-0">
            {darkMode ? "🌙" : "☀️"}
          </span>
          <span className="text-center">Dark Mode</span>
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
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:fixed lg:block top-0 left-0 w-[20vw] h-screen transition-colors"
        style={{ backgroundColor: colors.surface }}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Mobile Sidebar Panel */}
      <aside
        className={`fixed top-0 left-0 h-screen w-80 transition-transform duration-300 z-50 lg:hidden overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ backgroundColor: colors.surface }}
      >
        <div className="flex items-center justify-between p-4 border-b sticky top-0 z-10" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
          <h1 className="text-xl font-light" style={{ color: colors.text }}>Menu</h1>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors flex-shrink-0"
            style={{ backgroundColor: colors.hover, color: colors.text }}
          >
            <CloseIcon />
          </button>
        </div>
        {sidebarContent}
      </aside>
    </>
  );
};

export default Sidebar;
