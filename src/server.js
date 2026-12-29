import { createApp } from './app.js';

const PORT = Number.parseInt(process.env.PORT || '3030', 10);

const app = await createApp();
const server = app.listen(PORT, () => {
  console.log(`Local Suite Template running on http://localhost:${PORT}`);
});

function shutdown(signal) {
  console.log(`Received ${signal}, shutting down...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
