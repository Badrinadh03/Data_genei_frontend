import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar';
import UploadZone from './components/UploadZone';
import SchemaPage from './components/SchemaPage';
import InsightsPage from './components/InsightsPage';
import ChatPage from './components/ChatPage';
import './App.css';

const API = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');

export default function App() {
  const [datasets, setDatasets] = useState([]);
  const [activeDataset, setActiveDataset] = useState(null);
  const [activeTab, setActiveTab] = useState('upload');
  const [pendingQuestion, setPendingQuestion] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchDatasets(); }, []);

  async function fetchDatasets() {
    try {
      const res = await axios.get(`${API}/api/datasets`);
      setDatasets(res.data);
    } catch (e) { console.error(e); }
  }

  async function loadDataset(ds) {
    const res = await axios.get(`${API}/api/datasets/${ds.id}`);
    setActiveDataset(res.data);
  }

  async function handleUpload(file) {
    setLoading(true);
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await axios.post(`${API}/api/upload`, form);
      await fetchDatasets();
      setActiveDataset(res.data);
      setActiveTab('schema');
    } catch (e) {
      const msg = e.response?.data?.error || e.message || 'Upload failed';
      throw new Error(typeof msg === 'string' ? msg : 'Upload failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleSelectDataset(ds) {
    try {
      await loadDataset(ds);
      setActiveTab('schema');
    } catch (e) { console.error(e); }
  }

  async function handleDelete(id) {
    await axios.delete(`${API}/api/datasets/${id}`);
    if (activeDataset?.id === id) {
      setActiveDataset(null);
      setActiveTab('upload');
    }
    fetchDatasets();
  }

  function goChatWithQuestion(q) {
    setPendingQuestion(q);
    setActiveTab('chat');
  }

  function consumePendingQuestion() {
    setPendingQuestion(null);
  }

  const chatWrap = activeTab === 'chat' && activeDataset;

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="header-logo">
          <span className="logo-icon">⬡</span>
          <span className="logo-text">DataLens</span>
          <span className="logo-tag">Excel NLP</span>
        </div>
        <nav className="header-nav" aria-label="Workflow">
          <button
            type="button"
            className={activeTab === 'upload' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setActiveTab('upload')}
          >
            1 · Upload
          </button>
          <button
            type="button"
            className={activeTab === 'schema' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => activeDataset && setActiveTab('schema')}
            disabled={!activeDataset}
          >
            2 · Schema
          </button>
          <button
            type="button"
            className={activeTab === 'insights' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => activeDataset && setActiveTab('insights')}
            disabled={!activeDataset}
          >
            3 · Insights
          </button>
          <button
            type="button"
            className={activeTab === 'chat' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => activeDataset && setActiveTab('chat')}
            disabled={!activeDataset}
          >
            4 · Chat
          </button>
        </nav>
      </header>

      <div className="app-body">
        <Sidebar
          datasets={datasets}
          activeDataset={activeDataset}
          onSelect={handleSelectDataset}
          onDelete={handleDelete}
        />
        <main className={`main-content ${chatWrap ? 'main-content--chat' : ''}`}>
          {activeTab === 'upload' && (
            <UploadZone onUpload={handleUpload} loading={loading} />
          )}
          {activeTab === 'schema' && activeDataset && (
            <SchemaPage
              dataset={activeDataset}
              onNext={() => setActiveTab('insights')}
            />
          )}
          {activeTab === 'insights' && activeDataset && (
            <InsightsPage
              dataset={activeDataset}
              onAskInChat={goChatWithQuestion}
              onOpenChat={() => setActiveTab('chat')}
            />
          )}
          {activeTab === 'chat' && activeDataset && (
            <ChatPage
              dataset={activeDataset}
              pendingQuestion={pendingQuestion}
              onConsumePendingQuestion={consumePendingQuestion}
            />
          )}
        </main>
      </div>
    </div>
  );
}