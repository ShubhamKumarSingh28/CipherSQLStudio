const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    enum: ['Easy', 'Medium', 'Hard']
  },
  question: {
    type: String,
    required: true
  },
  sampleTables: [{
    tableName: {
      type: String,
      required: true
    },
    columns: [{
      columnName: {
        type: String,
        required: true
      },
      dataType: {
        type: String,
        required: true
      }
    }],
    rows: [{
      type: mongoose.Schema.Types.Mixed
    }]
  }],
  expectedOutput: {
    type: {
      type: String,
      enum: ['table', 'single_value', 'column', 'count'],
      required: true
    },
    value: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

const userProgressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true
  },
  sqlQuery: {
    type: String,
    default: ''
  },
  queryHistory: [{
    query: String,
    timestamp: { type: Date, default: Date.now },
    success: Boolean,
    error: String,
    executionTime: String
  }],
  lastAttempt: {
    type: Date,
    default: Date.now
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  attemptCount: {
    type: Number,
    default: 0
  },
  bestTime: String,
  hintsUsed: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

const Assignment = mongoose.model('Assignment', assignmentSchema);
const UserProgress = mongoose.model('UserProgress', userProgressSchema);

module.exports = {
  Assignment,
  UserProgress
};