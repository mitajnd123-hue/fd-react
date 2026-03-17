
import { useState, useEffect} from 'react';
import { useAttendanceOrg } from '@/hooks/useAttendanceOrg';

interface AttendanceHeaderSummaryProps {
    onTabChange?: (tab: string) => void;
}


const AttendanceHeaderSummary = ({ onTabChange }: AttendanceHeaderSummaryProps) => {
    const { data } = useAttendanceOrg();
    const canViewEmployeeDropdown = data?.canViewDropdown ?? false;

    // Managers with dropdown access see Logs tab, others see Attendance tab.
    const tabs = [
        { key: 'summary', label: 'Summary' },
        { key: canViewEmployeeDropdown ? 'logs' : 'attendance', label: canViewEmployeeDropdown ? 'Logs' : 'Attendance' },
    ];

    // Default to 'attendance' tab if present, otherwise first tab
    const defaultTab = tabs.find(tab => tab.key === 'attendance')?.key || tabs[0].key;
    const [activeTab, setActiveTab] = useState(defaultTab);

    // Notify parent on mount if default is not 'summary'
    useEffect(() => {
        if (activeTab !== 'summary') {
            onTabChange?.(activeTab);
        }
    }, []);

    const handleTabClick = (tabKey: string) => {
        setActiveTab(tabKey);
        onTabChange?.(tabKey);
    };

    return (
        <>
            <div className="row">
                <div className="col-12 mb-3">
                    <div className="card shadow-sm">
                        <div className="card-body py-3">
                            <div className="d-flex flex-wrap gap-2 align-items-center">
                                {/* Render tab buttons */}
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        className={`btn btn-sm fs-6 fs-md-5 ${activeTab === tab.key ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => handleTabClick(tab.key)}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                                {/* Report dropdown button */}
                                <div className="btn-group">
                                    <button type="button" className="btn btn-sm btn-outline-primary fs-6 fs-md-5 dropdown-toggle hstack gap-2" data-bs-toggle="dropdown" aria-expanded="false">
                                        Report
                                        <span className="vr"></span>
                                    </button>
                                    <ul className="dropdown-menu">
                                        <li><a className="dropdown-item" href="#">Attendance Summary</a></li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AttendanceHeaderSummary;