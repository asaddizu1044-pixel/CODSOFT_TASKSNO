const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const connectDB = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use(
  '/api/v1/auth',
  require('./src/routes/auth.routes')
);

app.use(
  '/api/v1/tasks',
  require('./src/routes/task.routes')
);

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'To-Do API is running',
    timestamp: new Date().toISOString(),
  });
});


app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to To-Do List API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/v1/auth',
      tasks: '/api/v1/tasks',
      health: '/health',
    },
  });
});


app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5003;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();