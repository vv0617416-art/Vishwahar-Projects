import { useState, useEffect } from "react";
import { AuthContext } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem("token");
    const u = localStorage.getItem("user");
    if (t && u) {
      setToken(t);
      setUser(JSON.parse(u));
    }
    setReady(true);
  }, []);

  const login = (tok, userData) => {
    setToken(tok);
    setUser(userData);
    localStorage.setItem("token", tok);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  if (!ready) return <p style={{ padding: 20 }}>Loading...</p>;

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {token ? <Dashboard /> : <AuthPage />}
    </AuthContext.Provider>
  );
}
