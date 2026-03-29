import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './SchemaPage.css';

const API = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');

function fmt(v) {
  if (v == null) return '—';
  if (typeof v === 'number') return Number.isInteger(v) ? v.toLocaleString() : v.toLocaleString(undefined, { maximumFractionDigits: 2 });
  return String(v);
}

export default function SchemaPage({ dataset, onNext }) {
  const [preview, setPreview] = useState({ columns: [], rows: [] });
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const { name, row_count, col_count, columns, stats, table_name } = dataset;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErr('');
    axios
      .get(`${API}/api/datasets/${dataset.id}/preview?limit=50`)
      .then(res => {
        if (!cancelled) setPreview({ columns: res.data.columns || [], rows: res.data.rows || [] });
      })
      .catch(e => {
        if (!cancelled) setErr(e.response?.data?.error || e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [dataset.id]);

  const cols = columns.map(c => c.name);
  const displayCols = preview.columns?.length ? preview.columns : cols;

  return (
    <div className="schema-page">
      <div className="schema-head">
        <div>
          <h1 className="schema-title">Data schema & preview</h1>
          <p className="schema-sub">
            <span className="schema-filename">{name}</span>
            <span className="schema-dot">·</span>
            {row_count?.toLocaleString()} rows
            <span className="schema-dot">·</span>
            {col_count} columns
            <span className="schema-dot">·</span>
            <code className="schema-table-tag">{table_name}</code>
          </p>
        </div>
        <button type="button" className="schema-next-btn" onClick={onNext}>
          Insights →
        </button>
      </div>

      <section className="schema-section">
        <h2 className="schema-h2">Column schema</h2>
        <div className="schema-table-wrap">
          <table className="schema-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Column</th>
                <th>Type</th>
                <th>Null %</th>
                <th>Unique</th>
                <th>Min</th>
                <th>Max</th>
                <th>Mean</th>
              </tr>
            </thead>
            <tbody>
              {columns.map((col, i) => {
                const s = stats?.[col.name] || {};
                return (
                  <tr key={col.name}>
                    <td className="mono dim">{i + 1}</td>
                    <td className="col-strong">{col.name}</td>
                    <td><span className={`dtype-badge dtype-${col.dtype}`}>{col.dtype}</span></td>
                    <td className="mono">{col.null_pct}%</td>
                    <td className="mono">{s.unique_count ?? '—'}</td>
                    <td className="mono">{s.min !== undefined ? fmt(s.min) : '—'}</td>
                    <td className="mono">{s.max !== undefined ? fmt(s.max) : '—'}</td>
                    <td className="mono">{s.mean !== undefined ? fmt(s.mean) : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="schema-section">
        <h2 className="schema-h2">First 50 rows</h2>
        {loading && <div className="schema-loading">Loading preview…</div>}
        {err && <div className="schema-err">{err}</div>}
        {!loading && !err && (
          <div className="preview-table-wrap">
            <table className="preview-table">
              <thead>
                <tr>{displayCols.map(c => <th key={c}>{c}</th>)}</tr>
              </thead>
              <tbody>
                {preview.rows.map((row, i) => (
                  <tr key={i}>
                    {displayCols.map(c => (
                      <td key={c}>{row[c] == null ? <span className="null-val">null</span> : String(row[c])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
