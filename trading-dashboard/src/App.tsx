import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Market from "./pages/Market";
import Portfolio from "./pages/Portfolio";
import Transactions from "./pages/Transactions";
import Trading from "./pages/Trading";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import SearchOverlay from "./components/SearchOverlay";
import "./App.css";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user has a token
    const token = localStorage.getItem("authToken");
    setIsAuthenticated(!!token);

    // Listen for storage changes (when token is set/removed)
    const handleStorageChange = () => {
      const token = localStorage.getItem("authToken");
      setIsAuthenticated(!!token);
    };

    window.addEventListener("storage", handleStorageChange);

    // Also check periodically for same-tab changes
    const interval = setInterval(() => {
      const token = localStorage.getItem("authToken");
      setIsAuthenticated(!!token);
    }, 100);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    setIsAuthenticated(false);
  };

  // If not authenticated, show login page
  if (!isAuthenticated) {
    return (
      <ThemeProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <Router>
        <AppContent onLogout={handleLogout} />
      </Router>
    </ThemeProvider>
  );
}

function AppContent({ onLogout }: { onLogout: () => void }) {
  const { darkMode, colors } = useTheme();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsSearchOpen(true);
    const handleToggleSidebar = () => setIsSidebarOpen(prev => !prev);
    const handleShortcut = (e: KeyboardEvent) => {
      const isMac = /Mac|iPod|iPhone|iPad/.test(navigator.platform);
      if ((isMac ? e.metaKey : e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };

    window.addEventListener("global-search:open", handleOpen);
    window.addEventListener("toggle-sidebar", handleToggleSidebar);
    window.addEventListener("keydown", handleShortcut);
    return () => {
      window.removeEventListener("global-search:open", handleOpen);
      window.removeEventListener("toggle-sidebar", handleToggleSidebar);
      window.removeEventListener("keydown", handleShortcut);
    };
  }, []);

  return (
    <div
      className={`min-h-screen w-full font-roboto ${darkMode ? "dark" : "light"}`}
      style={{ backgroundColor: colors.background }}
    >
      <div className="flex w-full min-h-screen">
        <Sidebar onLogout={onLogout} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        <main
          className="w-full lg:w-[80vw] lg:ml-[20vw] p-4 md:p-8 min-h-screen"
          style={{ backgroundColor: colors.background }}
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/market" element={<Market />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/trading" element={<Trading />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/login" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      <SearchOverlay open={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </div>
  );
}

export default App;
