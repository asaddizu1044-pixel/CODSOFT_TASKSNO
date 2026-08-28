const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollment.controller');
const { validateEnrollment, validate } = require('../middleware/validate');


router.get('/', enrollmentController.getAllEnrollments);
router.get('/:id', enrollmentController.getEnrollmentById);
router.get('/student/:studentId/stats', enrollmentController.getStudentEnrollmentStats);


router.post('/', validateEnrollment, validate, enrollmentController.createEnrollment);


router.put('/:id', enrollmentController.updateEnrollment);


router.delete('/:id', enrollmentController.deleteEnrollment);

module.exports = router;