const Course = require('../models/Course.model');
const Enrollment = require('../models/Enrollment.model');

/**
 * @desc    Get all courses with pagination, search, filter, sort
 * @route   GET /api/v1/courses
 * @access  Public
 */
exports.getAllCourses = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'desc',
      department,
      semester,
      year,
      instructor,
      minCredits,
      maxCredits,
      isActive,
      hasAvailableSeats,
    } = req.query;

    let query = {};
    if (search) {
      query = {
        $or: [
          { courseCode: { $regex: search, $options: 'i' } },
          { courseName: { $regex: search, $options: 'i' } },
          { instructor: { $regex: search, $options: 'i' } },
        ],
      };
    }
    if (department) query.department = department;
    if (semester) query.semester = semester;
    if (year) query.year = parseInt(year, 10);
    if (instructor) query.instructor = { $regex: instructor, $options: 'i' };
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    if (minCredits || maxCredits) {
      query.credits = {};
      if (minCredits) query.credits.$gte = parseInt(minCredits, 10);
      if (maxCredits) query.credits.$lte = parseInt(maxCredits, 10);
    }

    const hasAvailableSeatsFilter = hasAvailableSeats === 'true';


    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;


    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    let courses = await Course.find(query)
      .sort(sort)
      .limit(limitNum)
      .skip(skip)
      .populate('enrolledStudents', 'firstName lastName email');


    if (hasAvailableSeatsFilter) {
      courses = courses.filter(course => course.availableSeats > 0);
    }

    const total = await Course.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Courses retrieved successfully',
      data: courses,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
        hasNext: pageNum * limitNum < total,
        hasPrev: pageNum > 1,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Get single course by ID
 * @route   GET /api/v1/courses/:id
 * @access  Public
 */
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('enrolledStudents', 'firstName lastName email phone');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Course retrieved successfully',
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Create a new course
 * @route   POST /api/v1/courses
 * @access  Public
 */
exports.createCourse = async (req, res) => {
  try {
    const course = await Course.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: course,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Course code already exists',
      });
    }
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Update a course
 * @route   PUT /api/v1/courses/:id
 * @access  Public
 */
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      data: course,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Course code already exists',
      });
    }
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Delete a course
 * @route   DELETE /api/v1/courses/:id
 * @access  Public
 */
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    await Enrollment.deleteMany({ course: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Get course statistics
 * @route   GET /api/v1/courses/stats/summary
 * @access  Public
 */
exports.getCourseStats = async (req, res) => {
  try {
    const total = await Course.countDocuments();
    const active = await Course.countDocuments({ isActive: true });

    const deptStats = await Course.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const semesterStats = await Course.aggregate([
      { $group: { _id: '$semester', count: { $sum: 1 } } }
    ]);

    const totalEnrollments = await Enrollment.countDocuments();

    res.status(200).json({
      success: true,
      data: {
        totalCourses: total,
        activeCourses: active,
        departmentStats: deptStats,
        semesterStats: semesterStats,
        totalEnrollments,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};