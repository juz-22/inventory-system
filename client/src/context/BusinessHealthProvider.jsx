import { useEffect, useState } from "react";
import { apiRequest } from "../services/api/apiClient";
import { getBusinessHealthLevel } from "../utils/businessHealthTheme";
import { BusinessHealthContext } from "./businessHealthContext";

export default function BusinessHealthProvider({ children }) {
  const [score, setScore] = useState(null);
  const level = getBusinessHealthLevel(score);

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      try {
        const analytics = await apiRequest("/analytics");
        const nextScore = Number(analytics?.businessHealth);
        if (active && Number.isFinite(nextScore)) {
          setScore(Math.max(0, Math.min(100, nextScore)));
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
    <BusinessHealthContext.Provider value={{ score, level }}>
      {children}
    </BusinessHealthContext.Provider>
  );
}
