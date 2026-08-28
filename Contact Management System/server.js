const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');

dotenv.config();
connectDB();
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  console.log(`📝 ${req.method} ${req.originalUrl}`);
  next();
});
app.use(
  '/api/v1/contacts',
  require('./src/routes/contact.routes')
);
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Contact Management API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Contact Management API',
    version: '1.0.0',
    endpoints: {
      contacts: '/api/v1/contacts',
      search: '/api/v1/contacts/search',
      stats: '/api/v1/contacts/stats',
      deleted: '/api/v1/contacts/deleted',
      health: '/health',
    },
  });
});
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});
app.use(errorHandler);

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
 
  console.log(`Server running on port ${PORT}`);
  console.log(`http://localhost:${PORT}`);
});
process.on('unhandledRejection', (error) => {
  console.error(
    `Unhandled Rejection: ${error.message}`
  );
   process.exit(1);
});
process.on('uncaughtException', (error) => {
  console.error(
    `Uncaught Exception: ${error.message}`
  );

  process.exit(1);
});