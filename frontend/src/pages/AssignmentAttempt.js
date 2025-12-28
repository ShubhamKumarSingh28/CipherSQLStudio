import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAssignment, useQueryExecution, useUserProgress } from '../hooks/useAPI';
import { queryAPI } from '../utils/api';
import SQLEditor from '../components/SQLEditor';
import QueryResults from '../components/QueryResults';
import SampleDataViewer from '../components/SampleDataViewer';
import HintPanel from '../components/HintPanel';
import './AssignmentAttempt.scss';

const AssignmentAttempt = () => {
  const { id } = useParams();
  const { assignment, loading: assignmentLoading, error: assignmentError } = useAssignment(id);
  const { result, loading: queryLoading, error: queryError, executeQuery, clearResult } = useQueryExecution();
  const { progress, saveProgress } = useUserProgress(id);
  
  const [sqlQuery, setSqlQuery] = useState('');
  const [sampleDataSetup, setSampleDataSetup] = useState(false);
  const [setupError, setSetupError] = useState(null);

  // Load saved progress
  useEffect(() => {
    if (progress?.sqlQuery) {
      setSqlQuery(progress.sqlQuery);
    }
  }, [progress]);

  // Setup sample data when assignment loads
  const setupSampleData = useCallback(async () => {
    if (!assignment?.sampleTables || sampleDataSetup) return;
    
    try {
      setSetupError(null);
      await queryAPI.setupSampleData({
        assignmentId: id,
        sampleTables: assignment.sampleTables
      });
      setSampleDataSetup(true);
    } catch (error) {
      console.error('Failed to setup sample data:', error);
      setSetupError('Failed to setup sample data. Please refresh the page.');
    }
  }, [assignment, id, sampleDataSetup]);

  useEffect(() => {
    setupSampleData();
  }, [setupSampleData]);

  const handleQueryChange = (newQuery) => {
    setSqlQuery(newQuery);
  };

  const handleExecuteQuery = async () => {
    if (!sqlQuery.trim()) return;
    
    try {
      clearResult();
      const result = await executeQuery(sqlQuery, id);
      
      // Save progress with execution details and query result for completion checking
      await saveProgress(sqlQuery, true, null, result?.executionTime, result);
    } catch (error) {
      console.error('Query execution failed:', error);
      
      // Save failed attempt
      await saveProgress(sqlQuery, false, error.message, null, null);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'success';
      case 'medium': return 'warning';
      case 'hard': return 'error';
      default: return 'secondary';
    }
  };

  if (assignmentLoading) {
    return (
      <div className="assignment-attempt">
        <div className="container">
          <div className="loading">
            <div className="loading__spinner"></div>
            <span className="loading__text">Loading assignment...</span>
          </div>
        </div>
      </div>
    );
  }

  if (assignmentError || !assignment) {
    return (
      <div className="assignment-attempt">
        <div className="container">
          <div className="error">
            <div className="error__title">Failed to load assignment</div>
            <div className="error__message">
              {assignmentError || 'Assignment not found'}
            </div>
            <Link to="/" className="btn btn--primary mt-md">
              Back to Assignments
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="assignment-attempt">
      <div className="container">
        {/* Header */}
        <div className="assignment-attempt__header">
          <div className="assignment-attempt__breadcrumb">
            <Link to="/" className="assignment-attempt__breadcrumb-link">
              Assignments
            </Link>
            <span className="assignment-attempt__breadcrumb-separator">›</span>
            <span className="assignment-attempt__breadcrumb-current">
              {assignment.title}
            </span>
          </div>
          
          <div className="assignment-attempt__title-section">
            <h1 className="assignment-attempt__title">{assignment.title}</h1>
            <span className={`assignment-attempt__difficulty assignment-attempt__difficulty--${getDifficultyColor(assignment.description)}`}>
              {assignment.description}
            </span>
          </div>
        </div>

        {/* Setup Error */}
        {setupError && (
          <div className="error mb-lg">
            <div className="error__title">Setup Error</div>
            <div className="error__message">{setupError}</div>
            <button className="btn btn--primary mt-sm" onClick={setupSampleData}>
              Retry Setup
            </button>
          </div>
        )}

        {/* Main Content */}
        <div className="assignment-attempt__content">
          {/* Left Column */}
          <div className="assignment-attempt__left">
            {/* Question Panel */}
            <div className="assignment-attempt__question">
              <div className="card">
                <div className="card__header">
                  <h2 className="card__title">Assignment Question</h2>
                </div>
                <div className="card__body">
                  <div className="assignment-attempt__question-text">
                    {assignment.question}
                  </div>
                </div>
              </div>
            </div>

            {/* Sample Data Viewer */}
            <div className="assignment-attempt__sample-data">
              <SampleDataViewer sampleTables={assignment.sampleTables} />
            </div>

            {/* Hint Panel */}
            <div className="assignment-attempt__hints">
              <HintPanel 
                question={assignment.question}
                userQuery={sqlQuery}
                errorMessage={queryError}
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="assignment-attempt__right">
            {/* SQL Editor */}
            <div className="assignment-attempt__editor">
              <SQLEditor
                value={sqlQuery}
                onChange={handleQueryChange}
                onExecute={handleExecuteQuery}
                loading={queryLoading}
                height="350px"
              />
            </div>

            {/* Query Results */}
            <div className="assignment-attempt__results">
              <QueryResults 
                result={result}
                error={queryError}
              />
            </div>

            {/* Progress Info */}
            {progress && (
              <div className="assignment-attempt__progress">
                <div className="card">
                  <div className="card__body">
                    <div className="assignment-attempt__progress-info">
                      <span className="assignment-attempt__progress-label">
                        Attempts: {progress.attemptCount || 0}
                      </span>
                      {progress.lastAttempt && (
                        <span className="assignment-attempt__progress-label">
                          Last attempt: {new Date(progress.lastAttempt).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentAttempt;