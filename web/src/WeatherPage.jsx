import { useEffect, useState } from 'react';
import { deleteRecord, getWeather, listRecords, saveRecord } from './api.js';

export default function WeatherPage({ token, onLogout }) {
  const [city, setCity] = useState('');
  const [result, setResult] = useState(null);
  const [records, setRecords] = useState([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function run(action) {
    setError('');
    setLoading(true);
    try {
      await action();
    } catch (err) {
      if (err.status === 401) onLogout();
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    run(async () => setRecords(await listRecords(token)));
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    run(async () => {
      setResult(null);
      setSaved(false);
      setResult({ search: city, weather: await getWeather(token, city) });
    });
  }

  function handleSave() {
    run(async () => {
      const record = await saveRecord(token, result.search);
      setRecords([record, ...records]);
      setSaved(true);
    });
  }

  function handleDelete(record) {
    if (!window.confirm(`Excluir ${placeName(record)} do histórico?`)) return;
    run(async () => {
      await deleteRecord(token, record.id);
      setRecords(records.filter((item) => item.id !== record.id));
    });
  }

  return (
    <main className="card wide">
      <header>
        <h1>Diário do Clima</h1>
        <button type="button" className="link" onClick={onLogout}>
          Sair
        </button>
      </header>

      <form className="search" onSubmit={handleSearch}>
        <label>
          Cidade
          <input
            required
            minLength={2}
            placeholder="Ex.: Recife"
            value={city}
            onChange={(event) => setCity(event.target.value)}
          />
        </label>
        <button type="submit" disabled={loading}>
          Buscar
        </button>
      </form>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {result && (
        <section className="result">
          <h2>{placeName(result.weather)}</h2>
          <p className="temperature">{formatTemperature(result.weather)}</p>
          <p>{formatDetails(result.weather)}</p>
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || saved}
          >
            {saved ? 'Salvo no histórico' : 'Salvar no histórico'}
          </button>
        </section>
      )}

      <section>
        <h2>Seu histórico</h2>
        {records.length === 0 && (
          <p>Nada salvo ainda. Busque uma cidade e salve o clima dela.</p>
        )}
        <ul>
          {records.map((record) => (
            <li key={record.id}>
              <div>
                <strong>{placeName(record)}</strong>
                <small>{formatDetails(record)}</small>
                <small>Salvo em {formatDate(record.createdAt)}</small>
              </div>
              <span>{formatTemperature(record)}</span>
              <button
                type="button"
                className="link"
                aria-label={`Excluir ${placeName(record)}`}
                onClick={() => handleDelete(record)}
                disabled={loading}
              >
                Excluir
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function placeName({ city, state, country }) {
  return [city, state, country].filter(Boolean).join(', ');
}

function formatTemperature({ temperatureC }) {
  return `${temperatureC.toLocaleString('pt-BR')} °C`;
}

function formatDetails({ humidityPercent, windSpeedKmh }) {
  return `Umidade ${humidityPercent}%, vento ${windSpeedKmh.toLocaleString('pt-BR')} km/h`;
}

function formatDate(date) {
  return new Date(date).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}
