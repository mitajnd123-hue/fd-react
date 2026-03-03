import React from 'react';

interface AlertProps {
  className?: string;
  role?: string;
  children: React.ReactNode;
}

const Alert: React.FC<AlertProps> = ({ className = '', role = 'alert', children }) => (
  <div className={`alert ${className}`.trim()} role={role}>
    {children}
  </div>
);

export default Alert;
