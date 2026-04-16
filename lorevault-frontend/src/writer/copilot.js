const DEFAULT_BASE = 'http://localhost:5050';

function apiBase() {
  return process.env.REACT_APP_API_BASE_URL || DEFAULT_BASE;
}

/**
 * Starts a new Direct Line conversation via the backend proxy.
 * @returns {Promise<{ conversationId: string, token: string }>}
 */
export async function startConversation() {
  const res = await fetch(`${apiBase()}/api/copilot/conversations`, { method: 'POST' });
  if (!res.ok) throw new Error(`Start conversation failed (${res.status})`);
  return res.json();
}

/**
 * Sends a message to the Copilot agent.
 *
 * @param {string} conversationId - Active conversation ID.
 * @param {string} text           - The user's message.
 * @param {Object} [storyContext] - Optional bible/page data for grounding.
 * @returns {Promise<{ id: string }>}
 */
export async function sendMessage(conversationId, text, storyContext) {
  const res = await fetch(`${apiBase()}/api/copilot/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ conversationId, text, storyContext }),
  });
  if (!res.ok) throw new Error(`Send failed (${res.status})`);
  return res.json();
}

/**
 * Polls for new bot responses.
 *
 * @param {string} conversationId - Active conversation ID.
 * @param {string} [watermark]    - Last seen watermark for incremental fetch.
 * @returns {Promise<{ activities: Array, watermark: string }>}
 */
export async function pollActivities(conversationId, watermark) {
  const params = new URLSearchParams({ conversationId });
  if (watermark) params.set('watermark', watermark);

  const res = await fetch(`${apiBase()}/api/copilot/activities?${params}`);
  if (!res.ok) throw new Error(`Poll failed (${res.status})`);
  return res.json();
}
