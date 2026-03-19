import React from 'react';

interface InfoAlertProps {
  message: React.ReactNode;
}

const InfoAlert: React.FC<InfoAlertProps> = ({ message }) => (
  <div className="alert alert-info border-0 shadow-sm rounded-4 p-4">
    <div className="d-flex align-items-start gap-3">
      <i className="pli-information fs-2"></i>
      <p className="small mb-0">{message}</p>
    </div>
  </div>
);

export default InfoAlert;
