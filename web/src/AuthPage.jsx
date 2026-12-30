import { useState } from 'react';
import { login, register } from './api.js';

export default function AuthPage({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegistering) await register(email, password);
      onLogin(await login(email, password));
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  function switchMode() {
    setIsRegistering(!isRegistering);
    setError('');
  }

  const action = isRegistering ? 'Criar conta' : 'Entrar';

  return (
    <main className="card">
      <h1>Diário do Clima</h1>
      <p>Pesquise o clima de uma cidade e guarde o seu histórico.</p>

      <form onSubmit={handleSubmit}>
        <label>
          E-mail
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label>
          Senha
          <input
            type="password"
            autoComplete={isRegistering ? 'new-password' : 'current-password'}
            required
            minLength={isRegistering ? 8 : undefined}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {isRegistering && <small>Use pelo menos 8 caracteres.</small>}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={loading}>
          {loading ? 'Aguarde...' : action}
        </button>
      </form>

      <button type="button" className="link" onClick={switchMode}>
        {isRegistering ? 'Já tenho conta' : 'Quero criar uma conta'}
      </button>
    </main>
  );
}
