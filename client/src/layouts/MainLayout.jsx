import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { CurrencyProvider } from "../context/CurrencyContext";
import { useAuth } from "../context/AuthContext";

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, signOut, online } = useAuth();

  return (
    <CurrencyProvider>
      <div className="h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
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

            <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </CurrencyProvider>
  );
}

export default MainLayout;