import React, { useState } from 'react';
import { Filter, CanvasTable, DatabaseTable } from '../types';
import { Button } from './';
import styles from './FilterModal.module.css';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (filter: Filter) => void;
  tableId: string;
  tables: CanvasTable[];
  allTables: DatabaseTable[];
}

const FilterModal: React.FC<FilterModalProps> = ({
  isOpen,
  onClose,
  onSave,
  tableId,
  tables,
  allTables,
}) => {
  const [column, setColumn] = useState('');
  const [operator, setOperator] = useState<Filter['operator']>('eq');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const table = tables.find((t) => t.id === tableId);
  const tableSchema = allTables.find((t) => t.name === table?.tableName);

  const handleSave = () => {
    // Validate required fields
    if (!column) {
      setError('Please select a column');
      return;
    }
    if (!value || value.trim() === '') {
      setError('Please enter a filter value');
      return;
    }

    // Parse value based on operator
    let parsedValue: string | number | string[] = value;
    
    if (operator === 'in') {
      // Split comma-separated values for IN operator
      parsedValue = value.split(',').map((v) => v.trim());
    } else if (['gt', 'lt', 'gte', 'lte'].includes(operator)) {
      // Try to parse as number for numeric operators
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        parsedValue = numValue;
      }
    }

    const newFilter: Filter = {
      id: `filter-${Date.now()}`,
      tableId,
      column,
      operator,
      value: parsedValue,
    };

    onSave(newFilter);
    handleClose();
  };

  const handleClose = () => {
    setColumn('');
    setOperator('eq');
    setValue('');
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={handleClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Add Filter</h2>
          <button className={styles.closeButton} onClick={handleClose}>
            ×
          </button>
        </div>

        <div className={styles.modalBody}>
          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.tableInfo}>
            <strong>Table:</strong> {table?.tableName}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Column</label>
            <select
              className={styles.select}
              value={column}
              onChange={(e) => setColumn(e.target.value)}
            >
              <option value="">Select column...</option>
              {tableSchema?.columns.map((col) => (
                <option key={col.name} value={col.name}>
                  {col.name} ({col.type})
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Operator</label>
            <select
              className={styles.select}
              value={operator}
              onChange={(e) => setOperator(e.target.value as Filter['operator'])}
            >
              <option value="eq">Equals (=)</option>
              <option value="ne">Not Equals (!=)</option>
              <option value="gt">Greater Than (&gt;)</option>
              <option value="lt">Less Than (&lt;)</option>
              <option value="gte">Greater Than or Equal (&gt;=)</option>
              <option value="lte">Less Than or Equal (&lt;=)</option>
              <option value="like">Like (LIKE)</option>
              <option value="in">In (IN)</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>
              Value {operator === 'in' && <span className={styles.hint}>(comma-separated)</span>}
            </label>
            <input
              type="text"
              className={styles.input}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={operator === 'in' ? 'value1, value2, value3' : 'Enter value...'}
            />
          </div>
        </div>

        <div className={styles.modalFooter}>
          <Button onClick={handleClose} variant="secondary">
            Cancel
          </Button>
          <Button onClick={handleSave}>Add Filter</Button>
        </div>
      </div>
    </div>
  );
};

export default FilterModal;
