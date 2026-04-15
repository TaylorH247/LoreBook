import express from 'express';
import { getPool } from '../db.js';
import { sqlConfigured } from '../config.js';

export const writerRouter = express.Router();

// Demo-friendly fallback storage (resets when backend restarts)
const memoryStates = new Map();

function getMemory(userId) {
  return memoryStates.get(userId) ?? null;
}

function setMemory(userId, state) {
  memoryStates.set(userId, { state, updatedAt: new Date().toISOString() });
}

// NOTE: For a sellable product, you’ll add real auth and use userId from the auth token.
// For now, this uses a caller-provided userId for demo simplicity.

writerRouter.get('/writer/state', async (req, res, next) => {
  const userId = String(req.query.userId || 'demo');

  try {
    if (!sqlConfigured) {
      const mem = getMemory(userId);
      if (!mem) return res.status(404).json({ error: 'No writer state for this user (memory mode)' });
      return res.json({ userId, updatedAt: mem.updatedAt, state: mem.state, mode: 'memory' });
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input('UserId', userId)
      .query(
        `SELECT TOP 1 StateJson, UpdatedAt
         FROM dbo.WriterStates
         WHERE UserId = @UserId`
      );

    const row = result.recordset?.[0];
    if (!row) {
      return res.status(404).json({ error: 'No writer state for this user' });
    }

    return res.json({
      userId,
      updatedAt: row.UpdatedAt,
      state: JSON.parse(row.StateJson),
      mode: 'sql'
    });
  } catch (err) {
    // Fallback to memory if SQL is flaky during demo
    const mem = getMemory(userId);
    if (mem) return res.json({ userId, updatedAt: mem.updatedAt, state: mem.state, mode: 'memory', warning: 'SQL failed; served from memory' });

    err.status = 500;
    err.expose = true;
    err.message = `Load writer state failed: ${err.message}`;
    next(err);
  }
});

writerRouter.put('/writer/state', express.json({ limit: '2mb' }), async (req, res, next) => {
  const userId = String(req.query.userId || 'demo');

  try {
    const state = req.body;
    if (!state || typeof state !== 'object') {
      return res.status(400).json({ error: 'Invalid body: expected JSON object' });
    }

    // Always keep a memory copy for demo resilience
    setMemory(userId, state);

    if (!sqlConfigured) {
      return res.json({ ok: true, mode: 'memory' });
    }

    const pool = await getPool();
    const json = JSON.stringify(state);

    await pool
      .request()
      .input('UserId', userId)
      .input('StateJson', json)
      .query(
        `MERGE dbo.WriterStates AS target
         USING (SELECT @UserId AS UserId, @StateJson AS StateJson) AS src
         ON target.UserId = src.UserId
         WHEN MATCHED THEN
           UPDATE SET StateJson = src.StateJson, UpdatedAt = SYSUTCDATETIME()
         WHEN NOT MATCHED THEN
           INSERT (UserId, StateJson, UpdatedAt)
           VALUES (src.UserId, src.StateJson, SYSUTCDATETIME());`
      );

    res.json({ ok: true, mode: 'sql' });
  } catch (err) {
    // Keep demo usable even if SQL insert fails
    res.status(200).json({ ok: true, mode: 'memory', warning: `SQL failed; saved to memory only: ${err.message}` });
  }
});
