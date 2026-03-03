'use client';

import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    className?: string;
    options?: { label: string; value: string | number }[];
    children?: React.ReactNode;
    isInvalid?: boolean;
}

const Select: React.FC<SelectProps> = ({ className = '', options, children, isInvalid, ...props }) => (
    <select className={`form-select ${isInvalid ? 'is-invalid' : ''} ${className}`.trim()} {...props}>
        {children ? children : options?.map((opt, idx) => (
            <option key={idx} value={opt.value}>
                {opt.label}
            </option>
        ))}
    </select>
);

export default Select;
