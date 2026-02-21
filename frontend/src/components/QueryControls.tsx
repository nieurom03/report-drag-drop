import React, { useState, useEffect } from 'react';
import { Button, Input } from './';
import { useAuth } from '../context/AuthContext';
import styles from './QueryControls.module.css';

interface QueryControlsProps {
  rowLimit: number;
  onRowLimitChange: (limit: number) => void;
  onExecute: () => void;
  onSave: () => void;
  onManagePermissions?: () => void;
  onAddJoin?: () => void;
  onAddFilter?: () => void;
  isExecuting?: boolean;
  hasSelectedTables?: boolean;
}

const QueryControls: React.FC<QueryControlsProps> = ({
  rowLimit,
  onRowLimitChange,
  onExecute,
  onSave,
  onManagePermissions,
  onAddJoin,
  onAddFilter,
  isExecuting = false,
  hasSelectedTables = false,
}) => {
  const { user } = useAuth();
  const [limitInput, setLimitInput] = useState((rowLimit || 1000).toString());

  // Update input when rowLimit prop changes
  useEffect(() => {
    setLimitInput((rowLimit || 1000).toString());
  }, [rowLimit]);

  const handleLimitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLimitInput(value);
    
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue) && numValue > 0) {
      onRowLimitChange(numValue);
    }
  };

  const canSave = user?.role === 'developer' || user?.role === 'admin';
  const isAdmin = user?.role === 'admin';

  return (
    <div className={styles.queryControls}>
      <div className={styles.controlsGroup}>
        <div className={styles.leftControls}>
          {onAddJoin && (
            <Button
              variant="secondary"
              onClick={onAddJoin}
              disabled={isExecuting || !hasSelectedTables}
              title="Add join between tables"
            >
              🔗 Add Join
            </Button>
          )}
          
          {onAddFilter && (
            <Button
              variant="secondary"
              onClick={onAddFilter}
              disabled={isExecuting || !hasSelectedTables}
              title="Add filter to selected table"
            >
              🔍 Add Filter
            </Button>
          )}
        </div>

        <Input
          type="number"
          label="Row Limit"
          value={limitInput}
          onChange={handleLimitChange}
          min="1"
          placeholder="Enter row limit"
          className={styles.rowLimitInput}
        />
        
        <div className={styles.buttonGroup}>
          <Button
            variant="primary"
            onClick={onExecute}
            disabled={isExecuting}
          >
            {isExecuting ? 'Executing...' : 'Execute Query'}
          </Button>
          
          {canSave && (
            <Button
              variant="secondary"
              onClick={onSave}
              disabled={isExecuting}
            >
              Save Report
            </Button>
          )}
          
          {isAdmin && onManagePermissions && (
            <Button
              variant="secondary"
              onClick={onManagePermissions}
              disabled={isExecuting}
            >
              Manage Permissions
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QueryControls;
