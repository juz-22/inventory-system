import { FaArrowRight, FaCircleCheck, FaLightbulb, FaTriangleExclamation } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { useBusinessHealth } from "../../context/businessHealthContext";

const PRIORITY_STYLES = {
  high: {
    icon: FaTriangleExclamation,
    color: "text-rose-400",
    border: "border-rose-500/30",
  },
  medium: {
    icon: FaTriangleExclamation,
    color: "text-amber-400",
    border: "border-amber-500/30",
  },
  setup: {
    icon: FaLightbulb,
    color: "text-cyan-400",
    border: "border-cyan-500/30",
  },
  positive: {
    icon: FaCircleCheck,
    color: "text-emerald-400",
    border: "border-emerald-500/30",
  },
};

function BusinessCoach({ fallbackInsights = [] }) {
  const navigate = useNavigate();
  const { coachInsights } = useBusinessHealth();
  const insights = coachInsights?.length ? coachInsights : fallbackInsights;

  return (
    <section
      id="business-coach"
      aria-labelledby="business-coach-title"
      className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg"
    >
      <div className="mb-5">
        <h2 id="business-coach-title" className="text-2xl font-bold">
          Business Coach
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Practical guidance based on your inventory and recent sales.
        </p>
      </div>

      {insights.length > 0 ? (
        <ul className="space-y-3">
          {insights.map((insight) => {
            const style =
              PRIORITY_STYLES[insight.priority] || PRIORITY_STYLES.setup;
            const Icon = style.icon;

            return (
              <li
                key={insight.id}
                className={`rounded-xl border bg-slate-950/60 p-4 ${style.border}`}
              >
                <div className="flex items-start gap-3">
                  <Icon className={`mt-1 flex-shrink-0 ${style.color}`} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">{insight.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-400">
                      {insight.message}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(insight.path)}
                      className={`mt-3 inline-flex items-center gap-2 text-sm font-semibold ${style.color} hover:underline focus:outline-none focus:ring-2 focus:ring-cyan-400`}
                    >
                      {insight.actionLabel}
                      <FaArrowRight aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
          Personalized guidance will appear as your inventory and sales data
          become available.
        </p>
      )}

      <p className="mt-4 text-xs text-slate-500">
        Recommendations are generated from your account data in this app.
      </p>
    </section>
  );
}

export default BusinessCoach;
