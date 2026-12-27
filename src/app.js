import express from 'express';
import { getApiInfo } from './controllers/expenses.controller.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger } from './middleware/logger.js';
import { methodNotAllowed } from './middleware/methodNotAllowed.js';
import { notFound } from './middleware/notFound.js';
import { requestId } from './middleware/requestId.js';
import expensesRouter from './routes/expenses.routes.js';

const app = express();

// 1. Request ID (sets req.id and X-Request-Id header)
app.use(requestId);

// 2. Request logger (logs timestamp, first 8 chars of ID, method, path, status, duration)
app.use(logger);

// 3. Built-in JSON body parser
app.use(express.json({ limit: '1mb' }));

// 4. Info route and mounted resource router
app
  .route('/')
  .get(getApiInfo)
  .all(methodNotAllowed(['GET']));

app.use('/api/expenses', expensesRouter);

// 5. 404 handler for unknown paths
app.use(notFound);

// 6. Centralized error handler (always registered last)
app.use(errorHandler);

export default app;
