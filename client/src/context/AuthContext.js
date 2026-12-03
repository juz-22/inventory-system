import { createContext, useContext } from "react";

export const AuthContext = createContext({
  user: null,
  signOut: () => {},
  online: true,
});

export const useAuth = () => useContext(AuthContext);
