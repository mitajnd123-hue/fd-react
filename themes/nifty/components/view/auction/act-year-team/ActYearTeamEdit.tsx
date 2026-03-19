'use client';

import { useActivityTeamEditView } from "@/hooks/auction/act-year-team/useActivityTeamEditView";
import Card from "@/themes/nifty/components/ui-element/Card";
import Button from "@/themes/nifty/components/ui-element/Button";
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import RoleSelector from './components/RoleSelector';
import { useTranslations } from "next-intl";

export default function ActivityYearTeamEditView() {
    const t = useTranslations();
    const {
        team,
        isLoading,
        playerOptions,
        mentorOptions,
        captain,
        setCaptain,
        viceCaptain,
        setViceCaptain,
        mentor,
        setMentor,
        isSaving,
        saveLeadership,
        navigateToTeamList,
    } = useActivityTeamEditView();

    if (!team) {
        return (
            <Card className="border-0 shadow-sm rounded-3 mb-4 atc-red">
                <div className="p-4 text-danger">Team context not found. Please go back and click Edit from the team card.</div>
                <Button
                    className="btn btn-link btn-sm text-body-secondary fw-bold p-0"
                    onClick={navigateToTeamList}
                >
                    Back
                </Button>
            </Card>
        );
    }

    return (
        <>
            {/* Header block uses centralized page routes for maintainability. */}
            <PageHeader
                title="Edit Leadership Roles"
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: "Activity Year Team", url: '/act-year-team' },
                    { label: "Edit Leadership Roles", active: true },
                ]}
            />
            <Card className={`border-0 shadow-sm rounded-4 mb-4 atc-${team.toLowerCase()}`}>
                <div className="row g-0">

                    {/* Header */}
                    <div className="d-flex align-items-center justify-content-center py-3 atc-card-dark rounded-top-4 ">
                        <div className="text-center d-flex fs-2 fw-bold">
                            <div className="border-end pe-2 opacity-50">TEAM</div>
                            <div className="ps-2">{team.toUpperCase()}</div>
                        </div>
                    </div>

                    {/* Responsive Content Area */}
                    <div className="d-flex flex-column flex-lg-row">

                        {/* Selectors */}
                        <div className="row g-0 p-3 flex-grow-1">
                            {isLoading && (
                                <div className="w-100 py-4 d-flex justify-content-center align-items-center">
                                    <BallSpinLoading />
                                </div>
                            )}

                            {!isLoading && (
                                <>
                                    <RoleSelector
                                        label="Captain"
                                        color="primary"
                                        classes="atc-blue-gradient"
                                        options={playerOptions}
                                        value={captain}
                                        onChange={setCaptain}
                                    />

                                    <RoleSelector
                                        label="Vice Captain"
                                        color="warning"
                                        classes="atc-orange-gradient"
                                        options={playerOptions}
                                        value={viceCaptain}
                                        onChange={setViceCaptain}
                                    />

                                    <RoleSelector
                                        label="Mentor"
                                        color="info"
                                        classes="atc-light-blue-gradient"
                                        options={mentorOptions}
                                        value={mentor}
                                        onChange={setMentor}
                                    />
                                </>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="px-3 py-2 d-flex justify-content-end align-items-center">
                            <div className="d-flex align-items-center gap-3">
                                <Button
                                    className="btn btn-secondary btn-sm rounded-2 fw-bold"
                                    onClick={navigateToTeamList}
                                    disabled={isSaving}
                                >
                                    Back
                                </Button>
                                <Button
                                    className="btn btn-primary btn-sm px-3 fw-bold rounded-2"
                                    onClick={saveLeadership}
                                    disabled={isSaving || isLoading}
                                >
                                    {isSaving ? 'SAVING...' : 'SAVE CHANGES'}
                                </Button>
                            </div>
                        </div>

                    </div>
                </div>
            </Card>
        </>
    );
}