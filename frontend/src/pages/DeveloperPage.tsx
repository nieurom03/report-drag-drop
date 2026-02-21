import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { TableSidebar, Canvas, QueryControls, SaveReportModal, PermissionsManager, ResultsDisplay, LoadingOverlay } from '../components';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Report, DatabaseTable, QueryResult } from '../types';
import api from '../api/axios';
import styles from './DeveloperPage.module.css';

const DeveloperPage: React.FC = () => {
  const { state, setCurrentReport, setQueryResults, setIsExecuting } = useApp();
  const { user, logout } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const [allTables, setAllTables] = useState<DatabaseTable[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [permissionsModalOpen, setPermissionsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isLoadingTables, setIsLoadingTables] = useState(false);
  
  // Use ref to track the latest query execution to prevent race conditions
  const queryExecutionRef = useRef<number>(0);

  // Initialize empty report if none exists
  const [report, setReport] = useState<Report>(
    state.currentReport || {
      id: '',
      name: '',
      tables: [],
      joins: [],
      filters: [],
      rowLimit: 1000,
      columnPermissions: [],
    }
  );

  // Fetch all tables for join modal
  useEffect(() => {
    const fetchTables = async () => {
      try {
        setIsLoadingTables(true);
        const response = await api.get<DatabaseTable[]>('/tables');
        setAllTables(response.data);
      } catch (err) {
        console.error('Failed to fetch tables:', err);
        showError('Failed to load database tables');
      } finally {
        setIsLoadingTables(false);
      }
    };
    fetchTables();
  }, [showError]);

  const handleReportChange = (updatedReport: Report) => {
    setReport(updatedReport);
    setCurrentReport(updatedReport);
  };

  const handleRowLimitChange = (limit: number) => {
    const updatedReport = { ...report, rowLimit: limit };
    handleReportChange(updatedReport);
  };

  const handleExecuteQuery = useCallback(async () => {
    setError(null);
    setIsExecuting(true);
    setQueryResults(null);

    // Increment execution counter to track this specific execution
    const currentExecution = ++queryExecutionRef.current;

    try {
      const response = await api.post<QueryResult>('/query/execute', report);
      
      // Only update results if this is still the latest execution
      if (currentExecution === queryExecutionRef.current) {
        setQueryResults(response.data);
      }
    } catch (err: any) {
      // Only show error if this is still the latest execution
      if (currentExecution === queryExecutionRef.current) {
        const errorMessage = err.response?.data?.error?.message || 'Failed to execute query';
        setError(errorMessage);
        showError(errorMessage);
        console.error('Query execution error:', err);
      }
    } finally {
      // Only update loading state if this is still the latest execution
      if (currentExecution === queryExecutionRef.current) {
        setIsExecuting(false);
      }
    }
  }, [report, setIsExecuting, setQueryResults, showError]);

  const handleSaveReport = () => {
    setSaveError(null);
    setSaveModalOpen(true);
  };

  const handleSaveConfirm = async (reportName: string, overwrite: boolean) => {
    setSaveError(null);
    setIsSaving(true);

    try {
      const reportToSave = { ...report, name: reportName };
      
      if (report.id && overwrite) {
        // Update existing report
        await api.put(`/reports/${report.id}`, reportToSave);
        showSuccess('Report updated successfully');
      } else {
        // Create new report
        const response = await api.post('/reports', reportToSave);
        const savedReport = response.data;
        setReport(savedReport);
        setCurrentReport(savedReport);
        showSuccess('Report saved successfully');
      }
      
      setSaveModalOpen(false);
    } catch (err: any) {
      const errorMessage = err.response?.data?.error?.message || 'Failed to save report';
      
      // Check if it's a duplicate name error
      if (err.response?.status === 409 || errorMessage.includes('already exists')) {
        setSaveError('A report with this name already exists');
      } else {
        setSaveError(errorMessage);
        showError(errorMessage);
      }
      
      console.error('Save report error:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleManagePermissions = () => {
    if (!report.id) {
      showError('Please save the report before managing permissions');
      return;
    }
    setPermissionsModalOpen(true);
  };

  const handlePermissionsUpdated = () => {
    showSuccess('Permissions updated successfully');
  };

  return (
    <div className={styles.developerPage}>
      {isSaving && <LoadingOverlay message="Saving report..." />}
      {isLoadingTables && <LoadingOverlay message="Loading database tables..." />}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>Database Report Builder</h1>
          <div className={styles.userInfo}>
            <span className={styles.username}>{user?.username}</span>
            <span className={styles.role}>({user?.role})</span>
            <button className={styles.logoutButton} onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
      <div className={styles.pageContent}>
        <TableSidebar />
        <div className={styles.mainContent}>
          <QueryControls
            rowLimit={report.rowLimit}
            onRowLimitChange={handleRowLimitChange}
            onExecute={handleExecuteQuery}
            onSave={handleSaveReport}
            onManagePermissions={handleManagePermissions}
            isExecuting={state.isExecuting}
            hasSelectedTables={(report.tables || []).length > 0}
          />
          {error && <div className={styles.errorMessage}>{error}</div>}
          <div className={styles.canvasAndResults}>
            <div className={styles.canvasSection}>
              <Canvas report={report} onReportChange={handleReportChange} allTables={allTables} />
            </div>
            {state.queryResults && (
              <div className={styles.resultsSection}>
                <ResultsDisplay 
                  results={state.queryResults} 
                  loading={state.isExecuting} 
                  error={error}
                />
              </div>
            )}
          </div>
        </div>
      </div>
      
      <SaveReportModal
        isOpen={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        onSave={handleSaveConfirm}
        currentReportName={report.name}
        isSaving={isSaving}
        error={saveError}
      />
      
      <PermissionsManager
        isOpen={permissionsModalOpen}
        onClose={() => setPermissionsModalOpen(false)}
        report={report}
        onPermissionsUpdated={handlePermissionsUpdated}
      />
    </div>
  );
};

export default DeveloperPage;
