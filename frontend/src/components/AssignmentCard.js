import React from 'react';
import { Link } from 'react-router-dom';
import './AssignmentCard.scss';

const AssignmentCard = ({ assignment }) => {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'success';
      case 'medium':
        return 'warning';
      case 'hard':
        return 'error';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="assignment-card">
      <div className="assignment-card__header">
        <h3 className="assignment-card__title">{assignment.title}</h3>
        <span className={`assignment-card__difficulty assignment-card__difficulty--${getDifficultyColor(assignment.description)}`}>
          {assignment.description}
        </span>
      </div>
      
      <div className="assignment-card__body">
        <p className="assignment-card__question">
          {assignment.question.length > 150 
            ? `${assignment.question.substring(0, 150)}...` 
            : assignment.question
          }
        </p>
      </div>
      
      <div className="assignment-card__footer">
        <Link 
          to={`/assignment/${assignment._id}`} 
          className="btn btn--primary assignment-card__button"
        >
          Start Assignment
        </Link>
      </div>
    </div>
  );
};

export default AssignmentCard;