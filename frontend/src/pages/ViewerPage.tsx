import React, { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ReportList, ResultsDisplay, LoadingOverlay } from '../components';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { QueryResult, Report } from '../types';
import api from '../api/axios';
import styles from './ViewerPage.module.css';

const ViewerPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { showError } = useToast();
  const navigate = useNavigate();
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [selectedReportName, setSelectedReportName] = useState<string | null>(null);
  const [results, setResults] = useState<QueryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Use ref to track the latest report execution to prevent race conditions
  const reportExecutionRef = useRef<number>(0);

  const handleReportSelect = useCallback(async (reportId: string) => {
    // Increment execution counter to track this specific execution
    const currentExecution = ++reportExecutionRef.current;
    
    try {
      setLoading(true);
      setError(null);
      setSelectedReportId(reportId);

      // Load the report to get its name
      const reportResponse = await api.get<Report>(`/reports/${reportId}`);
      
      // Only update if this is still the latest execution
      if (currentExecution === reportExecutionRef.current) {
        setSelectedReportName(reportResponse.data.name);
      }

      // Execute the report query
      const executeResponse = await api.post<QueryResult>('/query/execute', {
        report: reportResponse.data,
      });

      // Only update results if this is still the latest execution
      if (currentExecution === reportExecutionRef.current) {
        setResults(executeResponse.data);
      }
    } catch (err: any) {
      // Only show error if this is still the latest execution
      if (currentExecution === reportExecutionRef.current) {
        const errorMessage = err.response?.data?.error?.message || 'Failed to execute report';
        setError(errorMessage);
        showError(errorMessage);
        setResults(null);
      }
    } finally {
      // Only update loading state if this is still the latest execution
      if (currentExecution === reportExecutionRef.current) {
        setLoading(false);
      }
    }
  }, [showError]);

  const handleBackToList = () => {
    setSelectedReportId(null);
    setSelectedReportName(null);
    setResults(null);
    setError(null);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className={styles.viewerPage}>
      {loading && <LoadingOverlay message="Loading report..." />}
      <div className={styles.pageHeader}>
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
      <div className={styles.container}>
        {!selectedReportId ? (
          <ReportList onReportSelect={handleReportSelect} />
        ) : (
          <div className={styles.resultsContainer}>
            <div className={styles.header}>
              <button className={styles.backButton} onClick={handleBackToList}>
                ← Back to Reports
              </button>
              <h2 className={styles.reportTitle}>{selectedReportName}</h2>
            </div>
            <ResultsDisplay results={results} loading={loading} error={error} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewerPage;
