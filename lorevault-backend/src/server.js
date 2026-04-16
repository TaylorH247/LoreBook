import express from 'express';
import helmet from 'helmet';
import cors from 'cors';

import { config } from './config.js';
import { healthRouter } from './routes/health.js';
import { dbRouter } from './routes/db.js';
import { writerRouter } from './routes/writer.js';
import { copilotRouter } from './routes/copilot.js';
import { errorHandler, notFound } from './middleware/error.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: config.corsOrigin,
    credentials: false
  })
);

app.get('/', (req, res) => {
  res.json({ ok: true, service: 'lorevault-backend' });
});

app.use('/api', healthRouter);
app.use('/api', dbRouter);
app.use('/api', writerRouter);
app.use('/api', copilotRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`LoreVault backend listening on http://localhost:${config.port}`);
});
