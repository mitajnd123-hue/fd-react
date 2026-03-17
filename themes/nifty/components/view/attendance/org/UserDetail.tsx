import React from "react";
import { type EmployeeDetailData } from "@/hooks/useAttendanceOrg";

interface UserDetailProps {
    activeTab: string;
    onTabChange?: (tab: string) => void;
    employeeDetail?: EmployeeDetailData;
    employeeName: string;
    employeeId: string;
    isLoading?: boolean;
    error?: Error | null;
}

const UserDetail = ({
    activeTab,
    onTabChange,
    employeeDetail,
    employeeName,
    employeeId,
    isLoading,
    error,
}: UserDetailProps) => {
    const tabs = [
        { key: "profile", label: "Profile" },
        { key: "job", label: "Job" },
        { key: "document", label: "Document" },
        { key: "appraisal", label: "Appraisal" },
        { key: "attendance", label: "Attendance" },
        { key: "performance", label: "Performance" },
    ];
    // Extract data from API response or use defaults
    const displayName = employeeName;
    const displayId = employeeDetail?.employee_id ? String(employeeDetail.employee_id) : employeeId;

    // Designation: API returns nested jobTitleCode.job_title
    const jobTitleCode = employeeDetail?.jobTitleCode as Record<string, unknown> | undefined;
    const displayDesignation =
        jobTitleCode?.job_title
            ? String(jobTitleCode.job_title)
            : employeeDetail?.emp_title_code
                ? String(employeeDetail.emp_title_code)
                : "N/A";

    const displayEmail = employeeDetail?.emp_work_email ? String(employeeDetail.emp_work_email) : "N/A";
    const displayLocation = employeeDetail?.city_code ? String(employeeDetail.city_code) : "N/A";
    const displayStatus = employeeDetail?.status ? String(employeeDetail.status) : "N/A";

    // Business Unit: static company name (not available in API)
    const displayBusinessUnit = "NuWave Communication pvt ltd.";

    // Department: PHP backend uses $employee['workStation']['name']
    const workStation = employeeDetail?.workStation as Record<string, unknown> | undefined;
    const displayDepartment =
        workStation?.name
            ? String(workStation.name)
            : employeeDetail?.work_station
                ? String(employeeDetail.work_station)
                : employeeDetail?.emp_department
                    ? String(employeeDetail.emp_department)
                    : employeeDetail?.department
                        ? String(employeeDetail.department)
                        : "N/A";

    // Reporting Manager: API returns manager object with emp_firstname + emp_lastname
    const manager = employeeDetail?.manager as Record<string, unknown> | undefined;
    const managerFirstName = manager?.emp_firstname ? String(manager.emp_firstname).trim() : "";
    const managerLastName = manager?.emp_lastname ? String(manager.emp_lastname).trim() : "";
    const displayReportingManager = [managerFirstName, managerLastName].filter(Boolean).join(" ") || "N/A";

    const rawProfilePhoto = String(
        employeeDetail?.profile_picture ??
        employeeDetail?.profilePhoto ??
        employeeDetail?.emp_profile_pic ??
        employeeDetail?.emp_image ??
        employeeDetail?.photo ??
        ""
    ).trim();

    const displayProfilePhoto =
        rawProfilePhoto &&
            (rawProfilePhoto.startsWith("data:image") ||
                rawProfilePhoto.startsWith("http://") ||
                rawProfilePhoto.startsWith("https://"))
            ? rawProfilePhoto
            : "";

    const profileInitials = displayName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase())
        .join("") || "U";

    const [isImageBroken, setIsImageBroken] = React.useState(false);

    React.useEffect(() => {
        setIsImageBroken(false);
    }, [displayProfilePhoto]);

    return (
        <div className="row">
            <div className="col-12 mb-3">
                <div className="card shadow-sm">
                    {isLoading && (
                        <div className="card-body py-4 text-center text-muted">
                            <span
                                className="spinner-border spinner-border-sm me-2"
                                role="status"
                                aria-hidden="true"
                            />
                            Loading details…
                        </div>
                    )}
                    {!isLoading && error && (
                        <div className="card-body py-3">
                            <div className="alert alert-danger mb-0 d-flex align-items-center gap-2">
                                <i className="pli-close-circle fs-5" />
                                <span>Failed to load details.</span>
                            </div>
                        </div>
                    )}
                    {!isLoading && !error && (
                        <div className="card-body py-3">
                            <div className="row align-items-center g-3">
                                <div className="col-12 col-md order-1">
                                    <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                                        <h4 className="mb-0 fw-bold">{displayName}</h4>
                                        <span className="badge bg-warning text-dark">{displayStatus}</span>
                                    </div>

                                    <div className="d-flex align-items-center gap-2 mb-2 fs-6 fs-md-5">
                                        <i className="pli-male text-primary" />
                                        <span>{displayDesignation}</span>
                                    </div>

                                    <div className="d-flex align-items-start gap-2 mb-2 fs-6 fs-md-5">
                                        <i className="pli-mail text-primary mt-1" />
                                        <span className="text-break">{displayEmail}</span>
                                    </div>

                                    <div className="d-flex align-items-center gap-2 mb-2 fs-6 fs-md-5">
                                        <i className="pli-map-marker text-primary" />
                                        <span>{displayLocation}</span>
                                    </div>

                                    <div className="d-flex align-items-center gap-2 fs-6 fs-md-5">
                                        <i className="pli-id-card text-primary" />
                                        <span>{displayId}</span>
                                    </div>
                                </div>
                                <div className="col-12 col-md order-2">
                                    <div className="mb-3">
                                        <div className="text-muted small">Business Unit</div>
                                        <div className="fw-semibold fs-6 fs-md-5">{displayBusinessUnit}</div>
                                    </div>

                                    <div className="mb-3">
                                        <div className="text-muted small">Department</div>
                                        <div className="fw-semibold fs-6 fs-md-5">{displayDepartment}</div>
                                    </div>

                                    <div>
                                        <div className="text-muted small">Reporting Manager</div>
                                        <div className="d-flex align-items-center gap-2">
                                            <div className="fw-semibold fs-6 fs-md-5">{displayReportingManager}</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-12 col-md-auto order-3 text-start text-md-end">
                                    {displayProfilePhoto && !isImageBroken ? (
                                        <img
                                            src={displayProfilePhoto}
                                            alt={displayName || "User"}
                                            className="rounded"
                                            style={{ width: "100%", maxWidth: 200, height: "auto", objectFit: "cover" }}
                                            onError={() => setIsImageBroken(true)}
                                        />
                                    ) : (
                                        <div
                                            className="rounded d-inline-flex align-items-center justify-content-center fw-bold text-white"
                                            style={{
                                                width: 200,
                                                height: 200,
                                                background: "linear-gradient(135deg, #2f4f8f 0%, #4976c6 100%)",
                                                fontSize: "2.25rem",
                                            }}
                                            aria-label={displayName || "User"}
                                            title={displayName || "User"}
                                        >
                                            {profileInitials}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                    <div className="card-footer py-3">
                        <div className="d-flex flex-wrap gap-2">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    className={`btn btn-sm fs-6 fs-md-5 ${activeTab === tab.key ? 'btn-primary' : 'btn-outline-primary'}`}
                                    onClick={() => onTabChange?.(tab.key)}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDetail;
