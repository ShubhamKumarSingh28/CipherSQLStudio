const { UserProgress } = require('../models/Assignment');
const { Assignment } = require('../models/Assignment');

// Get user dashboard with overall progress
const getUserDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get all user progress
    const userProgress = await UserProgress.find({ userId }).populate('assignmentId');
    
    // Get total assignments count
    const totalAssignments = await Assignment.countDocuments();
    
    // Calculate stats
    const completedAssignments = userProgress.filter(p => p.isCompleted).length;
    const totalAttempts = userProgress.reduce((sum, p) => sum + p.attemptCount, 0);
    const totalQueries = userProgress.reduce((sum, p) => sum + (p.queryHistory?.length || 0), 0);
    
    // Recent activity (last 5 attempts)
    const recentActivity = userProgress
      .sort((a, b) => new Date(b.lastAttempt) - new Date(a.lastAttempt))
      .slice(0, 5)
      .map(p => ({
        assignmentTitle: p.assignmentId?.title,
        lastAttempt: p.lastAttempt,
        attemptCount: p.attemptCount,
        isCompleted: p.isCompleted
      }));

    res.json({
      success: true,
      data: {
        stats: {
          totalAssignments,
          completedAssignments,
          totalAttempts,
          totalQueries,
          completionRate: totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0
        },
        recentActivity,
        allProgress: userProgress.map(p => ({
          assignmentId: p.assignmentId?._id,
          assignmentTitle: p.assignmentId?.title,
          difficulty: p.assignmentId?.description,
          attemptCount: p.attemptCount,
          lastAttempt: p.lastAttempt,
          isCompleted: p.isCompleted,
          queryHistory: p.queryHistory?.length || 0
        }))
      }
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard data',
      details: error.message
    });
  }
};

module.exports = {
  getUserDashboard
};