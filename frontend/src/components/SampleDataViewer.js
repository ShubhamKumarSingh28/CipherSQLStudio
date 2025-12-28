import React, { useState } from 'react';
import './SampleDataViewer.scss';

const SampleDataViewer = ({ sampleTables = [] }) => {
  const [activeTable, setActiveTable] = useState(0);

  if (!sampleTables || sampleTables.length === 0) {
    return (
      <div className="sample-data-viewer">
        <div className="sample-data-viewer__header">
          <h3 className="sample-data-viewer__title">Sample Data</h3>
        </div>
        <div className="sample-data-viewer__content">
          <div className="sample-data-viewer__empty">
            No sample data available
          </div>
        </div>
      </div>
    );
  }

  const currentTable = sampleTables[activeTable];

  return (
    <div className="sample-data-viewer">
      <div className="sample-data-viewer__header">
        <h3 className="sample-data-viewer__title">Sample Data</h3>
        {sampleTables.length > 1 && (
          <div className="sample-data-viewer__tabs">
            {sampleTables.map((table, index) => (
              <button
                key={index}
                className={`sample-data-viewer__tab ${
                  index === activeTable ? 'sample-data-viewer__tab--active' : ''
                }`}
                onClick={() => setActiveTable(index)}
              >
                {table.tableName}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="sample-data-viewer__content">
        {currentTable && (
          <>
            <div className="sample-data-viewer__table-info">
              <h4 className="sample-data-viewer__table-name">
                {currentTable.tableName}
              </h4>
              <div className="sample-data-viewer__schema">
                <h5 className="sample-data-viewer__schema-title">Schema:</h5>
                <div className="sample-data-viewer__columns">
                  {currentTable.columns.map((column, index) => (
                    <span key={index} className="sample-data-viewer__column">
                      <span className="sample-data-viewer__column-name">
                        {column.columnName}
                      </span>
                      <span className="sample-data-viewer__column-type">
                        {column.dataType}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {currentTable.rows && currentTable.rows.length > 0 ? (
              <div className="sample-data-viewer__table-container">
                <table className="sample-data-viewer__table">
                  <thead>
                    <tr>
                      {currentTable.columns.map((column, index) => (
                        <th key={index} className="sample-data-viewer__header-cell">
                          {column.columnName}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentTable.rows.map((row, rowIndex) => (
                      <tr key={rowIndex} className="sample-data-viewer__row">
                        {currentTable.columns.map((column, colIndex) => (
                          <td key={colIndex} className="sample-data-viewer__cell">
                            {formatCellValue(row[column.columnName])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="sample-data-viewer__empty">
                No sample rows available for this table
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// Helper function to format cell values
const formatCellValue = (value) => {
  if (value === null || value === undefined) {
    return <span className="sample-data-viewer__null">NULL</span>;
  }
  
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  
  if (typeof value === 'number') {
    return value.toLocaleString();
  }
  
  return String(value);
};

export default SampleDataViewer;