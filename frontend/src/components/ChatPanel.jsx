import React from 'react';
import { Send, Sparkles } from 'lucide-react';

export default function ChatPanel({
  history,
  query,
  onQueryChange,
  onSubmit,
  isQuerying,
  activeResult,
  onSelectResult,
  chatEndRef,
}) {
  return (
    <div
      className="chat-panel"
      style={{
        width: '400px',
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid var(--border-subtle)',
        background: 'rgba(0,0,0,0.2)',
      }}
    >
      <div
        className="brand-header"
        style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <Sparkles size={18} color="var(--accent-cyan)" />
        <span style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'Outfit', color: '#fff' }}>
          Vedzzinsights
        </span>
      </div>

      <main className="workspace" style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
        {history.map((msg, idx) => (
          <React.Fragment key={idx}>
            {msg.role === 'user' ? (
              <div className="msg-user" style={{ maxWidth: '100%', marginBottom: '16px', textAlign: 'right' }}>
                <div
                  className="msg-user-content"
                  style={{
                    display: 'inline-block',
                    fontSize: '1rem',
                    padding: '12px 16px',
                    borderRadius: '16px 16px 4px 16px',
                    background: 'var(--accent-blue)',
                  }}
                >
                  {msg.content}
                </div>
              </div>
            ) : msg.error ? (
              <div className="msg-assistant" style={{ maxWidth: '100%', marginBottom: '16px' }}>
                <div
                  className="msg-assistant-content"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.9rem',
                    padding: '12px 16px',
                    borderRadius: '16px 16px 16px 4px',
                    background: 'rgba(239, 68, 68, 0.2)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    color: '#FCA5A5',
                  }}
                >
                  <Sparkles size={16} /> Failed: {msg.error}
                </div>
              </div>
            ) : (
              <div
                className="msg-assistant"
                style={{ maxWidth: '100%', marginBottom: '16px', cursor: 'pointer' }}
                onClick={() => onSelectResult(msg.result)}
              >
                <div
                  className="msg-assistant-content"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.9rem',
                    padding: '12px 16px',
                    borderRadius: '16px 16px 16px 4px',
                    background: 'rgba(10, 10, 11, 0.6)',
                    border: '1px solid var(--border-subtle)',
                    backdropFilter: 'blur(12px)',
                    transition: 'all 0.2s',
                    boxShadow:
                      msg.result === activeResult ? '0 0 0 1px var(--accent-cyan)' : 'none',
                  }}
                >
                  <Sparkles size={16} color="var(--accent-cyan)" />
                  {msg.result.analysis?.insight
                    ? msg.result.analysis.insight.length > 30
                      ? `${msg.result.analysis.insight.substring(0, 30)}...`
                      : msg.result.analysis.insight
                    : 'Query complete'}
                </div>
              </div>
            )}
          </React.Fragment>
        ))}

        {isQuerying && (
          <div className="thinking-box" style={{ fontSize: '0.85rem' }}>
            <div className="spinner"></div>
            Analyzing data...
          </div>
        )}
        <div ref={chatEndRef} />
      </main>

      <div
        className="input-dock"
        style={{ padding: '20px', position: 'relative', background: 'transparent' }}
      >
        <form onSubmit={onSubmit} className="input-container" style={{ borderRadius: '12px', padding: 0 }}>
          <input
            type="text"
            className="magic-input"
            placeholder="Ask..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            disabled={isQuerying}
            autoFocus
            style={{ padding: '16px', fontSize: '0.95rem' }}
          />
          <button
            type="submit"
            className="magic-submit"
            disabled={isQuerying || !query.trim()}
            style={{ width: '36px', height: '36px', right: '8px', bottom: '8px', borderRadius: '10px' }}
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
