const Enrollment = require("../models/Enrollment.model");
const Student = require("../models/Student.model");
const Course = require("../models/Course.model");

exports.createEnrollment = async (req, res) => {
  try {
    const { student, course } = req.body;

    if (!student || !course) {
      return res.status(400).json({
        success: false,
        message: "Student and course are required",
      });
    }
    const studentExists = await Student.findById(student);

    if (!studentExists) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }
    const courseExists = await Course.findById(course);

    if (!courseExists) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }
    if (!courseExists.isActive) {
      return res.status(400).json({
        success: false,
        message: "This course is not active",
      });
    }


    const existingEnrollment = await Enrollment.findOne({
      student,
      course,
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: "Student already enrolled in this course",
      });
    }


    const enrolledCount = Array.isArray(courseExists.enrolledStudents)
      ? courseExists.enrolledStudents.length
      : 0;

    const availableSeats = courseExists.capacity - enrolledCount;


    if (availableSeats <= 0) {
      return res.status(400).json({
        success: false,
        message: "Course is full. Available seats: 0",
      });
    }


    const enrollment = await Enrollment.create({
      student,
      course,
    });

    await Student.findByIdAndUpdate(student, {
      $addToSet: {
        enrolledCourses: course,
      },
    });


    await Course.findByIdAndUpdate(course, {
      $addToSet: {
        enrolledStudents: student,
      },
    });


    res.status(201).json({
      success: true,
      message: "Student enrolled successfully",
      data: enrollment,
    });
  } catch (error) {
    console.error("Create Enrollment Error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Duplicate enrollment not allowed",
      });
    }

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getAllEnrollments = async (req, res) => {
  try {
    const {
      student,
      course,
      status,
      grade,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    if (student) query.student = student;
    if (course) query.course = course;
    if (status) query.status = status;
    if (grade) query.grade = grade;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.max(parseInt(limit, 10) || 10, 1);

    const skip = (pageNum - 1) * limitNum;

    const enrollments = await Enrollment.find(query)
      .populate("student", "firstName lastName email phone")
      .populate("course", "courseCode courseName credits instructor")
      .limit(limitNum)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Enrollment.countDocuments(query);

    res.status(200).json({
      success: true,
      message: "Enrollments retrieved successfully",
      data: enrollments,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get All Enrollments Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getEnrollmentById = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id)
      .populate("student", "firstName lastName email phone")
      .populate("course", "courseCode courseName credits instructor");

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Enrollment retrieved successfully",
      data: enrollment,
    });
  } catch (error) {
    console.error("Get Enrollment By ID Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.updateEnrollment = async (req, res) => {
  try {
    const { grade, marks, status } = req.body;

    const enrollment = await Enrollment.findByIdAndUpdate(
      req.params.id,
      {
        grade,
        marks,
        status,
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("student", "firstName lastName email")
      .populate("course", "courseCode courseName");

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Enrollment updated successfully",
      data: enrollment,
    });
  } catch (error) {
    console.error("Update Enrollment Error:", error);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
exports.deleteEnrollment = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }


    await Student.findByIdAndUpdate(enrollment.student, {
      $pull: {
        enrolledCourses: enrollment.course,
      },
    });

    await Course.findByIdAndUpdate(enrollment.course, {
      $pull: {
        enrolledStudents: enrollment.student,
      },
    });


    await enrollment.deleteOne();

    res.status(200).json({
      success: true,
      message: "Enrollment deleted successfully",
    });
  } catch (error) {
    console.error("Delete Enrollment Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getStudentEnrollmentStats = async (req, res) => {
  try {
    const { studentId } = req.params;

    const studentExists = await Student.findById(studentId);

    if (!studentExists) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const total = await Enrollment.countDocuments({
      student: studentId,
    });

    const active = await Enrollment.countDocuments({
      student: studentId,
      status: "active",
    });

    const completed = await Enrollment.countDocuments({
      student: studentId,
      status: "completed",
    });

    const dropped = await Enrollment.countDocuments({
      student: studentId,
      status: "dropped",
    });

    const enrollments = await Enrollment.find({
      student: studentId,
      status: "completed",
      grade: {
        $in: [
          "A+",
          "A",
          "A-",
          "B+",
          "B",
          "B-",
          "C+",
          "C",
          "C-",
          "D",
          "F",
        ],
      },
    }).populate("course", "credits");

    let totalCredits = 0;
    let totalPoints = 0;

    const gradePoints = {
      "A+": 10,
      A: 9,
      "A-": 8,
      "B+": 7,
      B: 6,
      "B-": 5,
      "C+": 4,
      C: 3,
      "C-": 2,
      D: 1,
      F: 0,
    };

    enrollments.forEach((enrollment) => {
      if (enrollment.course) {
        const credits = Number(enrollment.course.credits) || 0;
        const points = gradePoints[enrollment.grade] ?? 0;

        totalCredits += credits;
        totalPoints += points * credits;
      }
    });

    const gpa =
      totalCredits > 0
        ? Number((totalPoints / totalCredits).toFixed(2))
        : 0;

    res.status(200).json({
      success: true,
      data: {
        totalEnrollments: total,
        active,
        completed,
        dropped,
        gpa,
        totalCredits,
      },
    });
  } catch (error) {
    console.error("Get Student Enrollment Stats Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};