'use client';

import React from 'react';

interface FormGroupProps {
    label?: string;
    id?: string;
    className?: string;
    error?: string;
    children: React.ReactNode;
}

const FormGroup: React.FC<FormGroupProps> = ({ label, id, className = 'col-12', error, children }) => (
    <div className={className}>
        {label && (
            <label htmlFor={id} className="form-label">
                {label}
            </label>
        )}
        {children}
        {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
);

export default FormGroup;
