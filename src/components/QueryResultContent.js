import React, { useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';
import './QueryResultContent.css';

const CHART_COLORS = ['#6ee7b7','#818cf8','#fb923c','#f472b6','#34d399','#60a5fa','#fbbf24','#a78bfa'];

export function ResultCard({ entry }) {
  const [showSQL, setShowSQL] = useState(false);

  if (entry.error) {
    return (
      <div className="qrc-block error">
        {entry.question && (
          <div className="qrc-ref-q">Question: {entry.question}</div>
        )}
        <div className="qrc-summary qrc-err">⚠ {entry.error}</div>
        {entry.sql && (
          <pre className="qrc-sql">{entry.sql}</pre>
        )}
      </div>
    );
  }

  return (
    <div className="qrc-block">
      {entry.summary && (
        <div className="qrc-summary">
          <span className="qrc-summary-icon">✦</span>
          <span>{entry.summary}</span>
        </div>
      )}

      {entry.chart_type && entry.chart_type !== 'none' && entry.data?.length > 0 && (
        <ChartBlock entry={entry} />
      )}

      {entry.data?.length > 0 && (
        <DataTable columns={entry.columns} data={entry.data} />
      )}

      <div className="qrc-footer">
        <span className="qrc-meta">{entry.row_count} rows · {entry.intent}</span>
        <button type="button" className="qrc-sql-toggle" onClick={() => setShowSQL(s => !s)}>
          {showSQL ? 'Hide SQL' : 'Show SQL'}
        </button>
      </div>

      {showSQL && entry.sql && (
        <pre className="qrc-sql">{entry.sql}</pre>
      )}
    </div>
  );
}

function ChartBlock({ entry }) {
  const { chart_type, data, x_axis, y_axis, chart_title, columns } = entry;
  const xKey = x_axis || (columns && columns[0]) || '';
  const yKey = y_axis || (columns && columns[1]) || '';
  const chartData = (data || []).slice(0, 100);

  const renderChart = () => {
    switch (chart_type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" />
              <XAxis dataKey={xKey} tick={{ fill: '#6b6b80', fontSize: 11 }} angle={-35} textAnchor="end" interval={0} />
              <YAxis tick={{ fill: '#6b6b80', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#18181f', border: '1px solid #2a2a38', borderRadius: 8 }} labelStyle={{ color: '#e8e8f0' }} itemStyle={{ color: '#6ee7b7' }} />
              <Bar dataKey={yKey} fill="#6ee7b7" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" />
              <XAxis dataKey={xKey} tick={{ fill: '#6b6b80', fontSize: 11 }} angle={-35} textAnchor="end" interval={0} />
              <YAxis tick={{ fill: '#6b6b80', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#18181f', border: '1px solid #2a2a38', borderRadius: 8 }} labelStyle={{ color: '#e8e8f0' }} itemStyle={{ color: '#818cf8' }} />
              <Line type="monotone" dataKey={yKey} stroke="#818cf8" strokeWidth={2} dot={{ r: 3, fill: '#818cf8' }} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={chartData} dataKey={yKey} nameKey={xKey} cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} (${(percent*100).toFixed(1)}%)`} labelLine={{ stroke: '#3a3a50' }}>
                {chartData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#18181f', border: '1px solid #2a2a38', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        );
      case 'scatter':
        return (
          <ResponsiveContainer width="100%" height={280}>
            <ScatterChart margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" />
              <XAxis dataKey={xKey} name={xKey} tick={{ fill: '#6b6b80', fontSize: 11 }} />
              <YAxis dataKey={yKey} name={yKey} tick={{ fill: '#6b6b80', fontSize: 11 }} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ background: '#18181f', border: '1px solid #2a2a38', borderRadius: 8 }} />
              <Scatter data={chartData} fill="#fb923c" />
            </ScatterChart>
          </ResponsiveContainer>
        );
      default:
        return null;
    }
  };

  const rendered = renderChart();
  if (!rendered) return null;

  return (
    <div className="qrc-chart-wrap">
      {chart_title && <div className="qrc-chart-title">{chart_title}</div>}
      {rendered}
    </div>
  );
}

function DataTable({ columns, data }) {
  const [expanded, setExpanded] = useState(false);
  const rows = expanded ? data : data.slice(0, 12);

  return (
    <div className="qrc-table-wrap">
      <table className="qrc-table">
        <thead>
          <tr>{columns.map(c => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {columns.map(c => (
                <td key={c}>{row[c] == null ? <span className="qrc-null">null</span> : String(row[c])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length > 12 && (
        <button type="button" className="qrc-expand" onClick={() => setExpanded(e => !e)}>
          {expanded ? '▲ Show less' : `▼ All ${data.length} rows`}
        </button>
      )}
    </div>
  );
}
