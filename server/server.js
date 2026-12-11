const app = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');

async function start() {
  if (!env.jwtSecret) {
    console.error('JWT_SECRET is required.');
    process.exit(1);
  }
  await connectDB();
  app.listen(env.port, () => {
    console.log(`GreenBuddy Store API running on port ${env.port} (${env.nodeEnv})`);
  });
}

start().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
