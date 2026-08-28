const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },

    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },

    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },

    category: {
      type: String,
      enum: [
        'work',
        'personal',
        'shopping',
        'health',
        'education',
        'other',
      ],
      default: 'other',
    },

    dueDate: {
      type: Date,
    },

    completedAt: {
      type: Date,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
taskSchema.index({ user: 1, status: 1 });
taskSchema.index({ user: 1, priority: 1 });
taskSchema.index({ user: 1, dueDate: 1 });

// Save middleware
// IMPORTANT: no next()
taskSchema.pre('save', async function () {
  if (this.status === 'completed' && !this.completedAt) {
    this.completedAt = new Date();
  }

  if (this.status === 'pending') {
    this.completedAt = null;
  }
});

// Virtual: isOverdue
taskSchema.virtual('isOverdue').get(function () {
  if (this.status === 'completed' || !this.dueDate) {
    return false;
  }

  return new Date() > new Date(this.dueDate);
});

// Virtual: daysUntilDue
taskSchema.virtual('daysUntilDue').get(function () {
  if (!this.dueDate) {
    return null;
  }

  const diff = new Date(this.dueDate) - new Date();

  return Math.ceil(
    diff / (1000 * 60 * 60 * 24)
  );
});

// Include virtual fields in JSON
taskSchema.set('toJSON', {
  virtuals: true,
});

taskSchema.set('toObject', {
  virtuals: true,
});

module.exports = mongoose.model('Task', taskSchema);