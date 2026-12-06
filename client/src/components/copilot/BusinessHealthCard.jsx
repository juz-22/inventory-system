import {
  FaHeartPulse,
  FaArrowTrendUp,
  FaArrowTrendDown,
} from "react-icons/fa6";
import {
  BUSINESS_HEALTH_THEMES,
  getBusinessHealthLevel,
} from "../../utils/businessHealthTheme";

function BusinessHealthCard({ data }) {
  if (!data) return null;

  const score = data.score ?? null;
  const level = getBusinessHealthLevel(score);
  const theme = BUSINESS_HEALTH_THEMES[level];

  return (
    <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900 p-5">

      <div className="flex items-center gap-3 mb-6">

        <FaHeartPulse
          className={theme.text}
          size={24}
        />

        <h3 className="text-lg font-bold">
          Business Health
        </h3>

      </div>

      <div className="flex flex-col items-center">

        <div
          className={`w-36 h-36 rounded-full border-8 flex items-center justify-center ${theme.ring}`}
        >
          <div className="text-center">

            <h2
              className={`text-4xl font-bold ${theme.text}`}
            >
              {score === null ? "—" : `${score}%`}
            </h2>

            <p className="text-slate-400 mt-2">
              {theme.label}
            </p>

          </div>
        </div>

        <div
          className={`mt-6 flex items-center gap-2 ${theme.text}`}
        >
          {level === "healthy" ? (
            <FaArrowTrendUp />
          ) : level === "critical" ? (
            <FaArrowTrendDown />
          ) : (
            <FaHeartPulse />
          )}

          <span>
            {data.summary ?? "Review inventory and recent sales."}
          </span>

        </div>

        {data.message && data.message !== data.summary && (
          <div className="mt-6 w-full rounded-xl bg-slate-800 p-4">

            <p className="text-slate-300">
              {data.message}
            </p>

          </div>
        )}

        {data.coachInsights?.length > 0 && (
          <ul className="mt-4 space-y-2 text-sm text-slate-300">
            {data.coachInsights.slice(0, 2).map((insight) => (
              <li key={insight.id}>
                <span className="font-semibold">{insight.title}:</span>{" "}
                {insight.message}
              </li>
            ))}
          </ul>
        )}

      </div>

    </div>
  );
}

export default BusinessHealthCard;