require('dotenv').config();
const app = require('./src/app');
const { connectDB } = require('./src/config/db');
const seedDatabase = require('./src/config/seed');

const PORT = process.env.PORT || 5005;

if (!process.env.VERCEL) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase();
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    } catch (err) {
      console.error('Failed to start server:', err.message);
      process.exit(1);
    }
  })();
}

module.exports = app;
