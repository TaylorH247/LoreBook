import express from 'express';
import { config } from '../config.js';

export const copilotRouter = express.Router();

const DIRECT_LINE = 'https://directline.botframework.com/v3/directline';

/**
 * Starts a new Direct Line conversation.
 * Returns { conversationId, token } to the frontend.
 */
copilotRouter.post('/copilot/conversations', async (_req, res, next) => {
  try {
    const secret = config.copilotSecret;
    if (!secret) {
      return res.status(503).json({ error: 'Copilot secret not configured' });
    }

    const response = await fetch(`${DIRECT_LINE}/conversations`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: `Direct Line error: ${text}` });
    }

    const data = await response.json();
    return res.json({
      conversationId: data.conversationId,
      token: data.token,
    });
  } catch (err) {
    err.status = 500;
    err.expose = true;
    err.message = `Start conversation failed: ${err.message}`;
    next(err);
  }
});

/**
 * Sends a message to an existing conversation.
 * Body: { conversationId, text, storyContext? }
 */
copilotRouter.post('/copilot/send', express.json({ limit: '500kb' }), async (req, res, next) => {
  try {
    const secret = config.copilotSecret;
    if (!secret) {
      return res.status(503).json({ error: 'Copilot secret not configured' });
    }

    const { conversationId, text, storyContext } = req.body;
    if (!conversationId || !text) {
      return res.status(400).json({ error: 'conversationId and text are required' });
    }

    // Build the activity with story context attached as channelData
    const activity = {
      type: 'message',
      from: { id: 'lorevault-user' },
      text,
      channelData: storyContext ? { storyContext } : undefined,
    };

    const response = await fetch(
      `${DIRECT_LINE}/conversations/${encodeURIComponent(conversationId)}/activities`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(activity),
        signal: AbortSignal.timeout(30000),
      }
    );

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: `Send failed: ${text}` });
    }

    const data = await response.json();
    return res.json({ id: data.id });
  } catch (err) {
    err.status = 500;
    err.expose = true;
    err.message = `Send message failed: ${err.message}`;
    next(err);
  }
});

/**
 * Polls for new activities in a conversation.
 * Query: ?conversationId=...&watermark=...
 */
copilotRouter.get('/copilot/activities', async (req, res, next) => {
  try {
    const secret = config.copilotSecret;
    if (!secret) {
      return res.status(503).json({ error: 'Copilot secret not configured' });
    }

    const { conversationId, watermark } = req.query;
    if (!conversationId) {
      return res.status(400).json({ error: 'conversationId is required' });
    }

    const url = new URL(
      `${DIRECT_LINE}/conversations/${encodeURIComponent(conversationId)}/activities`
    );
    if (watermark) url.searchParams.set('watermark', watermark);

    const response = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${secret}` },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: `Poll failed: ${text}` });
    }

    const data = await response.json();
    return res.json({
      activities: (data.activities || []).filter((a) => a.from?.id !== 'lorevault-user'),
      watermark: data.watermark,
    });
  } catch (err) {
    err.status = 500;
    err.expose = true;
    err.message = `Poll activities failed: ${err.message}`;
    next(err);
  }
});
