'use client';

import React from 'react';

interface AgTableErrorAlertProps {
  error?: unknown;
  fallbackMessage?: string;
  className?: string;
  title?: string;
}

const getErrorMessage = (error: unknown, fallbackMessage: string) => {
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }

  return fallbackMessage;
};

const AgTableErrorAlert: React.FC<AgTableErrorAlertProps> = ({
  error,
  fallbackMessage = 'Failed to load data',
  className = 'alert alert-danger',
  title = 'Error:',
}) => {
  if (!error) return null;

  return (
    <div className={className} role="alert">
      <strong>{title}</strong> {getErrorMessage(error, fallbackMessage)}
    </div>
  );
};

export default AgTableErrorAlert;
