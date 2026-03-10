import React from "react";


interface UserDetailTabProps {
    activeTab: string;
    onTabChange?: (tab: string) => void;
}
const UserDetail = ({ activeTab, onTabChange }: UserDetailTabProps) => {
    const tabs = [
        { key: "profile", label: "Profile" },
        { key: "job", label: "Job" },
        { key: "document", label: "Document" },
        { key: "appraisal", label: "Appraisal" },
        { key: "attendance", label: "Attendance" },
        { key: "performance", label: "Performance" },
    ];

    const handleTabClick = (tabKey: string) => {
        onTabChange?.(tabKey);
    }

    return (
        <div className="row">
            <div className="col-12 mb-3">
                <div className="card shadow-sm">

                    {/* ================= BODY ================= */}
                    <div className="card-body py-3">
                        <div className="row align-items-center g-3">

                            {/* LEFT INFO */}
                            <div className="col-12 col-md order-1">
                                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                                    <h4 className="mb-0 fw-bold">Sajankumar patel</h4>
                                    <span className="badge bg-warning text-dark">Not In Yet</span>
                                </div>

                                <div className="d-flex align-items-center gap-2 mb-2 fs-6 fs-md-5">
                                    <i className="pli-male text-primary" />
                                    <span>Assistant Technical Lead</span>
                                </div>

                                <div className="d-flex align-items-start gap-2 mb-2 fs-6 fs-md-5">
                                    <i className="pli-mail text-primary mt-1" />
                                    <span className="text-break">patelsajan7725@gmail.com</span>
                                </div>

                                <div className="d-flex align-items-center gap-2 mb-2 fs-6 fs-md-5">
                                    <i className="pli-map-marker text-primary" />
                                    <span>Ahmedabad, GJ</span>
                                </div>

                                <div className="d-flex align-items-center gap-2 fs-6 fs-md-5">
                                    <i className="pli-id-card text-primary" />
                                    <span>0041</span>
                                </div>
                            </div>

                            {/* MIDDLE INFO */}
                            <div className="col-12 col-md order-2">
                                <div className="mb-3">
                                    <div className="text-muted small">Business Unit</div>
                                    <div className="fw-semibold fs-6 fs-md-5">NuWave Communication pvt ltd.</div>
                                </div>

                                <div className="mb-3">
                                    <div className="text-muted small">Department</div>
                                    <div className="fw-semibold fs-6 fs-md-5">Development</div>
                                </div>

                                <div>
                                    <div className="text-muted small">Reporting Manager</div>
                                    <div className="d-flex align-items-center gap-2">
                                        <div className="fw-semibold fs-6 fs-md-5">CHINMAY DAVE</div>
                                    </div>
                                </div>
                            </div>

                            {/* IMAGE - Show last */}
                            <div className="col-12 col-md-auto order-3 text-start text-md-end">
                                <img
                                    src="nifty/assets/img/megamenu/img-1.jpg"
                                    alt="User"
                                    className="rounded"
                                    style={{ width: '100%', maxWidth: 200, height: 'auto', objectFit: "cover" }}
                                />
                            </div>

                        </div>
                    </div>

                    {/* ================= FOOTER TABS ================= */}
                    <div className="card-footer py-3">
                        <div className="d-flex flex-wrap gap-2">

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

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default UserDetail;
