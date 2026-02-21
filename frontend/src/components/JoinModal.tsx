import React, { useState } from 'react';
import { Join, CanvasTable, DatabaseTable } from '../types';
import { Button } from './';
import styles from './JoinModal.module.css';

interface JoinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (join: Join) => void;
  sourceTableId: string;
  targetTableId: string;
  tables: CanvasTable[];
  allTables: DatabaseTable[];
}

const JoinModal: React.FC<JoinModalProps> = ({
  isOpen,
  onClose,
  onSave,
  sourceTableId,
  targetTableId,
  tables,
  allTables,
}) => {
  const [leftColumn, setLeftColumn] = useState('');
  const [rightColumn, setRightColumn] = useState('');
  const [joinType, setJoinType] = useState<'INNER' | 'LEFT' | 'RIGHT' | 'FULL'>('INNER');
  const [error, setError] = useState('');

  const sourceTable = tables.find((t) => t.id === sourceTableId);
  const targetTable = tables.find((t) => t.id === targetTableId);

  const sourceTableSchema = allTables.find((t) => t.name === sourceTable?.tableName);
  const targetTableSchema = allTables.find((t) => t.name === targetTable?.tableName);

  const handleSave = () => {
    // Validate required fields
    if (!leftColumn) {
      setError('Please select a column from the left table');
      return;
    }
    if (!rightColumn) {
      setError('Please select a column from the right table');
      return;
    }

    const newJoin: Join = {
      id: `join-${Date.now()}`,
      leftTableId: sourceTableId,
      leftColumn,
      rightTableId: targetTableId,
      rightColumn,
      joinType,
    };

    onSave(newJoin);
    handleClose();
  };

  const handleClose = () => {
    setLeftColumn('');
    setRightColumn('');
    setJoinType('INNER');
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={handleClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Configure Join</h2>
          <button className={styles.closeButton} onClick={handleClose}>
            ×
          </button>
        </div>

        <div className={styles.modalBody}>
          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.joinInfo}>
            <div className={styles.tableInfo}>
              <strong>{sourceTable?.tableName}</strong>
            </div>
            <div className={styles.joinArrow}>→</div>
            <div className={styles.tableInfo}>
              <strong>{targetTable?.tableName}</strong>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Join Type</label>
            <select
              className={styles.select}
              value={joinType}
              onChange={(e) => setJoinType(e.target.value as any)}
            >
              <option value="INNER">INNER JOIN</option>
              <option value="LEFT">LEFT JOIN</option>
              <option value="RIGHT">RIGHT JOIN</option>
              <option value="FULL">FULL JOIN</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>
              Left Column ({sourceTable?.tableName})
            </label>
            <select
              className={styles.select}
              value={leftColumn}
              onChange={(e) => setLeftColumn(e.target.value)}
            >
              <option value="">Select column...</option>
              {sourceTableSchema?.columns.map((col) => (
                <option key={col.name} value={col.name}>
                  {col.name} ({col.type})
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>
              Right Column ({targetTable?.tableName})
            </label>
            <select
              className={styles.select}
              value={rightColumn}
              onChange={(e) => setRightColumn(e.target.value)}
            >
              <option value="">Select column...</option>
              {targetTableSchema?.columns.map((col) => (
                <option key={col.name} value={col.name}>
                  {col.name} ({col.type})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.modalFooter}>
          <Button onClick={handleClose} variant="secondary">
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Join</Button>
        </div>
      </div>
    </div>
  );
};

export default JoinModal;
