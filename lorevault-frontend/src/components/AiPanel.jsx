import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useProject } from '../context/ProjectContext';
import { startConversation, sendMessage, pollActivities } from '../writer/copilot';
import { ensureBible } from '../writer/model';

/**
 * AiPanel -- a slide-over chat panel for the Copilot agent.
 *
 * Manages a Direct Line conversation lifecycle:
 *   1. Opens a conversation on first interaction.
 *   2. Sends user messages with story context (current page + bible).
 *   3. Polls for bot responses and displays them.
 *
 * @param {Object}   props
 * @param {boolean}  props.open    - Whether the panel is visible.
 * @param {Function} props.onClose - Called to close the panel.
 */
export default function AiPanel({ open, onClose }) {
  const { selected } = useProject();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState(null);
  const elapsedRef = useRef(null);

  const conversationRef = useRef(null);
  const watermarkRef = useRef(null);
  const pollTimerRef = useRef(null);
  const scrollRef = useRef(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Elapsed time counter while loading
  useEffect(() => {
    if (loading) {
      setElapsed(0);
      elapsedRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(elapsedRef.current);
      elapsedRef.current = null;
    }
    return () => clearInterval(elapsedRef.current);
  }, [loading]);

  // Stop polling when panel closes
  useEffect(() => {
    if (!open) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, [open]);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearInterval(pollTimerRef.current);
  }, []);

  /**
   * Starts polling for bot responses every 1.5s.
   */
  const startPolling = useCallback((convId) => {
    if (pollTimerRef.current) return;
    pollTimerRef.current = setInterval(async () => {
      try {
        const data = await pollActivities(convId, watermarkRef.current);
        if (data.watermark) watermarkRef.current = data.watermark;
        if (data.activities?.length > 0) {
          const botMessages = data.activities
            .filter((a) => a.type === 'message' && a.text)
            .map((a) => ({ role: 'bot', text: a.text, id: a.id }));
          if (botMessages.length > 0) {
            setMessages((prev) => [...prev, ...botMessages]);
            setLoading(false);
          }
        }
      } catch {
        // Silently retry on next tick
      }
    }, 1500);
  }, []);

  /**
   * Builds a compact story context object for grounding the agent.
   */
  const buildContext = useCallback(() => {
    const book = selected?.book;
    if (!book) return null;

    const bible = ensureBible(book);
    const page = selected?.page;
    const chapter = selected?.chapter;

    return {
      bookTitle: book.title,
      chapterTitle: chapter?.title || '',
      pageContent: page?.content || '',
      bible: {
        characters: bible.characters?.map((c) => ({ name: c.name, role: c.role, bio: c.bio })) || [],
        city: bible.city?.map((c) => ({ name: c.name, overview: c.overview })) || [],
        factions: bible.factions?.map((f) => ({ name: f.name, summary: f.summary })) || [],
        tensions: bible.tensions?.map((t) => t.text) || [],
      },
    };
  }, [selected]);

  /**
   * Handles sending a message.
   */
  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setError(null);
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setLoading(true);

    try {
      // Start conversation if needed
      if (!conversationRef.current) {
        const conv = await startConversation();
        conversationRef.current = conv.conversationId;
        startPolling(conv.conversationId);
      }

      const context = buildContext();
      await sendMessage(conversationRef.current, text, context);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  /**
   * Resets the conversation state for a fresh start.
   */
  const handleNewChat = () => {
    clearInterval(pollTimerRef.current);
    pollTimerRef.current = null;
    conversationRef.current = null;
    watermarkRef.current = null;
    setMessages([]);
    setError(null);
    setLoading(false);
  };

  if (!open) return null;

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <span className="ai-panel-title">AI Assistant</span>
        <div className="ai-panel-header-actions">
          <button className="ai-panel-btn" onClick={handleNewChat} title="New chat">New</button>
          <button className="ai-panel-btn" onClick={onClose} title="Close">&times;</button>
        </div>
      </div>

      <div className="ai-panel-messages" ref={scrollRef}>
        {messages.length === 0 && !loading && (
          <div className="ai-panel-empty">
            Ask the AI about your story, characters, or writing technique.
            It has context about your current book and Story Bible.
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={msg.id || i} className={`ai-msg ai-msg-${msg.role}`}>
            <div className="ai-msg-label">{msg.role === 'user' ? 'You' : 'AI'}</div>
            <div className="ai-msg-text">{msg.text}</div>
          </div>
        ))}
        {loading && (
          <div className="ai-msg ai-msg-bot">
            <div className="ai-msg-label">AI</div>
            <div className="ai-msg-text ai-typing">
              Thinking{elapsed > 3 ? ` (${elapsed}s)` : '...'}
              {elapsed > 15 && <div className="ai-typing-hint">Copilot agents can take up to 30s on first message.</div>}
            </div>
          </div>
        )}
        {error && <div className="ai-panel-error">{error}</div>}
      </div>

      <div className="ai-panel-input-row">
        <textarea
          className="ai-panel-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask the AI..."
          rows={2}
        />
        <button
          className="ai-panel-send"
          onClick={handleSend}
          disabled={loading || !input.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
}
