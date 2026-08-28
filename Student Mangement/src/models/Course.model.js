const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    courseCode: {
      type: String,
      required: [true, "Course code is required"],
      unique: true,
      uppercase: true,
      trim: true,
      match: [
        /^[A-Z]{2,4}[0-9]{3}$/,
        "Course code must be like CS101, MATH201",
      ],
    },

    courseName: {
      type: String,
      required: [true, "Course name is required"],
      trim: true,
      minlength: [3, "Course name must be at least 3 characters"],
      maxlength: [100, "Course name cannot exceed 100 characters"],
    },

    description: {
      type: String,
      required: [true, "Course description is required"],
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },

    credits: {
      type: Number,
      required: [true, "Credits are required"],
      min: [1, "Credits must be at least 1"],
      max: [6, "Credits cannot exceed 6"],
    },

    instructor: {
      type: String,
      required: [true, "Instructor name is required"],
      trim: true,
    },

    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
      enum: [
        "Computer Science",
        "Mathematics",
        "Physics",
        "Chemistry",
        "Biology",
        "English",
        "History",
        "Other",
      ],
    },

    semester: {
      type: String,
      required: [true, "Semester is required"],
      enum: ["Fall", "Spring", "Summer"],
    },

    year: {
      type: Number,
      required: [true, "Year is required"],
      min: [2000, "Year must be 2000 or later"],
      max: [2030, "Year cannot exceed 2030"],
    },

    capacity: {
      type: Number,
      required: [true, "Capacity is required"],
      min: [1, "Capacity must be at least 1"],
      max: [200, "Capacity cannot exceed 200"],
    },

    enrolledStudents: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Student",
        },
      ],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

courseSchema.index({
  courseCode: "text",
  courseName: "text",
  instructor: "text",
});

courseSchema.virtual("availableSeats").get(function () {
  const enrolledCount = Array.isArray(this.enrolledStudents)
    ? this.enrolledStudents.length
    : 0;

  return Math.max(0, this.capacity - enrolledCount);
});


courseSchema.set("toJSON", {
  virtuals: true,
});

courseSchema.set("toObject", {
  virtuals: true,
});

module.exports = mongoose.model("Course", courseSchema);