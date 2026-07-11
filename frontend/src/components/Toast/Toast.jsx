import React from 'react';
import { useToast } from '../../context/AppContext';
import { FiCheckCircle, FiAlertCircle, FiInfo } from 'react-icons/fi';
import './Toast.css';

const Toast = () => {
  const { toasts } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-card glass anim-slide-in-right ${toast.type}`}>
          <div className="toast-icon">
            {toast.type === 'success' && <FiCheckCircle className="icon-success" />}
            {toast.type === 'error' && <FiAlertCircle className="icon-error" />}
            {toast.type === 'warning' && <FiAlertCircle className="icon-warning" />}
            {toast.type === 'info' && <FiInfo className="icon-info" />}
          </div>
          <div className="toast-content">
            <p className="toast-message">{toast.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Toast;
