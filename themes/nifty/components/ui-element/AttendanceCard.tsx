import React from "react";
interface AttendanceCardProps {
    className?: string;
    children: React.ReactNode;
}

const AttendanceCard: React.FC<AttendanceCardProps> = ({ className, children }) => {
    return (
        <>
            <div className={`card ${className}`.trim()}>{children}</div>
        </>
    );
};

export default AttendanceCard;