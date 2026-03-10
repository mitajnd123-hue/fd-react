export default function AttendanceHeaderInfo() {
    return (
        <>
            {/* Status Section */}
            <div className="row g-3 mb-4">
                {/* Info Alert */}
                <div className="col-12">
                    <div className="alert alert-info d-flex align-items-center gap-3 border-0" role="alert">
                        <i className="pli-information fs-5"></i>
                        <div>
                            <strong>Note:</strong> A 1-2 minute variance may occur due to system sync. Please adjust and complete the time as needed.
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}