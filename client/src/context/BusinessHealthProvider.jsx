import { useEffect, useState } from "react";
import { apiRequest } from "../services/api/apiClient";
import { getBusinessHealthLevel } from "../utils/businessHealthTheme";
import { BusinessHealthContext } from "./businessHealthContext";

export default function BusinessHealthProvider({ children }) {
  const [healthData, setHealthData] = useState({
    score: null,
    isLoaded: false,
    summary: "",
    coachInsights: [],
  });
  const { score, summary, coachInsights } = healthData;
  const level = getBusinessHealthLevel(score);

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      try {
        const analytics = await apiRequest("/analytics");
        const rawScore = analytics?.businessHealth;
        const nextScore = rawScore == null ? null : Number(rawScore);
        if (active && (rawScore == null || Number.isFinite(nextScore))) {
          setHealthData({
            score:
              nextScore === null
                ? null
                : Math.max(0, Math.min(100, nextScore)),
            isLoaded: true,
            summary: analytics.summary || "",
            coachInsights: Array.isArray(analytics.coachInsights)
              ? analytics.coachInsights
              : [],
          });
        }
      } catch (error) {
        console.error("Unable to update the business health theme.", error);
      }
    };

    const onDataChanged = () => {
      void refresh();
    };

    void Promise.resolve().then(refresh);
    window.addEventListener("inventory:data-changed", onDataChanged);

    return () => {
      active = false;
      window.removeEventListener("inventory:data-changed", onDataChanged);
    };
  }, []);

  return (
    <BusinessHealthContext.Provider
      value={{ score, level, isLoaded: healthData.isLoaded, summary, coachInsights }}
    >
      {children}
    </BusinessHealthContext.Provider>
  );
}
