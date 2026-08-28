const { body, validationResult } = require('express-validator');

// Validation rules for Student
const validateStudent = [
  body('firstName')
    .trim()
    .notEmpty().withMessage('First name is required')
    .isLength({ min: 2, max: 50 }).withMessage('First name must be 2-50 characters')
    .isAlpha().withMessage('First name must only contain letters'),
  
  body('lastName')
    .trim()
    .notEmpty().withMessage('Last name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Last name must be 2-50 characters')
    .isAlpha().withMessage('Last name must only contain letters'),
  
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email')
    .normalizeEmail(),
  
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[0-9]{10}$/).withMessage('Phone number must be 10 digits'),
  
  body('dateOfBirth')
    .notEmpty().withMessage('Date of birth is required')
    .isISO8601().withMessage('Invalid date format'),
  
  body('gender')
    .notEmpty().withMessage('Gender is required')
    .isIn(['male', 'female', 'other']).withMessage('Gender must be male, female, or other'),
  
  body('address.street')
    .trim()
    .notEmpty().withMessage('Street address is required'),
  
  body('address.city')
    .trim()
    .notEmpty().withMessage('City is required'),
  
  body('address.state')
    .trim()
    .notEmpty().withMessage('State is required'),
  
  body('address.zipCode')
    .trim()
    .notEmpty().withMessage('Zip code is required')
    .matches(/^[0-9]{5,6}$/).withMessage('Please enter a valid zip code'),
  
  body('address.country')
    .trim()
    .notEmpty().withMessage('Country is required'),
];

// Validation rules for Course
const validateCourse = [
  body('courseCode')
    .trim()
    .notEmpty().withMessage('Course code is required')
    .matches(/^[A-Z]{2,4}[0-9]{3}$/).withMessage('Course code must be like CS101'),
  
  body('courseName')
    .trim()
    .notEmpty().withMessage('Course name is required')
    .isLength({ min: 3, max: 100 }).withMessage('Course name must be 3-100 characters'),
  
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
  
  body('credits')
    .notEmpty().withMessage('Credits are required')
    .isInt({ min: 1, max: 6 }).withMessage('Credits must be 1-6'),
  
  body('instructor')
    .trim()
    .notEmpty().withMessage('Instructor name is required'),
  
  body('department')
    .trim()
    .notEmpty().withMessage('Department is required')
    .isIn(['Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Other'])
    .withMessage('Invalid department'),
  
  body('semester')
    .trim()
    .notEmpty().withMessage('Semester is required')
    .isIn(['Fall', 'Spring', 'Summer']).withMessage('Semester must be Fall, Spring, or Summer'),
  
  body('year')
    .notEmpty().withMessage('Year is required')
    .isInt({ min: 2000, max: 2030 }).withMessage('Year must be between 2000-2030'),
  
  body('capacity')
    .notEmpty().withMessage('Capacity is required')
    .isInt({ min: 1, max: 200 }).withMessage('Capacity must be 1-200'),
];

// Validation rules for Enrollment
const validateEnrollment = [
  body('student')
    .notEmpty().withMessage('Student ID is required')
    .isMongoId().withMessage('Invalid student ID'),
  
  body('course')
    .notEmpty().withMessage('Course ID is required')
    .isMongoId().withMessage('Invalid course ID'),
  
  body('status')
    .optional()
    .isIn(['active', 'completed', 'dropped', 'waitlisted']).withMessage('Invalid status'),
  
  body('grade')
    .optional()
    .isIn(['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F', 'I', 'W'])
    .withMessage('Invalid grade'),
  
  body('marks')
    .optional()
    .isInt({ min: 0, max: 100 }).withMessage('Marks must be 0-100'),
];

// Validation result handler
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const extractedErrors = errors.array().map(err => ({
    field: err.path,
    message: err.msg,
  }));

  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors: extractedErrors,
  });
};

module.exports = {
  validateStudent,
  validateCourse,
  validateEnrollment,
  validate,
};