import React from 'react';
import { QueryResult } from '../types';
import styles from './ResultsDisplay.module.css';

interface ResultsDisplayProps {
  results: QueryResult | null;
  loading: boolean;
  error: string | null;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  results,
  loading,
  error,
}) => {
  if (loading) {
    return (
      <div className={styles.resultsContainer}>
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <p className={styles.loadingText}>Executing query...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.resultsContainer}>
        <div className={styles.errorContainer}>
          <p className={styles.errorText}>Error: {error}</p>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className={styles.resultsContainer}>
        <div className={styles.emptyContainer}>
          <p className={styles.emptyText}>No results to display. Execute a query to see results.</p>
        </div>
      </div>
    );
  }

  if (results.rows.length === 0) {
    return (
      <div className={styles.resultsContainer}>
        <div className={styles.metadata}>
          <span className={styles.metadataItem}>
            <strong>Rows:</strong> 0
          </span>
          <span className={styles.metadataItem}>
            <strong>Execution Time:</strong> {results.executionTime}ms
          </span>
        </div>
        <div className={styles.emptyContainer}>
          <p className={styles.emptyText}>Query executed successfully but returned no results.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.resultsContainer}>
      <div className={styles.metadata}>
        <span className={styles.metadataItem}>
          <strong>Rows:</strong> {results.rowCount}
        </span>
        <span className={styles.metadataItem}>
          <strong>Execution Time:</strong> {results.executionTime}ms
        </span>
      </div>
      
      <div className={styles.tableWrapper}>
        <table className={styles.resultsTable}>
          <thead>
            <tr>
              {results.columns.map((column) => (
                <th key={column} className={styles.tableHeader}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {results.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className={styles.tableRow}>
                {results.columns.map((column) => (
                  <td key={`${rowIndex}-${column}`} className={styles.tableCell}>
                    {row[column] !== null && row[column] !== undefined
                      ? String(row[column])
                      : '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ResultsDisplay;
