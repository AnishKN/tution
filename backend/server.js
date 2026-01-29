// server.js
require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════╗
║  Tuition Center Management System - Backend API  ║
╚═══════════════════════════════════════════════════╝
  
  Server running on port: ${PORT}
  Environment: ${process.env.NODE_ENV || 'development'}
  
  API Base URL: http://localhost:${PORT}/api
  
  Admin Login: POST /api/auth/admin/login
  Center Login: POST /api/auth/center/login
  
  Press Ctrl+C to stop the server
  `);
});
