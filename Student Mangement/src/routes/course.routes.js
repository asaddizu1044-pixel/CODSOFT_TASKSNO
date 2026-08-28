const express = require('express');
const router = express.Router();
const courseController = require('../controllers/course.controller');
const { validateCourse, validate } = require('../middleware/validate');


router.get('/', courseController.getAllCourses);
router.get('/stats/summary', courseController.getCourseStats);
router.get('/:id', courseController.getCourseById);


router.post('/', validateCourse, validate, courseController.createCourse);


router.put('/:id', validateCourse, validate, courseController.updateCourse);

router.delete('/:id', courseController.deleteCourse);

module.exports = router;