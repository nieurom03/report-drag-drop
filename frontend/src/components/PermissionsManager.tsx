import React, { useState, useEffect } from 'react';
import { Button } from './';
import { Report, ColumnPermission } from '../types';
import api from '../api/axios';
import styles from './PermissionsManager.module.css';

interface PermissionsManagerProps {
  isOpen: boolean;
  onClose: () => void;
  report: Report;
  onPermissionsUpdated?: () => void;
}

interface ColumnItem {
  tableId: string;
  tableName: string;
  column: string;
  isRestricted: boolean;
}

const PermissionsManager: React.FC<PermissionsManagerProps> = ({
  isOpen,
  onClose,
  report,
  onPermissionsUpdated,
}) => {
  const [columns, setColumns] = useState<ColumnItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && report) {
      // Build list of all columns from report tables
      const allColumns: ColumnItem[] = [];
      
      report.tables.forEach((table) => {
        table.selectedColumns.forEach((column) => {
          // Check if this column is restricted for viewers
          const isRestricted = report.columnPermissions.some(
            (perm) =>
              perm.tableId === table.id &&
              perm.column === column &&
              !perm.allowedRoles.includes('viewer')
          );
          
          allColumns.push({
            tableId: table.id,
            tableName: table.tableName,
            column,
            isRestricted,
          });
        });
      });
      
      setColumns(allColumns);
      setError(null);
      setSuccessMessage(null);
    }
  }, [isOpen, report]);

  const handleToggleRestriction = (tableId: string, column: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.tableId === tableId && col.column === column
          ? { ...col, isRestricted: !col.isRestricted }
          : col
      )
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      // Build column permissions array
      const columnPermissions: ColumnPermission[] = columns
        .filter((col) => col.isRestricted)
        .map((col) => ({
          tableId: col.tableId,
          column: col.column,
          allowedRoles: ['developer', 'admin'], // Restricted from viewer
        }));

      // Call API to update permissions
      await api.put(`/permissions/${report.id}`, {
        columnPermissions,
      });

      setSuccessMessage('Permissions updated successfully');
      
      // Notify parent component
      if (onPermissionsUpdated) {
        onPermissionsUpdated();
      }

      // Close modal after short delay
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.error?.message || 'Failed to update permissions';
      setError(errorMessage);
      console.error('Update permissions error:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    if (!isSaving) {
      onClose();
    }
  };

  if (!isOpen) return null;

  // Group columns by table
  const columnsByTable = columns.reduce((acc, col) => {
    if (!acc[col.tableName]) {
      acc[col.tableName] = [];
    }
    acc[col.tableName].push(col);
    return acc;
  }, {} as Record<string, ColumnItem[]>);

  return (
    <div className={styles.modalOverlay} onClick={handleClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>Manage Column Permissions</h2>
          <button className={styles.closeButton} onClick={handleClose} disabled={isSaving}>
            ×
          </button>
        </div>

        <div className={styles.modalBody}>
          <p className={styles.description}>
            Select columns to restrict from viewer role. Restricted columns will only be
            visible to developers and admins.
          </p>

          {error && <div className={styles.errorMessage}>{error}</div>}
          {successMessage && <div className={styles.successMessage}>{successMessage}</div>}

          {columns.length === 0 ? (
            <div className={styles.emptyState}>
              No columns available in this report. Add tables to the canvas first.
            </div>
          ) : (
            <div className={styles.tablesContainer}>
              {Object.entries(columnsByTable).map(([tableName, tableColumns]) => (
                <div key={tableName} className={styles.tableSection}>
                  <h3 className={styles.tableName}>{tableName}</h3>
                  <div className={styles.columnsList}>
                    {tableColumns.map((col) => (
                      <label
                        key={`${col.tableId}-${col.column}`}
                        className={styles.columnItem}
                      >
                        <input
                          type="checkbox"
                          checked={col.isRestricted}
                          onChange={() => handleToggleRestriction(col.tableId, col.column)}
                          disabled={isSaving}
                          className={styles.checkbox}
                        />
                        <span className={styles.columnName}>{col.column}</span>
                        {col.isRestricted && (
                          <span className={styles.restrictedBadge}>Restricted</span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.modalFooter}>
          <Button variant="secondary" onClick={handleClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={isSaving || columns.length === 0}
          >
            {isSaving ? 'Saving...' : 'Save Permissions'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PermissionsManager;
