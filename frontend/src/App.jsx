import { useState, useEffect } from "react";
import AuthView from "./components/AuthView";
import DashboardView from "./components/DashboardView";
import "./App.css";

// API Base URL - matches backend configuration
const API_BASE = "http://localhost:5001";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  

  const handleLoginSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setToken("");
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-zinc-950 via-purple-950/20 to-black p-6 relative overflow-hidden font-sans text-zinc-100">
      
      {/* Background glowing gradients */}
      <div className="absolute top-1/4 left-1/4 w-[450px] h-[450px] rounded-full bg-purple-600/10 blur-[120px] pointer-events-none animate-pulse duration-10000 z-0"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] rounded-full bg-rose-600/10 blur-[120px] pointer-events-none animate-pulse duration-15000 z-0"></div>

      {token ? (
        <main className="relative z-10 w-full animate-fade-in">
          <DashboardView
            token={token}
            user={user}
            onLogout={handleLogout}
            apiBase={API_BASE}
          />
        </main>
      ) : (
        <main className="relative z-10 w-full flex flex-col items-center justify-center min-h-[80vh] animate-fade-in">
          <header className="text-center mb-8">
            <h1 className="text-5xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent">
              StudentFlow
            </h1>
            <p className="text-zinc-400 text-sm tracking-wide">
              Manage student enrollment, analytics, and records seamlessly
            </p>
          </header>
          
          <AuthView onLoginSuccess={handleLoginSuccess} apiBase={API_BASE} />
        </main>
      )}

      {/* Decorative footer */}
      <footer className="relative z-10 mt-auto pt-8 text-center text-xs text-zinc-600">
        &copy; {new Date().getFullYear()} StudentFlow System. Powered by React & Express.
      </footer>
    </div>
  );
}

export default App;
