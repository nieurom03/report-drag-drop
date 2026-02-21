import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { DatabaseTable } from '../types';
import styles from './TableSidebar.module.css';

interface TableSidebarProps {
  onTableDragStart?: (table: DatabaseTable) => void;
}

const TableSidebar: React.FC<TableSidebarProps> = ({ onTableDragStart }) => {
  const [tables, setTables] = useState<DatabaseTable[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<{ tables: DatabaseTable[] }>('/tables');
      setTables(response.data.tables || []);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to fetch tables');
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (table: DatabaseTable) => (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('application/json', JSON.stringify(table));
    
    if (onTableDragStart) {
      onTableDragStart(table);
    }
  };

  if (loading) {
    return (
      <div className={styles.sidebar}>
        <div className={styles.header}>
          <h2 className={styles.title}>Tables</h2>
        </div>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p className={styles.loadingText}>Loading tables...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.sidebar}>
        <div className={styles.header}>
          <h2 className={styles.title}>Tables</h2>
        </div>
        <div className={styles.error}>
          {error}
        </div>
      </div>
    );
  }

  if (tables.length === 0) {
    return (
      <div className={styles.sidebar}>
        <div className={styles.header}>
          <h2 className={styles.title}>Tables</h2>
        </div>
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>📋</div>
          <p className={styles.emptyText}>
            No tables available in the connected database.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.sidebar}>
      <div className={styles.header}>
        <h2 className={styles.title}>Tables</h2>
      </div>
      <div className={styles.content}>
        <ul className={styles.tableList}>
          {tables.map((table) => (
            <li
              key={`${table.schema}.${table.name}`}
              className={styles.tableItem}
              draggable
              onDragStart={handleDragStart(table)}
            >
              <div className={styles.tableName}>{table.name}</div>
              <div className={styles.tableSchema}>{table.schema}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TableSidebar;
