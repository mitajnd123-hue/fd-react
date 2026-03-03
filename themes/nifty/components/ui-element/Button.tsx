import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  className?: string;
  plain?: boolean;
}

const Button: React.FC<ButtonProps> = ({ children, className = '', plain = false, ...props }) => {
  const hasBaseClass = className.split(' ').includes('btn');
  const baseClass = plain ? '' : (hasBaseClass ? '' : 'btn');
  return (
    <button className={`${baseClass} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
};

export default Button;
