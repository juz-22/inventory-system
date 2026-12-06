import { createContext, useContext } from "react";

export const BusinessHealthContext = createContext({
  score: null,
  level: "neutral",
});

export const useBusinessHealth = () => useContext(BusinessHealthContext);
