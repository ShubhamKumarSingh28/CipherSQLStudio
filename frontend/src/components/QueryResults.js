import React from 'react';
import './QueryResults.scss';

const QueryResults = ({ result, error }) => {
  if (error) {
    return (
      <div className="query-results">
        <div className="query-results__header query-results__header--error">
          <h3 className="query-results__title">❌ Query Error</h3>
        </div>
        <div className="query-results__content">
          <div className="query-results__error">
            <div className="query-results__error-message">
              {error}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="query-results">
        <div className="query-results__header">
          <h3 className="query-results__title">Query Results</h3>
        </div>
        <div className="query-results__content">
          <div className="query-results__empty">
            Execute a query to see results here
          </div>
        </div>
      </div>
    );
  }

  const { rows, rowCount, executionTime } = result;

  if (!rows || rows.length === 0) {
    return (
      <div className="query-results">
        <div className="query-results__header query-results__header--success">
          <h3 className="query-results__title">✅ Query Executed Successfully</h3>
          <div className="query-results__meta">
            <span className="query-results__count">0 rows</span>
            <span className="query-results__time">{executionTime}</span>
          </div>
        </div>
        <div className="query-results__content">
          <div className="query-results__empty">
            No rows returned
          </div>
        </div>
      </div>
    );
  }

  const columns = Object.keys(rows[0]);

  return (
    <div className="query-results">
      <div className="query-results__header query-results__header--success">
        <h3 className="query-results__title">✅ Query Results</h3>
        <div className="query-results__meta">
          <span className="query-results__count">
            {rowCount} {rowCount === 1 ? 'row' : 'rows'}
          </span>
          <span className="query-results__time">{executionTime}</span>
        </div>
      </div>
      
      <div className="query-results__content">
        <div className="query-results__table-container">
          <table className="query-results__table">
            <thead>
              <tr>
                {columns.map((column, index) => (
                  <th key={index} className="query-results__header-cell">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="query-results__row">
                  {columns.map((column, colIndex) => (
                    <td key={colIndex} className="query-results__cell">
                      {formatCellValue(row[column])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Helper function to format cell values
const formatCellValue = (value) => {
  if (value === null || value === undefined) {
    return <span className="query-results__null">NULL</span>;
  }
  
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  
  if (typeof value === 'number') {
    return value.toLocaleString();
  }
  
  if (typeof value === 'string' && value.length > 100) {
    return (
      <span title={value}>
        {value.substring(0, 100)}...
      </span>
    );
  }
  
  return String(value);
};

export default QueryResults;