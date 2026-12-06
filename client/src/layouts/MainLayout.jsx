import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import NavigationTour from "../components/NavigationTour";
import { CurrencyProvider } from "../context/CurrencyContext";
import { useAuth } from "../context/AuthContext";
import BusinessHealthProvider from "../context/BusinessHealthProvider";
import { useBusinessHealth } from "../context/businessHealthContext";
import { BUSINESS_HEALTH_THEMES } from "../utils/businessHealthTheme";

function MainLayout() {
  return (
    <BusinessHealthProvider>
      <MainLayoutContent />
    </BusinessHealthProvider>
  );
}

function MainLayoutContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, signOut, online } = useAuth();
  const { level, score, isLoaded } = useBusinessHealth();
  const theme = BUSINESS_HEALTH_THEMES[level];

  return (
    <CurrencyProvider>
      <div
        data-health-level={level}
        className={`h-screen overflow-hidden bg-gradient-to-br ${theme.gradient} text-white transition-colors duration-700`}
      >
        {/* ====================================== */}
        {/* Layout */}
        {/* ====================================== */}

        <div className="flex h-full">
          {/* Sidebar */}

          <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

          {/* Main Area */}

          <div className="flex-1 min-w-0 flex flex-col">
            {/* Navbar */}

            <Navbar onMenuClick={() => setSidebarOpen(true)} />

            <div
              className={`h-1 flex-shrink-0 transition-colors duration-700 ${theme.accent}`}
              role="status"
              aria-label={
                score === null
                  ? isLoaded
                    ? "Business health is not scored yet"
                    : "Business health is loading"
                  : `Business health ${score} percent: ${theme.label}`
              }
            />

            {/* Offline notice */}

            {!online && (
              <div className="bg-slate-700 px-4 py-2 text-center text-sm sm:px-6 lg:px-8" role="status">
                You’re offline. Showing your last saved data; changes can’t be saved until you reconnect.
              </div>
            )}

            {/* Signed-in user + sign out */}

            <div className="flex items-center justify-end gap-3 border-b border-slate-800 px-4 py-2 text-sm sm:px-6 lg:px-8">
              <span className="truncate text-slate-300">{user?.name}</span>
              <button
                onClick={signOut}
                className="rounded-md bg-white px-3 py-1 font-bold text-slate-900 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                Sign out
              </button>
            </div>

            {/* Scrollable Content */}

            <main
              className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 transition-[background-image] duration-700"
              style={{
                backgroundImage: `radial-gradient(ellipse at 80% 0%, ${theme.glow}, transparent 58%)`,
              }}
            >
              <Outlet />
            </main>
          </div>
        </div>
        <NavigationTour />
      </div>
    </CurrencyProvider>
  );
}

export default MainLayout;