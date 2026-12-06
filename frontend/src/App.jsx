import { useEffect, useRef, useState } from 'react';
import { fetchDbInfo, runQuery } from './api/client';
import AmbientBackground from './components/AmbientBackground';
import ChatPanel from './components/ChatPanel';
import ResultCard from './components/ResultCard';
import SuggestionGrid from './components/SuggestionGrid';
import './index.css';

function App() {
  const [history, setHistory] = useState([]);
  const [query, setQuery] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);
  const [activeResult, setActiveResult] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchDbInfo().catch((err) => console.error('Error fetching DB info:', err));
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isQuerying]);

  const handleQuery = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    const currentQuery = query.trim();
    setQuery('');
    setHistory((prev) => [...prev, { role: 'user', content: currentQuery }]);
    setIsQuerying(true);

    try {
      const data = await runQuery(currentQuery);
      setHistory((prev) => [
        ...prev,
        { role: 'assistant', result: data, question: currentQuery, id: Date.now() },
      ]);
      setActiveResult(data);
    } catch (err) {
      setHistory((prev) => [
        ...prev,
        { role: 'assistant', error: err.response?.data?.detail || err.message },
      ]);
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <>
      <AmbientBackground />
      <div className="layout-container">
        <ChatPanel
          history={history}
          query={query}
          onQueryChange={setQuery}
          onSubmit={handleQuery}
          isQuerying={isQuerying}
          activeResult={activeResult}
          onSelectResult={setActiveResult}
          chatEndRef={chatEndRef}
        />

        <div
          className="preview-panel"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '40px',
            overflowY: 'auto',
            position: 'relative',
          }}
        >
          {activeResult ? (
            <div
              style={{
                width: '100%',
                maxWidth: '900px',
                margin: '0 auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '40px',
              }}
            >
              <ResultCard key={activeResult.sql || activeResult.time_taken || 'result'} result={activeResult} />
              <div style={{ width: '100%' }}>
                <h3
                  style={{
                    fontSize: '1rem',
                    color: 'var(--text-secondary)',
                    marginBottom: '16px',
                    fontFamily: 'Outfit',
                  }}
                >
                  More questions to try:
                </h3>
                <SuggestionGrid onSelect={setQuery} />
              </div>
            </div>
          ) : (
            <div className="hero-state">
              <div className="hero-badge">Vedzzinsights</div>
              <h1 className="hero-title">
                Turning raw data into
                <br />
                instant clarity.
              </h1>
              <p className="hero-subtitle">
                Stop writing complex SQL. Just chat with your database in plain English and let
                Vedzzinsights generate accurate, interactive visualizations on the fly.
              </p>
              <SuggestionGrid onSelect={setQuery} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default App;
