import React from 'react';
import { useNotification } from '../../context/NotificationContext';

const Notification = () => {
  const { notification, hideNotification } = useNotification();

  if (!notification) return null;

  const icons = {
    success: '✔',
    error: '✖',
    warning: '⚠',
    info: 'ℹ',
  };

  return (
    <div className={`notification notification-${notification.type}`} role="alert">
      <span className="notification-icon">{icons[notification.type] || icons.info}</span>
      <span className="notification-message">{notification.message}</span>
      <button className="notification-close" onClick={hideNotification} aria-label="Close">×</button>
    </div>
  );
};

export default Notification;
