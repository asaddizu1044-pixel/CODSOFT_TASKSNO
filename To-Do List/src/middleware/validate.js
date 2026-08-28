const validateUser = (req, res, next) => {
  const { name, email, password } = req.body;

  // Name validation
  if (!name || name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: [
        {
          field: "name",
          message: "Name is required (min 2 characters)",
        },
      ],
    });
  }

  // Email validation
  if (
    !email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: [
        {
          field: "email",
          message: "Valid email is required",
        },
      ],
    });
  }

  // Password validation
  if (!password || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: [
        {
          field: "password",
          message: "Password must be at least 6 characters",
        },
      ],
    });
  }

  next();
};


const validateTask = (req, res, next) => {
  const { title } = req.body;

  // Task title validation
  if (!title || title.trim().length < 3) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: [
        {
          field: "title",
          message: "Title is required (min 3 characters)",
        },
      ],
    });
  }

  next();
};


module.exports = {
  validateUser,
  validateTask,
};