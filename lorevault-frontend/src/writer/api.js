const DEFAULT_BASE = 'http://localhost:5050';

function apiBase() {
  return process.env.REACT_APP_API_BASE_URL || DEFAULT_BASE;
}

export async function loadWriterStateFromServer({ userId = 'demo' } = {}) {
  const res = await fetch(`${apiBase()}/api/writer/state?userId=${encodeURIComponent(userId)}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Load failed (${res.status}): ${text}`);
  }
  const data = await res.json();
  return data.state;
}

export async function saveWriterStateToServer(state, { userId = 'demo' } = {}) {
  const res = await fetch(`${apiBase()}/api/writer/state?userId=${encodeURIComponent(userId)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(state)
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Save failed (${res.status}): ${text}`);
  }

  return await res.json();
}
