import React, { useEffect, useState } from 'react';
import { ReportSummary } from '../types';
import api from '../api/axios';
import styles from './ReportList.module.css';

interface ReportListProps {
  onReportSelect: (reportId: string) => void;
}

const ReportList: React.FC<ReportListProps> = ({ onReportSelect }) => {
  const [reports, setReports] = useState<ReportSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<ReportSummary[]>('/reports');
      setReports(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <p className={styles.loadingText}>Loading reports...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.errorContainer}>
          <p className={styles.errorText}>Error: {error}</p>
          <button className={styles.retryButton} onClick={fetchReports}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyContainer}>
          <p className={styles.emptyText}>No reports available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Available Reports</h2>
      <div className={styles.reportGrid}>
        {reports.map((report) => (
          <div
            key={report.id}
            className={styles.reportCard}
            onClick={() => onReportSelect(report.id)}
          >
            <h3 className={styles.reportName}>{report.name}</h3>
            <div className={styles.reportMetadata}>
              <div className={styles.metadataItem}>
                <span className={styles.metadataLabel}>Created by:</span>
                <span className={styles.metadataValue}>{report.createdBy}</span>
              </div>
              <div className={styles.metadataItem}>
                <span className={styles.metadataLabel}>Created:</span>
                <span className={styles.metadataValue}>
                  {formatDate(report.createdAt)}
                </span>
              </div>
              <div className={styles.metadataItem}>
                <span className={styles.metadataLabel}>Last modified:</span>
                <span className={styles.metadataValue}>
                  {formatDate(report.lastModified)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportList;
