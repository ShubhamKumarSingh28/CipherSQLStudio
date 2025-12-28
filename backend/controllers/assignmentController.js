const { Assignment, UserProgress } = require('../models/Assignment');
const { optionalAuth } = require('../middleware/auth');

// Get all assignments
const getAllAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find({}, {
      title: 1,
      description: 1,
      question: 1,
      _id: 1
    }).sort({ createdAt: 1 });

    res.json({
      success: true,
      data: assignments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch assignments',
      details: error.message
    });
  }
};

// Get specific assignment with sample data
const getAssignmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findById(id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }

    res.json({
      success: true,
      data: assignment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch assignment',
      details: error.message
    });
  }
};

// Save user progress
const saveProgress = async (req, res) => {
  try {
    const { assignmentId, sqlQuery, success = false, error = null, executionTime = null, queryResult = null } = req.body;
    const userId = req.user ? req.user._id : null;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required to save progress'
      });
    }

    // Get assignment to check expected output
    const assignment = await Assignment.findById(assignmentId);
    let isCompleted = false;
    
    // Check if query result matches expected output
    if (success && queryResult && assignment?.expectedOutput) {
      isCompleted = checkQueryCompletion(queryResult, assignment.expectedOutput);
    }

    let progress = await UserProgress.findOne({ userId, assignmentId });

    if (progress) {
      progress.sqlQuery = sqlQuery;
      progress.lastAttempt = new Date();
      progress.attemptCount += 1;
      
      // Mark as completed if this attempt is correct
      if (isCompleted) {
        progress.isCompleted = true;
      }
      
      // Add to query history
      progress.queryHistory.push({
        query: sqlQuery,
        success,
        error,
        executionTime,
        isCorrect: isCompleted
      });
      
      // Update best time if successful
      if (success && executionTime && (!progress.bestTime || parseInt(executionTime) < parseInt(progress.bestTime))) {
        progress.bestTime = executionTime;
      }
      
    } else {
      progress = new UserProgress({
        userId,
        assignmentId,
        sqlQuery,
        attemptCount: 1,
        isCompleted,
        queryHistory: [{
          query: sqlQuery,
          success,
          error,
          executionTime,
          isCorrect: isCompleted
        }]
      });
    }

    await progress.save();

    res.json({
      success: true,
      message: isCompleted ? 'Assignment completed!' : 'Progress saved successfully',
      data: {
        ...progress.toObject(),
        isCompleted
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to save progress',
      details: error.message
    });
  }
};

// Helper function to check if query result matches expected output
const checkQueryCompletion = (queryResult, expectedOutput) => {
  try {
    const { rows } = queryResult;
    const { type, value } = expectedOutput;
    
    switch (type) {
      case 'table':
        // Compare table results (simplified - checks row count and basic structure)
        return rows && Array.isArray(value) && rows.length === value.length;
        
      case 'count':
        // Check if single number result matches
        return rows && rows.length === 1 && Object.values(rows[0])[0] == value;
        
      case 'single_value':
        // Check if single value matches
        return rows && rows.length === 1 && Object.values(rows[0])[0] == value;
        
      default:
        // For now, just check if query executed successfully
        return rows && rows.length > 0;
    }
  } catch (error) {
    console.error('Error checking completion:', error);
    return false;
  }
};

// Get user progress for an assignment
const getUserProgress = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const userId = req.user ? req.user._id : null;

    if (!userId) {
      return res.json({
        success: true,
        data: null,
        message: 'Login to track progress'
      });
    }

    const progress = await UserProgress.findOne({ userId, assignmentId });

    res.json({
      success: true,
      data: progress || null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch progress',
      details: error.message
    });
  }
};

module.exports = {
  getAllAssignments,
  getAssignmentById,
  saveProgress,
  getUserProgress
};