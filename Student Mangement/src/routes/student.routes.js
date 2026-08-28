const express = require('express');
const router = express.Router();
const studentController = require('../controllers/student.controller');
const { validateStudent, validate } = require('../middleware/validate');

router.get('/', studentController.getAllStudents);
router.get('/stats/summary', studentController.getStudentStats);
router.get('/:id', studentController.getStudentById);

router.post('/', validateStudent, validate, studentController.createStudent);


router.put('/:id', validateStudent, validate, studentController.updateStudent);

router.delete('/:id', studentController.deleteStudent);

module.exports = router;