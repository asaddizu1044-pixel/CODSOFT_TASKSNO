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
  console.log(`${req.method} ${req.url}`);
  next();
});


app.use('/api/v1/students', require('./src/routes/student.routes'));
app.use('/api/v1/courses', require('./src/routes/course.routes'));
app.use('/api/v1/enrollments', require('./src/routes/enrollment.routes'));

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Student Management API is running',
    timestamp: new Date().toISOString(),
  });
});


app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Student Management API',
    version: '1.0.0',
    endpoints: {
      students: '/api/v1/students',
      courses: '/api/v1/courses',
      enrollments: '/api/v1/enrollments',
      health: '/health',
    },
  });
});


app.use(errorHandler);


app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection: ${err.message}`);
 
  process.exit(1);
});