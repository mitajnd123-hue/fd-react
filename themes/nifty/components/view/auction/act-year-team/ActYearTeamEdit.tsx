'use client';

import { useActivityTeamEditView } from "@/hooks/auction/act-year-team/useActivityTeamEditView";
import Card from "@/themes/nifty/components/ui-element/Card";
import Button from "@/themes/nifty/components/ui-element/Button";
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import RoleSelector from './components/RoleSelector';
import { useTranslations } from "next-intl";
import Link from "next/link";

export default function ActivityYearTeamEditView() {
    const t = useTranslations();
    const ta = useTranslations('auction');
    const {
        team,
        isLoading,
        isGuardChecking,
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
        routes,
    } = useActivityTeamEditView();

    if (isGuardChecking) {
        return (
            <div className="min-vh-100 d-flex align-items-center justify-content-center">
                <BallSpinLoading />
            </div>
        );
    }

    if (!team) {
        return (
            <Card className="border-0 shadow-sm rounded-3 mb-4 atc-red">
                <div className="p-4 text-danger">{ta('actYearTeam.teamNotFound')}</div>
                <Link
                    href={routes.list}
                    className="btn btn-link btn-sm text-body-secondary fw-bold p-0"
                >
                    {t('common.back')}
                </Link>
            </Card>
        );
    }

    return (
        <>
            {/* Header block uses centralized page routes for maintainability. */}
            <PageHeader
                title={ta('actYearTeam.editLeadershipRoles')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: ta('actYearTeam.title'), url: routes.list },
                    { label: ta('actYearTeam.editLeadershipRoles'), active: true },
                ]}
            />
            <Card className={`border-0 shadow-sm rounded-4 mb-4 mt-1 atc-${team.toLowerCase()}`}>
                <div className="row g-0">

                    {/* Header */}
                    <div className="d-flex align-items-center justify-content-center py-3 atc-card-dark rounded-top-4 ">
                        <div className="text-center d-flex fs-2 fw-bold">
                            <div className="border-end pe-2 opacity-50">{ta('actYearTeam.teamPrefix')}</div>
                            <div className="ps-2">{team.toUpperCase()}</div>
                        </div>
                    </div>

                    {/* Responsive Content Area */}
                    <div className="d-flex flex-column">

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
                                        label={ta('actYearTeam.captain')}
                                        color="primary"
                                        classes="atc-blue-gradient"
                                        options={playerOptions}
                                        value={captain}
                                        onChange={setCaptain}
                                    />

                                    <RoleSelector
                                        label={ta('actYearTeam.viceCaptain')}
                                        color="warning"
                                        classes="atc-orange-gradient"
                                        options={playerOptions}
                                        value={viceCaptain}
                                        onChange={setViceCaptain}
                                    />

                                    <RoleSelector
                                        label={ta('actYearTeam.mentor')}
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
                        <div className="px-4 pb-3 d-flex justify-content-end align-items-center">
                            <div className="d-flex align-items-center gap-3">
                                <Link
                                    href={routes.list}
                                    className={`btn btn-outline-secondary${isSaving ? ' disabled' : ''}`}
                                    aria-disabled={isSaving}
                                >
                                    {t('common.back')}
                                </Link>
                                <Button
                                    className="btn btn-primary"
                                    onClick={saveLeadership}
                                    disabled={isSaving || isLoading}
                                >
                                    {isSaving ? ta('actYearTeam.saving') : ta('actYearTeam.saveChanges')}
                                </Button>
                            </div>
                        </div>

                    </div>
                </div>
            </Card>
        </>
    );
}