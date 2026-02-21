import React from 'react';
import { Handle, Position } from 'reactflow';
import { Filter } from '../types';
import styles from './TableNode.module.css';

interface TableNodeProps {
  data: {
    tableName: string;
    selectedColumns: string[];
    filters: Filter[];
    onAddFilter: () => void;
    onRemove: () => void;
    readonly: boolean;
  };
}

const TableNode: React.FC<TableNodeProps> = ({ data }) => {
  const { tableName, selectedColumns, filters, onAddFilter, onRemove, readonly } = data;

  const handleAddFilter = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    console.log('Add filter clicked for table:', tableName);
    onAddFilter();
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    console.log('Remove clicked for table:', tableName);
    if (window.confirm(`Remove table "${tableName}"?`)) {
      onRemove();
    }
  };

  return (
    <div className={styles.tableNode}>
      <Handle type="target" position={Position.Left} className={styles.handle} />
      
      <div className={styles.tableHeader}>
        <span className={styles.tableName}>{tableName}</span>
        <div className={styles.tableActions}>
          {!readonly && (
            <>
              <button
                className={`${styles.addFilterButton} nodrag`}
                onClick={handleAddFilter}
                title="Add filter"
              >
                🔍
              </button>
              <button
                className={`${styles.removeButton} nodrag`}
                onClick={handleRemove}
                title="Remove table"
              >
                ✕
              </button>
            </>
          )}
        </div>
      </div>

      <div className={styles.tableColumns}>
        {selectedColumns.length > 0 ? (
          selectedColumns.map((col) => (
            <div key={col} className={styles.columnItem}>
              {col}
            </div>
          ))
        ) : (
          <div className={styles.noColumns}>No columns selected</div>
        )}
      </div>

      {filters.length > 0 && (
        <div className={styles.filtersSection}>
          <div className={styles.filtersHeader}>Filters:</div>
          {filters.map((filter) => (
            <div key={filter.id} className={styles.filterItem}>
              <span className={styles.filterColumn}>{filter.column}</span>
              <span className={styles.filterOperator}>{filter.operator}</span>
              <span className={styles.filterValue}>
                {Array.isArray(filter.value) ? filter.value.join(', ') : filter.value}
              </span>
            </div>
          ))}
        </div>
      )}

      <Handle type="source" position={Position.Right} className={styles.handle} />
    </div>
  );
};

export default TableNode;
