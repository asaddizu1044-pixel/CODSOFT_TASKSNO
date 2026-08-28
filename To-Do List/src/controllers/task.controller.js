const Task = require('../models/Task.model');

// Get all tasks
exports.getAllTasks = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      priority,
      category,
      search = '',
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const query = {
      user: req.user._id,
      isDeleted: false,
    };

    if (status) {
      query.status = status;
    }

    if (priority) {
      query.priority = priority;
    }

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        {
          title: {
            $regex: search,
            $options: 'i',
          },
        },
        {
          description: {
            $regex: search,
            $options: 'i',
          },
        },
      ];
    }

    const sort = {};

    sort[sortBy] =
      sortOrder === 'desc' ? -1 : 1;

    const pageNum = Math.max(
      parseInt(page, 10) || 1,
      1
    );

    const limitNum = Math.min(
      Math.max(
        parseInt(limit, 10) || 10,
        1
      ),
      100
    );

    const skip =
      (pageNum - 1) * limitNum;

    const tasks = await Task.find(query)
      .sort(sort)
      .limit(limitNum)
      .skip(skip);

    const total =
      await Task.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Tasks retrieved successfully',
      data: tasks,

      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages:
          Math.ceil(total / limitNum),

        hasNext:
          pageNum * limitNum < total,

        hasPrev:
          pageNum > 1,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get task by ID
exports.getTaskById = async (
  req,
  res
) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
      isDeleted: false,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task retrieved successfully',
      data: task,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Create task
exports.createTask = async (
  req,
  res
) => {
  try {
    const taskData = {
      ...req.body,
      user: req.user._id,
    };

    const task =
      await Task.create(taskData);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Update task
exports.updateTask = async (
  req,
  res
) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
      isDeleted: false,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Don't allow changing task owner
    delete req.body.user;
    delete req.body.isDeleted;

    Object.assign(task, req.body);

    const updatedTask =
      await task.save();

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete task
exports.deleteTask = async (
  req,
  res
) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
      isDeleted: false,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    task.isDeleted = true;

    await task.save();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Toggle status
exports.toggleStatus = async (
  req,
  res
) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
      isDeleted: false,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    if (task.status === 'completed') {
      task.status = 'pending';
      task.completedAt = null;
    } else {
      task.status = 'completed';
      task.completedAt = new Date();
    }

    await task.save();

    res.status(200).json({
      success: true,
      message: `Task marked as ${task.status}`,
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get statistics
exports.getStats = async (
  req,
  res
) => {
  try {
    const baseQuery = {
      user: req.user._id,
      isDeleted: false,
    };

    const total =
      await Task.countDocuments(
        baseQuery
      );

    const completed =
      await Task.countDocuments({
        ...baseQuery,
        status: 'completed',
      });

    const pending =
      await Task.countDocuments({
        ...baseQuery,
        status: 'pending',
      });

    const byPriority =
      await Task.aggregate([
        {
          $match: baseQuery,
        },
        {
          $group: {
            _id: '$priority',
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]);

    const byCategory =
      await Task.aggregate([
        {
          $match: baseQuery,
        },
        {
          $group: {
            _id: '$category',
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            count: -1,
          },
        },
      ]);

    const overdue =
      await Task.countDocuments({
        ...baseQuery,
        status: 'pending',
        dueDate: {
          $lt: new Date(),
        },
      });

    const recent =
      await Task.find(baseQuery)
        .sort({
          createdAt: -1,
        })
        .limit(5)
        .select(
          'title status priority dueDate'
        );

    res.status(200).json({
      success: true,

      data: {
        total,
        completed,
        pending,
        overdue,

        completionRate:
          total > 0
            ? (
                (completed / total) *
                100
              ).toFixed(1)
            : 0,

        byPriority,
        byCategory,
        recent,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};