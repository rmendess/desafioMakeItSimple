import { useState } from 'react';
import AuthPage from './AuthPage.jsx';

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

  return (
    <main className="card">
      <h1>Você entrou</h1>
      <p>A tela do clima vem na próxima parte.</p>
      <button type="button" onClick={handleLogout}>
        Sair
      </button>
    </main>
  );
}
