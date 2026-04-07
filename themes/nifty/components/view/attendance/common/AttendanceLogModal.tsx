"use client";

import React from "react";
import type { PunchEntry } from "@/hooks/attendance/me/interface/attendanceLogInterface";

type Props = {
    isOpen: boolean;
    pos: { top: number; left: number } | null;
    entries: PunchEntry[];
    onClose: () => void;
    keepOpen: () => void;
    isLoading?: boolean;
};

const AttendanceLogModal: React.FC<Props> = ({ isOpen, pos, entries, onClose, keepOpen, isLoading }) => {
    if (!isOpen || !pos) return null;

    const showLoading = isLoading && entries.length === 0;

    return (
        <div
            className="position-fixed attn-modalPosition"
            style={{
                top: pos.top,
                left: pos.left,
                width: 360,
                zIndex: 9999,
            }}
            onMouseEnter={keepOpen}
            onMouseLeave={onClose}
        >
            <div
                className="card border-0 shadow-lg attn-modalCard"
            >
                {/* Modern Header */}
                <div className="px-4 py-3 border-bottom d-flex align-items-center justify-content-between bg-white bg-opacity-75 attn-modalHeader">
                    <div className="d-flex align-items-center gap-2">
                        <div className="bg-primary bg-opacity-10 text-primary rounded-3 d-flex align-items-center justify-content-center attn-clockIconWrap">
                            <i className="pli-clock-back fs-5"></i>
                        </div>
                        <div>
                            <h6 className="mb-0 fw-bold text-dark attn-feedTitle">Activity Feed</h6>
                            <p className="mb-0 text-muted attn-feedSubTitle">Detailed punch transitions</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="btn btn-sm btn-light rounded-circle shadow-sm d-flex align-items-center justify-content-center attn-closeButton"
                        onClick={onClose}
                    >
                        <i className="pli-cross fs-6 attn-closeIcon"></i>
                    </button>
                </div>

                <div className="p-0">
                    {showLoading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                            <div className="mt-2 small fw-semibold text-muted">Syncing sessions...</div>
                        </div>
                    ) : entries.length === 0 ? (
                        <div className="text-center py-5 px-4">
                            <i className="pli-security-check text-muted opacity-25 attn-emptyIcon"></i>
                            <p className="mt-3 mb-0 text-muted small">No session logs captured for this day.</p>
                        </div>
                    ) : (
                        <>
                            {/* Column Header */}
                            <div className="px-4 py-2 bg-light d-flex align-items-center text-muted fw-bold attn-columnHeader">
                                <div className="attn-serialCol">#</div>
                                <div className="flex-grow-1">IN TIME</div>
                                <div className="flex-grow-1">OUT TIME</div>
                            </div>

                            {/* Scrollable Rows — shows 3 at a time, scrolls for more */}
                            <div className="attn-customScroll" style={{ maxHeight: 228, overflowY: "auto" }}>
                                {entries.map((entry, index) => (
                                    <div
                                        key={index}
                                        className="px-4 py-3 d-flex align-items-center border-bottom border-light transition-base attn-logItem"
                                    >
                                        <div className="attn-serialCol">
                                            <div className="attn-badgeSession">{index + 1}</div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="bg-success rounded-circle attn-timelineDot attn-inDot"></div>
                                                <span className="fw-bold text-dark attn-timeText">{entry.inTime}</span>
                                            </div>
                                            <span className="text-success fw-semibold opacity-75 ps-3 attn-stateLabel">ENTRY</span>
                                        </div>
                                        <div className="flex-grow-1 border-start ps-3">
                                            <div className="d-flex align-items-center gap-2">
                                                <div className={`${entry.outTime ? "bg-danger" : "bg-warning"} rounded-circle attn-timelineDot ${entry.outTime ? "attn-outDotExit" : "attn-outDotOngoing"}`}></div>
                                                <span className={`${entry.outTime ? "fw-bold text-dark" : "fw-bold text-warning"} attn-timeText`}>
                                                    {entry.outTime || "Active"}
                                                </span>
                                            </div>
                                            <span className={`${entry.outTime ? "text-danger" : "text-warning"} fw-semibold opacity-75 ps-3 attn-stateLabel`}>
                                                {entry.outTime ? "EXIT" : "ONGOING"}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                <div className="px-4 py-3 bg-light bg-opacity-50 d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-1">
                        <span className="badge bg-primary rounded-pill attn-footerSessionBadge">{entries.length} Sessions</span>
                    </div>
                    <span className="text-muted attn-footerMetaText">Auto-refresh enabled</span>
                </div>
            </div>
        </div>
    );
};

export default AttendanceLogModal;
