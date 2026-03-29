const storageKey = (datasetId) => `datalens_chat_v1_${datasetId}`;

export function defaultChatState() {
  return { sessions: [], activeSessionId: null };
}

export function loadChatState(datasetId) {
  if (!datasetId) return defaultChatState();
  try {
    const raw = localStorage.getItem(storageKey(datasetId));
    if (!raw) return defaultChatState();
    const parsed = JSON.parse(raw);
    if (!parsed.sessions || !Array.isArray(parsed.sessions)) return defaultChatState();
    return parsed;
  } catch {
    return defaultChatState();
  }
}

export function saveChatState(datasetId, state) {
  if (!datasetId) return;
  localStorage.setItem(storageKey(datasetId), JSON.stringify(state));
}

export function createEmptySession() {
  const id = `s_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
  return {
    id,
    title: 'New chat',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [],
  };
}
