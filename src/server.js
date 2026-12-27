import app from './app.js';
import { initStorage } from './models/expenses.model.js';

const PORT = process.env.PORT !== undefined && process.env.PORT !== ''
  ? Number(process.env.PORT)
  : 3000;

const server = app.listen(PORT, async () => {
  try {
    await initStorage();
  } catch (err) {
    console.error('Warning: could not initialize data file on startup:', err.message);
  }
  console.log(`Expenses API (Express 5) running at http://localhost:${PORT}`);
});

server.on('error', (err) => {
  console.error('Server failed to start:', err.message);
  process.exitCode = 1;
});
