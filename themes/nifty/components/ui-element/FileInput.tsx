'use client';

import React from 'react';

interface FileInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    className?: string;
    isInvalid?: boolean;
}

const FileInput: React.FC<FileInputProps> = ({ className = '', isInvalid, ...props }) => (
    <input
        type="file"
        className={`form-control ${isInvalid ? 'is-invalid' : ''} ${className}`.trim()}
        {...props}
    />
);

export default FileInput;   
