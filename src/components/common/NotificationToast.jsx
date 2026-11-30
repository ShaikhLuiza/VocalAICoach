import React from 'react';
import { useApp } from '../../context/AppContext';
import { Bell, Clock, X } from 'lucide-react';

export function NotificationToast() {
  const { toasts, dismissToast, snoozeToast } = useApp();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container" role="region" aria-label="Notifications">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast-card animate-slide-up" role="alert">
          <div className="toast-header">
            <div className="toast-title-row">
              <Bell size={15} className="toast-icon text-accent" />
              <strong>{toast.title}</strong>
            </div>
            <span className="toast-time">{toast.timestamp}</span>
          </div>
          <p className="toast-body">{toast.body}</p>
          <div className="toast-actions">
            <button
              type="button"
              className="btn sm secondary"
              onClick={() => snoozeToast(toast.id, 10)}
            >
              <Clock size={12} />
              <span>Snooze (10m)</span>
            </button>
            <button
              type="button"
              className="icon-only"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
