import React from 'react';
import './Sidebar.css';

export default function Sidebar({ datasets, activeDataset, onSelect, onDelete }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="sidebar-title">Datasets</span>
        <span className="sidebar-count">{datasets.length}</span>
      </div>
      <div className="sidebar-list">
        {datasets.length === 0 && (
          <div className="sidebar-empty">No datasets yet.<br />Upload an Excel file to start.</div>
        )}
        {datasets.map(ds => (
          <div
            key={ds.id}
            className={`sidebar-item ${activeDataset?.id === ds.id ? 'active' : ''}`}
            onClick={() => onSelect(ds)}
          >
            <div className="item-icon">
              {ds.name.endsWith('.csv') ? '📄' : '📊'}
            </div>
            <div className="item-info">
              <div className="item-name" title={ds.name}>{ds.name}</div>
              <div className="item-meta">{ds.row_count?.toLocaleString()} rows · {ds.col_count} cols</div>
            </div>
            <button
              className="item-delete"
              onClick={e => { e.stopPropagation(); onDelete(ds.id); }}
              title="Delete dataset"
            >×</button>
          </div>
        ))}
      </div>
    </aside>
  );
}