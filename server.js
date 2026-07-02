// ============================================================================
// Server Entry Point
// ============================================================================
// This is the main entry point for the application.
// It orchestrates the startup sequence:
//   1. Load environment variables from .env
//   2. Validate that all required variables are set
//   3. Test the PostgreSQL database connection
//   4. Start the Express HTTP server
//
// Run:
//   npm run dev   (development — with nodemon auto-restart)
//   npm start     (production)
// ============================================================================

require('dotenv').config();

const app = require('./app');
const { connectDatabase } = require('./src/config/database');
const { port, nodeEnv, validateEnv } = require('./src/config/environment');

async function startServer() {
  try {
    // Step 1: Validate environment variables
    validateEnv();
    console.log(`🔧 Environment: ${nodeEnv}`);

    // Step 2: Connect to PostgreSQL
    await connectDatabase();

    // Step 3: Start HTTP server
    app.listen(port, () => {
      console.log('═══════════════════════════════════════════════');
      console.log(`🚀 Server running on http://localhost:${port}`);
      console.log(`📋 Health check: http://localhost:${port}/api/v1/health`);
      console.log('═══════════════════════════════════════════════');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
