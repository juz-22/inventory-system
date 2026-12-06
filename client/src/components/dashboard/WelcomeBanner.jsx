import { FaHeartPulse } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCurrency } from "../../context/CurrencyContext";
import { useBusinessHealth } from "../../context/businessHealthContext";
import {
  BUSINESS_HEALTH_THEMES,
  getBusinessHealthLevel,
} from "../../utils/businessHealthTheme";

function WelcomeBanner({
  dashboardData,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { formatCurrency } = useCurrency();
  const { summary } = useBusinessHealth();
  const displayName = user?.name?.trim() || user?.email || "there";
  const healthLevel = getBusinessHealthLevel(
    dashboardData?.businessHealth ?? null
  );
  const healthTheme = BUSINESS_HEALTH_THEMES[healthLevel];
  const hour = new Date().getHours();

  let greeting = "Good Evening";

  if (hour < 12) {
    greeting = "Good Morning";
  } else if (hour < 18) {
    greeting = "Good Afternoon";
  }

  return (
    <div className="bg-gradient-to-r from-cyan-600 to-blue-700 rounded-2xl p-8 text-white shadow-xl mb-8">

      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6">

        <div>

          <h2 className="text-3xl font-bold">
            {greeting}, {displayName}!
          </h2>

          <p className="mt-3 text-cyan-100 text-lg">
            Welcome back to InventorySys.
            Let's grow your business today.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">

            <button
              type="button"
              onClick={() => navigate("/products")}
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl transition focus:outline-none focus:ring-2 focus:ring-white/70"
            >
              📦 Products: {dashboardData?.totalProducts ?? 0}
            </button>

            <button
              type="button"
              onClick={() => navigate("/sales-history")}
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl transition focus:outline-none focus:ring-2 focus:ring-white/70"
            >
              💰 Today's Revenue:{" "}
              {formatCurrency(dashboardData?.todayRevenue ?? 0)}
            </button>

            <button
              type="button"
              onClick={() => navigate("/products?filter=low-stock")}
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl transition focus:outline-none focus:ring-2 focus:ring-white/70"
            >
              ⚠ Low Stock: {dashboardData?.lowStock ?? 0}
            </button>

            <button
              type="button"
              onClick={() => navigate("/products?filter=out-of-stock")}
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl transition focus:outline-none focus:ring-2 focus:ring-white/70"
            >
              Out of Stock: {dashboardData?.outOfStock ?? 0}
            </button>

          </div>

          <button
            type="button"
            onClick={() =>
              document
                .querySelector("#business-copilot")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="mt-5 inline-flex items-center gap-2 bg-slate-950/40 hover:bg-slate-950/60 px-4 py-2 rounded-xl font-semibold transition focus:outline-none focus:ring-2 focus:ring-white/70"
          >
            Open Business Copilot
          </button>

        </div>

        <div className="bg-white/10 rounded-2xl p-6 min-w-[280px]">

          <div className="flex items-center gap-3 mb-3">

            <FaHeartPulse className={healthTheme.text} size={22} />

            <h3 className="font-bold text-xl">
              Business Snapshot
            </h3>

          </div>

          <p className="text-cyan-100 leading-7">

            {summary ||
              dashboardData?.businessHealthSummary ||
              "Add products and record sales to get personalized business insights."}

          </p>

        </div>

      </div>

    </div>
  );
}

export default WelcomeBanner;