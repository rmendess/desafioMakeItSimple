import { useState } from 'react';
import AuthPage from './AuthPage.jsx';
import WeatherPage from './WeatherPage.jsx';

const TOKEN_KEY = 'token';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));

  function handleLogin(newToken) {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }

  if (!token) return <AuthPage onLogin={handleLogin} />;

  return <WeatherPage token={token} onLogout={handleLogout} />;
}
