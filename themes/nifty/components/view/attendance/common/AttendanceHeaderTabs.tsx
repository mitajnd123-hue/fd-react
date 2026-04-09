import { useAttendanceHeaderSummaryTabs } from '@/hooks/attendance/me/useAttendanceHeaderTabs';
import { useAttendanceOrg } from '@/hooks/attendance/org/useEmployeeList';
import type { AttendanceHeaderSummaryProps } from '@/hooks/attendance/me/interface/attendanceHeaderTabInterface';

const AttendanceHeaderSummary = ({ onTabChange }: AttendanceHeaderSummaryProps) => {
    const { data } = useAttendanceOrg();
    const canViewEmployeeDropdown = data?.canViewDropdown ?? false;

    const { tabs, activeTab, handleTabClick } =
        useAttendanceHeaderSummaryTabs(canViewEmployeeDropdown, onTabChange);

    return (
        <div className="row">
            <div className="col-12 mb-3">
                <div className="card shadow-sm">
                    <div className="card-body py-3">
                        <div className="d-flex flex-wrap gap-2 align-items-center">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    className={`btn btn-sm fs-6 fs-md-5 ${activeTab === tab.key
                                        ? "btn-primary"
                                        : "btn-outline-primary"
                                        }`}
                                    onClick={() => handleTabClick(tab.key)}
                                >
                                    {tab.label}
                                </button>
                            ))}

                            <div className="btn-group">
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-primary fs-6 fs-md-5 dropdown-toggle hstack gap-2"
                                    data-bs-toggle="dropdown"
                                >
                                    Report
                                    <span className="vr"></span>
                                </button>
                                <ul className="dropdown-menu">
                                    <li>
                                        <a className="dropdown-item" href="#">
                                            Attendance Summary
                                        </a>
                                    </li>
                                </ul>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendanceHeaderSummary;