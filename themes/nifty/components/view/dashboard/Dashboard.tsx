
"use client";
import { useDashboard } from "@/hooks/dashboard/useDashboard";
import { useLoading } from "@/themes/nifty/context/LoadingContext";
import { useEffect } from "react";
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from "../../ui-element/Card";
import '@/public/nifty/assets/css/dashboard/dashboard.css';

import Birthdays from "./Birthdays";
import WorkAnniversaries from "./WorkAnniversaries";
import NewJoinees from "./NewJoinees";
// import PostPollPraiseTabMenu from "./PostPollPraiseTabMenu";
// import PostPollPraiseList from "./PostPollPraiseList";
import DashboardSummaryCards from "./DashboardSummaryCards";
import DashboardAttendanceCards from "./DashboardAttendanceCards";
import DashboardLeaveBalances from "./DashboardLeaveBalances";

function Dashboard() {
    const { showLoading, hideLoading } = useLoading();
    const {
        stats,
        summaryCardConfigs,
        attendanceCardConfigs,
        currentTimestamp,
        isPunchedIn,
        isLoading,
        t,
        birthdays,
        upcomingBirthdays,
        birthdaysCardClass,
        isExpandedBirthdays,
        handleBirthdaysToggle,
        employees,
        recentJoinees,
        newJoineesCardClass,
        isExpandedNewJoinees,
        handleNewJoineesToggle,
        anniversaries,
        upcomingAnniversaries,
        anniversariesCardClass,
        isExpandedAnniversaries,
        handleAnniversariesToggle,
    } = useDashboard();

    useEffect(() => {
        if (isLoading) {
            showLoading();
            return () => hideLoading();
        }

        hideLoading();
        return undefined;
    }, [isLoading, showLoading, hideLoading]);

    if (isLoading) {
        return null;
    }

    return (
        <>
            <PageHeader
                title={t('navigation.dashboard')}
                breadcrumbs={[]}
                heading={
                    <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap w-100">
                        <h1 className="page-title mb-0 fs-2">{t('navigation.dashboard')}</h1>
                        {currentTimestamp && <h6 className="fw-bold">{currentTimestamp}</h6>}
                    </div>
                }
            />
            
            {/* all common cards */}
            <div className=" mb-4">
                <div className=" col-md-12">
                    <div className="row g-3">
                        <DashboardSummaryCards stats={stats} cards={summaryCardConfigs} />
                        <DashboardAttendanceCards stats={stats} cards={attendanceCardConfigs} />
                    </div>
                </div>
            </div>

            {/* punch status card with note */}
            <div className="row g-3 mb-4">
                <div className="col-12">
                    <Card className="shadow-sm border-0">
                        <div className="card-body p-4 d-flex align-items-center justify-content-between punchStatusCard">
                            <div className="d-flex align-items-center gap-3">
                                <div className="p-3 rounded-3 bg-secondary bg-opacity-10">
                                    <i className="pli-timer fs-2 text-secondary"></i>
                                </div>
                                <div>
                                    <h5 className="text-muted mb-1 fw-medium">Punch Status</h5>
                                    <p className="mb-0 fw-bold">Please punch in/out to track attendance</p>
                                </div>
                            </div>
                            <div className="text-end">
                                <span className={`badge ${isPunchedIn ? 'bg-success' : 'bg-danger'} px-4 py-2 rounded-pill dashboardBadgeFont`}>{stats.status}</span>
                                {isPunchedIn && (
                                    <div className="mt-2">
                                        <h6 className=" d-block">Estimated End Time</h6>
                                        <span className="fw-bold text-primary">{stats.estimatedTodayEndTime}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Card>
                </div>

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

            {/* HR Information Section */}
            <div className="row g-4">
                <div className="col-lg-4 col-md-6">
                    <NewJoinees
                        employees={employees}
                        recentJoinees={recentJoinees}
                        newJoineesCardClass={newJoineesCardClass}
                        isExpandedNewJoinees={isExpandedNewJoinees}
                        onToggle={handleNewJoineesToggle}
                    />
                </div>

                <div className="col-lg-4 col-md-6">
                    <Birthdays
                        birthdays={birthdays}
                        upcomingBirthdays={upcomingBirthdays}
                        birthdaysCardClass={birthdaysCardClass}
                        isExpandedBirthdays={isExpandedBirthdays}
                        onToggle={handleBirthdaysToggle}
                    />
                </div>

                <div className="col-lg-4 col-md-6">
                    <WorkAnniversaries
                        anniversaries={anniversaries}
                        upcomingAnniversaries={upcomingAnniversaries}
                        anniversariesCardClass={anniversariesCardClass}
                        isExpandedAnniversaries={isExpandedAnniversaries}
                        onToggle={handleAnniversariesToggle}
                    />
                </div>
            </div>

            {/* Leave Balances
            <div className="row g-4 mt-1">
                <div className="col-12">
                    <DashboardLeaveBalances />
                </div>
            </div> */}

            {/* post poll praise menu ..  */}
            {/* <div className="row g-4 mt-1 align-items-stretch postPollSection">
                <div className="col-lg-4 col-md-6 d-flex flex-column h-100">
                    <Card className="shadow-sm border-0 h-100 d-flex flex-column">
                        <div className="d-flex flex-column h-100">
                            <PostPollPraiseTabMenu />
                        </div>
                    </Card>
                </div>
                <PostPollPraiseList />
            </div> */}
        </>
    );
}

export default Dashboard;