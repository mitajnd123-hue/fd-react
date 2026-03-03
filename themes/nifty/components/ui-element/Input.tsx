import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string;
  isInvalid?: boolean;
  plain?: boolean;
}

const Input: React.FC<InputProps> = ({ className = '', isInvalid, plain = false, ...props }) => {
  const isRange = props.type === 'range';
  let baseClass = '';

  if (!plain) {
    const classes = className.split(' ');
    if (isRange) {
      baseClass = classes.includes('form-range') ? '' : 'form-range';
    } else {
      baseClass = classes.includes('form-control') ? '' : 'form-control';
    }
  }

  return (
    <input
      className={`${baseClass} ${isInvalid ? 'is-invalid' : ''} ${className}`.trim()}
      {...props}
    />
  );
};

export default Input;
