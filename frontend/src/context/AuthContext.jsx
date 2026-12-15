import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../api/client";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("polyglot_user") || "null"); }
    catch { return null; }
  });
  const [checking, setChecking] = useState(Boolean(localStorage.getItem("polyglot_token") || sessionStorage.getItem("polyglot_token")));

  useEffect(() => {
    if (!(localStorage.getItem("polyglot_token") || sessionStorage.getItem("polyglot_token"))) { setChecking(false); return; }
    authApi.me().then(({ data }) => {
      setUser(data); localStorage.setItem("polyglot_user", JSON.stringify(data));
    }).catch(() => {
      localStorage.removeItem("polyglot_token"); sessionStorage.removeItem("polyglot_token"); localStorage.removeItem("polyglot_user"); setUser(null);
    }).finally(() => setChecking(false));
  }, []);

  const acceptSession = (data, remember = true) => {
    if (remember) {
      localStorage.setItem("polyglot_token", data.access_token);
      localStorage.setItem("polyglot_user", JSON.stringify(data.user));
    } else {
      sessionStorage.setItem("polyglot_token", data.access_token);
      localStorage.setItem("polyglot_user", JSON.stringify(data.user));
    }
    setUser(data.user);
  };
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("polyglot_user", JSON.stringify(updatedUser));
  };
  const logout = () => {
    localStorage.removeItem("polyglot_token");
    localStorage.removeItem("polyglot_user");
    sessionStorage.removeItem("polyglot_token");
    setUser(null);
  };
  return <AuthContext.Provider value={{ user, checking, acceptSession, updateUser, logout }}>
    {children}
  </AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
