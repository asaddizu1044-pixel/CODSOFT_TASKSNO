const Student = require('../models/Student.model');
const Enrollment = require('../models/Enrollment.model');

/**
 * @desc    Get all students with pagination, search, filter, sort
 * @route   GET /api/v1/students
 * @access  Public
 */
exports.getAllStudents = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'desc',
      gender,
      isActive,
      minAge,
      maxAge,
      city,
      state,
    } = req.query;

    
    let query = {};

    if (search) {
      query = {
        $or: [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
        ],
      };
    }

   
    if (gender) query.gender = gender;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (city) query['address.city'] = { $regex: city, $options: 'i' };
    if (state) query['address.state'] = { $regex: state, $options: 'i' };

   
    if (minAge || maxAge) {
      const today = new Date();
      const minDate = new Date(today.getFullYear() - (maxAge || 100), today.getMonth(), today.getDate());
      const maxDate = new Date(today.getFullYear() - (minAge || 0), today.getMonth(), today.getDate());
      query.dateOfBirth = {};
      if (minAge) query.dateOfBirth.$lte = maxDate;
      if (maxAge) query.dateOfBirth.$gte = minDate;
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    
    const students = await Student.find(query)
      .sort(sort)
      .limit(limitNum)
      .skip(skip)
      .populate('enrolledCourses');

    const total = await Student.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Students retrieved successfully',
      data: students,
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
 * @desc    Get single student by ID
 * @route   GET /api/v1/students/:id
 * @access  Public
 */
exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('enrolledCourses');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const enrollments = await Enrollment.find({ student: req.params.id })
      .populate('course');

    res.status(200).json({
      success: true,
      message: 'Student retrieved successfully',
      data: {
        ...student.toJSON(),
        enrollments,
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
 * @desc    Create a new student
 * @route   POST /api/v1/students
 * @access  Public
 */
exports.createStudent = async (req, res) => {
  try {
    const student = await Student.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: student,
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `${field} already exists`,
      });
    }
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Update a student
 * @route   PUT /api/v1/students/:id
 * @access  Public
 */
exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: student,
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `${field} already exists`,
      });
    }
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Delete a student
 * @route   DELETE /api/v1/students/:id
 * @access  Public
 */
exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    await Enrollment.deleteMany({ student: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Get student statistics
 * @route   GET /api/v1/students/stats/summary
 * @access  Public
 */
exports.getStudentStats = async (req, res) => {
  try {
    const total = await Student.countDocuments();
    const active = await Student.countDocuments({ isActive: true });
    const inactive = await Student.countDocuments({ isActive: false });

    const genderStats = await Student.aggregate([
      { $group: { _id: '$gender', count: { $sum: 1 } } }
    ]);

    const cityStats = await Student.aggregate([
      { $group: { _id: '$address.city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        active,
        inactive,
        genderStats,
        topCities: cityStats,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};