import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { User, Bot } from 'lucide-react';
import { ResultCard } from './QueryResultContent';
import {
  loadChatState,
  saveChatState,
  createEmptySession,
  defaultChatState,
} from '../utils/chatStorage';
import './ChatPage.css';

const API = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');

function uid() {
  return `m_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function ChatPage({ dataset, pendingQuestion, onConsumePendingQuestion }) {
  const [state, setState] = useState(defaultChatState);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const loaded = loadChatState(dataset.id);
    if (!loaded.sessions.length) {
      const s = createEmptySession();
      setState({ sessions: [s], activeSessionId: s.id });
    } else {
      let aid = loaded.activeSessionId;
      if (!aid || !loaded.sessions.some(s => s.id === aid)) {
        aid = loaded.sessions[0].id;
      }
      setState({ ...loaded, activeSessionId: aid });
    }
  }, [dataset.id]);

  useEffect(() => {
    saveChatState(dataset.id, state);
  }, [dataset.id, state]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.sessions, loading]);

  useEffect(() => {
    if (pendingQuestion) {
      setInput(pendingQuestion);
      onConsumePendingQuestion?.();
      inputRef.current?.focus();
    }
  }, [pendingQuestion, onConsumePendingQuestion]);

  const activeSession = state.sessions.find(s => s.id === state.activeSessionId) || state.sessions[0];

  function selectSession(id) {
    setState(prev => ({ ...prev, activeSessionId: id }));
  }

  function handleNewChat() {
    const s = createEmptySession();
    setState(prev => ({
      sessions: [s, ...prev.sessions],
      activeSessionId: s.id,
    }));
    setInput('');
  }

  async function submit(question) {
    const q = (question || input).trim();
    if (!q || loading) return;

    let sid = state.activeSessionId;
    let sessions = [...state.sessions];
    if (!sid || !sessions.some(s => s.id === sid)) {
      const fresh = createEmptySession();
      sid = fresh.id;
      sessions = [fresh, ...sessions];
    }

    const userMsg = { id: uid(), role: 'user', text: q, at: new Date().toISOString() };
    sessions = sessions.map(s => {
      if (s.id !== sid) return s;
      const isFirst = s.messages.length === 0;
      const title = isFirst ? (q.length > 44 ? `${q.slice(0, 44)}…` : q) : s.title;
      return {
        ...s,
        title,
        updatedAt: userMsg.at,
        messages: [...s.messages, userMsg],
      };
    });

    setState({ sessions, activeSessionId: sid });
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post(`${API}/api/query`, {
        dataset_id: dataset.id,
        question: q,
      });
      const data = res.data;
      const assistantMsg = {
        id: uid(),
        role: 'assistant',
        at: new Date().toISOString(),
        payload: data.error
          ? { error: data.error, question: q, sql: data.sql, intent: data.intent }
          : { ...data, question: q },
      };
      setState(prev => ({
        ...prev,
        sessions: prev.sessions.map(s =>
          s.id === sid
            ? { ...s, updatedAt: assistantMsg.at, messages: [...s.messages, assistantMsg] }
            : s
        ),
      }));
    } catch (e) {
      const msg = e.response?.data?.error || e.message;
      const assistantMsg = {
        id: uid(),
        role: 'assistant',
        at: new Date().toISOString(),
        payload: { error: msg, question: q },
      };
      setState(prev => ({
        ...prev,
        sessions: prev.sessions.map(s =>
          s.id === sid
            ? { ...s, updatedAt: assistantMsg.at, messages: [...s.messages, assistantMsg] }
            : s
        ),
      }));
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <div className="chat-layout">
      <aside className="chat-sidebar">
        <button type="button" className="chat-new" onClick={handleNewChat}>
          + New chat
        </button>
        <div className="chat-session-list">
          {state.sessions.map(s => (
            <button
              key={s.id}
              type="button"
              className={`chat-session-item ${state.activeSessionId === s.id ? 'active' : ''}`}
              onClick={() => selectSession(s.id)}
            >
              <span className="chat-session-title">{s.title}</span>
              <span className="chat-session-time">{formatTime(s.updatedAt || s.createdAt)}</span>
            </button>
          ))}
        </div>
      </aside>

      <div className="chat-main">
        <div className="chat-main-head">
          <h1 className="chat-main-title">Chat</h1>
          <p className="chat-main-sub">{dataset.name}</p>
        </div>

        <div className="chat-stream">
          {!activeSession?.messages?.length && !loading && (
            <div className="chat-empty">
              <Bot size={40} strokeWidth={1.5} className="chat-empty-icon" />
              <p>Ask a question in plain English. The server runs SQL and returns a summary, fields, and a chart when relevant.</p>
            </div>
          )}

          {activeSession?.messages?.map(msg => (
            <div key={msg.id} className={`chat-msg chat-msg--${msg.role}`}>
              {msg.role === 'user' ? (
                <>
                  <div className="chat-msg-avatar chat-msg-avatar--user" aria-hidden>
                    <User size={18} strokeWidth={2} />
                  </div>
                  <div className="chat-msg-body">
                    <div className="chat-msg-meta">
                      <span className="chat-msg-label">You</span>
                      <time dateTime={msg.at}>{formatTime(msg.at)}</time>
                    </div>
                    <div className="chat-msg-bubble chat-msg-bubble--user">{msg.text}</div>
                  </div>
                </>
              ) : (
                <>
                  <div className="chat-msg-avatar chat-msg-avatar--bot" aria-hidden>
                    <Bot size={18} strokeWidth={2} />
                  </div>
                  <div className="chat-msg-body">
                    <div className="chat-msg-meta">
                      <span className="chat-msg-label">Assistant</span>
                      <time dateTime={msg.at}>{formatTime(msg.at)}</time>
                    </div>
                    <div className="chat-msg-bubble chat-msg-bubble--bot">
                      <ResultCard entry={msg.payload} />
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}

          {loading && (
            <div className="chat-msg chat-msg--assistant">
              <div className="chat-msg-avatar chat-msg-avatar--bot">
                <Bot size={18} strokeWidth={2} />
              </div>
              <div className="chat-msg-body">
                <div className="chat-msg-meta">
                  <span className="chat-msg-label">Assistant</span>
                </div>
                <div className="chat-typing">Running query…</div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="chat-input-area">
          <textarea
            ref={inputRef}
            className="chat-input"
            placeholder="Ask about your data…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            rows={2}
            disabled={loading}
          />
          <button
            type="button"
            className="chat-send"
            onClick={() => submit()}
            disabled={loading || !input.trim()}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
