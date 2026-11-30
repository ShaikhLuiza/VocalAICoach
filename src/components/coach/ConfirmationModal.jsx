import React from 'react';
import { useApp } from '../../context/AppContext';
import { AlertTriangle, Check, X } from 'lucide-react';

export function ConfirmationModal() {
  const { pendingConfirmation, confirmPending, cancelConfirmation, loading } = useApp();

  if (!pendingConfirmation) return null;

  return (
    <div className="confirmation-area animate-slide-up" role="alert" aria-live="assertive">
      <div className="confirmation-header">
        <div className="warning-badge">
          <AlertTriangle size={18} className="warning-icon" />
          <span>Confirmation Needed</span>
        </div>
        <h3 className="confirmation-title">{pendingConfirmation.coachMessage}</h3>
      </div>

      <p className="confirmation-subtitle">
        Adjusting this block affects existing commitments. Review the consequences below:
      </p>

      <ul className="consequences-list">
        {pendingConfirmation.consequences?.map((consequence, idx) => (
          <li key={idx} className="consequence-item">
            <span className="bullet-dot" />
            <span>{consequence}</span>
          </li>
        ))}
      </ul>

      <div className="confirmation-actions">
        <button
          type="button"
          onClick={confirmPending}
          disabled={loading}
          className="btn primary confirm-btn"
        >
          <Check size={16} />
          <span>Confirm change</span>
        </button>
        <button
          type="button"
          onClick={cancelConfirmation}
          disabled={loading}
          className="btn secondary cancel-btn"
        >
          <X size={16} />
          <span>Keep current plan</span>
        </button>
      </div>
    </div>
  );
}
