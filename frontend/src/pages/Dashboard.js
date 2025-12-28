import React from 'react';
import { Link } from 'react-router-dom';
import { useDashboard } from '../hooks/useAPI';
import { useAuth } from '../contexts/AuthContext';
import './Dashboard.scss';

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const { dashboard, loading, error } = useDashboard();

  if (!isAuthenticated) {
    return (
      <div className="dashboard">
        <div className="container">
          <div className="dashboard__auth-required">
            <h2>Login Required</h2>
            <p>Please login to view your progress dashboard.</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="dashboard">
        <div className="container">
          <div className="loading">
            <div className="loading__spinner"></div>
            <span className="loading__text">Loading your progress...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <div className="container">
          <div className="error">
            <div className="error__title">Failed to load dashboard</div>
            <div className="error__message">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  const { stats, recentActivity, allProgress } = dashboard || {};

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard__header">
          <h1 className="dashboard__title">
            Welcome back, {user?.profile?.firstName || user?.username}!
          </h1>
          <p className="dashboard__subtitle">
            Track your SQL learning progress and see how you're improving.
          </p>
        </div>

        {/* Stats Overview */}
        <div className="dashboard__stats">
          <div className="dashboard__stat-card">
            <div className="dashboard__stat-number">{stats?.completedAssignments || 0}</div>
            <div className="dashboard__stat-label">Completed</div>
          </div>
          <div className="dashboard__stat-card">
            <div className="dashboard__stat-number">{stats?.totalAssignments || 0}</div>
            <div className="dashboard__stat-label">Total Assignments</div>
          </div>
          <div className="dashboard__stat-card">
            <div className="dashboard__stat-number">{stats?.completionRate || 0}%</div>
            <div className="dashboard__stat-label">Completion Rate</div>
          </div>
          <div className="dashboard__stat-card">
            <div className="dashboard__stat-number">{stats?.totalQueries || 0}</div>
            <div className="dashboard__stat-label">Queries Executed</div>
          </div>
        </div>

        <div className="dashboard__content">
          {/* Recent Activity */}
          <div className="dashboard__section">
            <div className="card">
              <div className="card__header">
                <h3 className="card__title">Recent Activity</h3>
              </div>
              <div className="card__body">
                {recentActivity && recentActivity.length > 0 ? (
                  <div className="dashboard__activity-list">
                    {recentActivity.map((activity, index) => (
                      <div key={index} className="dashboard__activity-item">
                        <div className="dashboard__activity-info">
                          <div className="dashboard__activity-title">
                            {activity.assignmentTitle}
                          </div>
                          <div className="dashboard__activity-meta">
                            {activity.attemptCount} attempts • {' '}
                            {new Date(activity.lastAttempt).toLocaleDateString()}
                          </div>
                        </div>
                        <div className={`dashboard__activity-status ${
                          activity.isCompleted ? 'dashboard__activity-status--completed' : ''
                        }`}>
                          {activity.isCompleted ? '✅' : '⏳'}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="dashboard__empty">
                    <p>No activity yet. Start with your first assignment!</p>
                    <Link to="/" className="btn btn--primary">
                      Browse Assignments
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* All Progress */}
          <div className="dashboard__section">
            <div className="card">
              <div className="card__header">
                <h3 className="card__title">All Assignments Progress</h3>
              </div>
              <div className="card__body">
                {allProgress && allProgress.length > 0 ? (
                  <div className="dashboard__progress-list">
                    {allProgress.map((progress, index) => (
                      <div key={index} className="dashboard__progress-item">
                        <div className="dashboard__progress-info">
                          <div className="dashboard__progress-title">
                            {progress.assignmentTitle}
                          </div>
                          <div className="dashboard__progress-meta">
                            <span className={`dashboard__difficulty dashboard__difficulty--${
                              progress.difficulty?.toLowerCase()
                            }`}>
                              {progress.difficulty}
                            </span>
                            <span className="dashboard__progress-attempts">
                              {progress.attemptCount} attempts
                            </span>
                            <span className="dashboard__progress-queries">
                              {progress.queryHistory} queries
                            </span>
                          </div>
                        </div>
                        <div className="dashboard__progress-actions">
                          <Link 
                            to={`/assignment/${progress.assignmentId}`}
                            className="btn btn--secondary btn--small"
                          >
                            {progress.isCompleted ? 'Review' : 'Continue'}
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="dashboard__empty">
                    <p>You haven't started any assignments yet.</p>
                    <Link to="/" className="btn btn--primary">
                      Start Learning
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;