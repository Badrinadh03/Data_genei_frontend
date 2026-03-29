import React, { useState, useRef } from 'react';
import './UploadZone.css';

export default function UploadZone({ onUpload, loading }) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef();

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) validate(file);
  }

  async function validate(file) {
    setError('');
    const ok = ['.xlsx', '.xls'];
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!ok.includes(ext)) {
      setError('Only Excel workbooks (.xlsx, .xls) are supported.');
      return;
    }
    try {
      await onUpload(file);
    } catch (e) {
      setError(e.message || 'Upload failed. Check the server console or try again.');
    }
  }

  return (
    <div className="upload-page">
      <div className="upload-header">
        <h1>Upload your spreadsheet</h1>
        <p>DataLens will parse it, analyze the structure, and let you query it in plain English.</p>
      </div>

      <div
        className={`drop-zone ${dragging ? 'dragging' : ''} ${loading ? 'loading' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !loading && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
          style={{ display: 'none' }}
          onChange={e => {
            const f = e.target.files?.[0];
            if (f) validate(f);
            e.target.value = '';
          }}
        />
        {loading ? (
          <div className="upload-loading">
            <div className="spinner" />
            <span>Processing your file…</span>
          </div>
        ) : (
          <>
            <div className="drop-icon">⬆</div>
            <div className="drop-text">Drop your file here or <span className="link">browse</span></div>
            <div className="drop-formats">Excel only · .xlsx · .xls · up to 50 MB</div>
          </>
        )}
      </div>

      {error && <div className="upload-error">{error}</div>}

      <div className="upload-features">
        {[
          { icon: '🔍', title: 'Smart Detection', desc: 'Auto-detects column types, dates, and numeric fields' },
          { icon: '💾', title: 'SQLite Storage', desc: 'Data is stored locally in SQLite for fast querying' },
          { icon: '🤖', title: 'GPT-4o Powered', desc: 'Natural language questions are turned into SQL automatically' },
          { icon: '📈', title: 'Auto Charts', desc: 'Results are visualized with appropriate chart types' },
        ].map(f => (
          <div className="feature-card" key={f.title}>
            <div className="feature-icon">{f.icon}</div>
            <div className="feature-title">{f.title}</div>
            <div className="feature-desc">{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
