import { createContext, useContext } from "react";

export const BusinessHealthContext = createContext({
  score: null,
  level: "neutral",
  isLoaded: false,
  summary: "",
  coachInsights: [],
});

export const useBusinessHealth = () => useContext(BusinessHealthContext);
