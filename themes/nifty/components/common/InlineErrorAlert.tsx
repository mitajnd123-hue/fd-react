'use client';

import React from 'react';

interface InlineErrorAlertProps {
  message?: string | null;
  className?: string;
}

const InlineErrorAlert: React.FC<InlineErrorAlertProps> = ({
  message,
  className = 'alert alert-danger mt-3 py-2 text-center',
}) => {
  if (!message) return null;

  return (
    <div className={className} role="alert">
      {message}
    </div>
  );
};

export default InlineErrorAlert;
