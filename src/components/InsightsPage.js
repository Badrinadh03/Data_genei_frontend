import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './InsightsPage.css';

const API = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');

export default function InsightsPage({ dataset, onAskInChat, onOpenChat }) {
  const [summary, setSummary] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErr('');
    axios
      .post(`${API}/api/insights`, { dataset_id: dataset.id })
      .then(res => {
        if (!cancelled) {
          setSummary(res.data.summary || '');
          setSuggestions(res.data.suggestions || []);
        }
      })
      .catch(e => {
        if (!cancelled) setErr(e.response?.data?.error || e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [dataset.id]);

  return (
    <div className="insights-page">
      <div className="insights-head">
        <div>
          <h1 className="insights-title">AI insights</h1>
          <p className="insights-sub">Suggested questions for <strong>{dataset.name}</strong> — pick one to open the chat, or go straight to the chatbot.</p>
        </div>
        <button type="button" className="insights-chat-btn" onClick={onOpenChat}>
          Open chatbot →
        </button>
      </div>

      {loading && (
        <div className="insights-loading">
          <div className="insights-spinner" />
          <span>Analyzing schema and generating suggestions…</span>
        </div>
      )}

      {err && !loading && (
        <div className="insights-error">{err}</div>
      )}

      {!loading && !err && (
        <>
          <section className="insights-summary-card">
            <div className="insights-summary-label">Dataset summary</div>
            <p className="insights-summary-text">{summary || 'No summary returned.'}</p>
          </section>

          <section>
            <div className="insights-sugg-label">Try asking (predicted by AI)</div>
            <div className="insights-grid">
              {suggestions.map((q, i) => (
                <button
                  key={i}
                  type="button"
                  className="insights-chip"
                  onClick={() => onAskInChat(q)}
                >
                  <span className="insights-chip-num">{i + 1}</span>
                  <span className="insights-chip-text">{q}</span>
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
