import express from 'express';
import { pingDb } from '../db.js';
import { sqlConfigured } from '../config.js';

export const dbRouter = express.Router();

dbRouter.get('/db/ping', async (req, res, next) => {
  try {
    if (!sqlConfigured) {
      return res.status(200).json({ ok: false, configured: false, message: 'SQL not configured (set SQL_SERVER and SQL_DATABASE)' });
    }

    const ok = await pingDb();
    return res.json({ ok, configured: true });
  } catch (err) {
    err.status = 500;
    err.expose = true;
    err.message = `DB ping failed: ${err.message}`;
    next(err);
  }
});
