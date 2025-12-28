import React from 'react';
import { useAssignments } from '../hooks/useAPI';
import AssignmentCard from '../components/AssignmentCard';
import './AssignmentList.scss';

const AssignmentList = () => {
  const { assignments, loading, error, refetch } = useAssignments();

  if (loading) {
    return (
      <div className="assignment-list">
        <div className="container">
          <div className="assignment-list__header">
            <h1 className="assignment-list__title">SQL Assignments</h1>
            <p className="assignment-list__subtitle">
              Practice your SQL skills with interactive assignments
            </p>
          </div>
          <div className="loading">
            <div className="loading__spinner"></div>
            <span className="loading__text">Loading assignments...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="assignment-list">
        <div className="container">
          <div className="assignment-list__header">
            <h1 className="assignment-list__title">SQL Assignments</h1>
          </div>
          <div className="error">
            <div className="error__title">Failed to load assignments</div>
            <div className="error__message">{error}</div>
            <button className="btn btn--primary mt-md" onClick={refetch}>
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!assignments || assignments.length === 0) {
    return (
      <div className="assignment-list">
        <div className="container">
          <div className="assignment-list__header">
            <h1 className="assignment-list__title">SQL Assignments</h1>
            <p className="assignment-list__subtitle">
              Practice your SQL skills with interactive assignments
            </p>
          </div>
          <div className="assignment-list__empty">
            <div className="assignment-list__empty-icon">No assignments</div>
            <h3 className="assignment-list__empty-title">No assignments available</h3>
            <p className="assignment-list__empty-text">
              Check back later for new SQL challenges to practice with.
            </p>
            <button className="btn btn--primary" onClick={refetch}>
              Refresh
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="assignment-list">
      <div className="container">
        <div className="assignment-list__header">
          <h1 className="assignment-list__title">SQL Assignments</h1>
          <p className="assignment-list__subtitle">
            Practice your SQL skills with interactive assignments. Choose a difficulty level and start coding!
          </p>
        </div>

        <div className="assignment-list__stats">
          <div className="assignment-list__stat">
            <span className="assignment-list__stat-number">{assignments.length}</span>
            <span className="assignment-list__stat-label">Total Assignments</span>
          </div>
          <div className="assignment-list__stat">
            <span className="assignment-list__stat-number">
              {assignments.filter(a => a.description === 'Easy').length}
            </span>
            <span className="assignment-list__stat-label">Easy</span>
          </div>
          <div className="assignment-list__stat">
            <span className="assignment-list__stat-number">
              {assignments.filter(a => a.description === 'Medium').length}
            </span>
            <span className="assignment-list__stat-label">Medium</span>
          </div>
          <div className="assignment-list__stat">
            <span className="assignment-list__stat-number">
              {assignments.filter(a => a.description === 'Hard').length}
            </span>
            <span className="assignment-list__stat-label">Hard</span>
          </div>
        </div>

        <div className="assignment-list__grid">
          {assignments.map((assignment) => (
            <AssignmentCard key={assignment._id} assignment={assignment} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default AssignmentList;