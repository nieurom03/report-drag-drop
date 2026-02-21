import React, { useState } from 'react';
import { Button, Input } from './';
import styles from './SaveReportModal.module.css';

interface SaveReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (reportName: string, overwrite: boolean) => void;
  currentReportName?: string;
  isSaving?: boolean;
  error?: string | null;
}

const SaveReportModal: React.FC<SaveReportModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentReportName = '',
  isSaving = false,
  error = null,
}) => {
  const [reportName, setReportName] = useState(currentReportName);
  const [showOverwriteConfirm, setShowOverwriteConfirm] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!reportName.trim()) {
      return;
    }
    onSave(reportName.trim(), false);
  };

  const handleOverwrite = () => {
    if (!reportName.trim()) {
      return;
    }
    onSave(reportName.trim(), true);
    setShowOverwriteConfirm(false);
  };

  const handleClose = () => {
    setShowOverwriteConfirm(false);
    onClose();
  };

  return (
    <div className={styles.modalOverlay} onClick={handleClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>{currentReportName ? 'Save Report' : 'Save New Report'}</h2>
          <button className={styles.closeButton} onClick={handleClose}>
            ×
          </button>
        </div>

        <div className={styles.modalBody}>
          {!showOverwriteConfirm ? (
            <>
              <Input
                label="Report Name"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                placeholder="Enter report name"
                disabled={isSaving}
                error={error || undefined}
              />
            </>
          ) : (
            <div className={styles.confirmMessage}>
              <p>A report with the name "{reportName}" already exists.</p>
              <p>Do you want to overwrite it?</p>
            </div>
          )}
        </div>

        <div className={styles.modalFooter}>
          {!showOverwriteConfirm ? (
            <>
              <Button variant="secondary" onClick={handleClose} disabled={isSaving}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleSave}
                disabled={!reportName.trim() || isSaving}
              >
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setShowOverwriteConfirm(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleOverwrite}>
                Overwrite
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SaveReportModal;
