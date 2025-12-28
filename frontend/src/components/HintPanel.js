import React, { useState } from 'react';
import { useHints } from '../hooks/useAPI';
import './HintPanel.scss';

const HintPanel = ({ question, userQuery, errorMessage }) => {
  const { hint, loading, error, getHint, clearHint } = useHints();
  const [isExpanded, setIsExpanded] = useState(false);

  const handleGetHint = async () => {
    try {
      await getHint(question, userQuery, errorMessage);
      setIsExpanded(true);
    } catch (err) {
      console.error('Failed to get hint:', err);
    }
  };

  const handleClearHint = () => {
    clearHint();
    setIsExpanded(false);
  };

  return (
    <div className="hint-panel">
      <div className="hint-panel__header">
        <h3 className="hint-panel__title">Need Help?</h3>
        <div className="hint-panel__actions">
          {hint && (
            <button
              className="btn btn--secondary btn--small"
              onClick={handleClearHint}
            >
              Clear
            </button>
          )}
          <button
            className="btn btn--primary btn--small"
            onClick={handleGetHint}
            disabled={loading || !question}
          >
            {loading ? (
              <>
                <span className="hint-panel__spinner"></span>
                Getting Hint...
              </>
            ) : (
              'Get Hint'
            )}
          </button>
        </div>
      </div>

      {(hint || error || loading) && (
        <div className={`hint-panel__content ${isExpanded ? 'hint-panel__content--expanded' : ''}`}>
          {loading && (
            <div className="hint-panel__loading">
              <div className="hint-panel__spinner"></div>
              <span>Generating helpful hint...</span>
            </div>
          )}

          {error && (
            <div className="hint-panel__error">
              <div className="hint-panel__error-title">Unable to generate hint</div>
              <div className="hint-panel__error-message">{error}</div>
            </div>
          )}

          {hint && (
            <div className="hint-panel__hint">
              <div className="hint-panel__hint-content">
                {hint}
              </div>
              <div className="hint-panel__hint-footer">
                <small className="hint-panel__disclaimer">
                  This is a hint to guide your thinking. Try to solve it yourself first!
                </small>
              </div>
            </div>
          )}
        </div>
      )}

      {!hint && !error && !loading && (
        <div className="hint-panel__placeholder">
          <p className="hint-panel__placeholder-text">
            Stuck on this SQL problem? Click "Get Hint" for guidance that will help you think through the solution without giving it away.
          </p>
        </div>
      )}
    </div>
  );
};

export default HintPanel;