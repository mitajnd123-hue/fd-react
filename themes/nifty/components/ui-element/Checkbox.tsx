import React from 'react';

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  className?: string;
  isSwitch?: boolean;
  bare?: boolean;
  type?: 'checkbox' | 'radio';
}

const Checkbox: React.FC<CheckboxProps> = ({ label, className = '', isSwitch = false, bare = false, type = 'checkbox', ...props }) => {
  const input = <input type={type} className={`form-check-input ${className}`.trim()} {...props} />;

  if (bare) {
    return input;
  }

  return (
    <div className={`form-check ${isSwitch ? 'form-switch' : ''}`.trim()}>
      {input}
      {label && <label className={`form-check-label ${props.id ? '' : 'ms-2'}`} htmlFor={props.id}>{label}</label>}
    </div>
  );
};

export default Checkbox;
