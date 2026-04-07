interface DetailItemProps {
    label: string;
    value: string | number;
    icon?: string;
    className?: string;
    subValue?: string;
}

const DetailItem = ({ label, value, icon, className = 'col-md-6', subValue }: DetailItemProps) => (
    <div className={className}>
        <div className="d-flex align-items-start gap-3">
            {icon && (
                <div className="flex-shrink-0 mt-1">
                    <div className="d-flex align-items-center justify-content-center bg-light text-primary rounded-circle" style={{ width: '32px', height: '32px' }}>
                        <i className={`${icon} fs-5`}></i>
                    </div>
                </div>
            )}
            <div style={{ width: '100%' }}>
                <div className="text-muted small mb-1">{label}</div>
                <div className="fw-semibold text-break">{value}</div>
                {subValue && <div className="text-muted small mt-1">{subValue}</div>}
            </div>
        </div>
    </div>
);

export default DetailItem;
