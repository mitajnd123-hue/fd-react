'use client';

import React from 'react';
import { useActivityTeamPlayersView } from '@/hooks/auction/act-year-team/useActivityTeamPlayersView';
import Card from '@/themes/nifty/components/ui-element/Card';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';
import TeamBudgetCard from './components/TeamBudgetCard';
import TeamStatsCard from './components/TeamStatsCard';
import TeamMentorCard from './components/TeamMentorCard';
import TeamPlayerCard from './components/TeamPlayerCard';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

const ActivityYearTeamPlayersView: React.FC = () => {
    const t = useTranslations();
    const ta = useTranslations('auction');
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const {
        team,
        year,
        data,
        isLoading,
        isGuardChecking,
        shouldBlockRender,
        players,
        totalBudget,
        totalSpent,
        available,
        spentPerc,
        boys,
        girls,
        totalPlayers,
        mentorProfilePicture,
        routes,
    } = useActivityTeamPlayersView();

    const formatAmount = (v: number) => v.toLocaleString('en-IN');

    if (isGuardChecking || shouldBlockRender || isLoading) {
        return (
            <div className="min-vh-100 d-flex align-items-center justify-content-center">
                <BallSpinLoading />
            </div>
        );
    }

    return (
        <>
            {/* Header block uses centralized page routes for maintainability. */}
            <PageHeader
                title={ta('actYearTeam.playersPageTitle')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: ta('actYearTeam.title'), url: routes.list },
                    { label: ta('actYearTeam.playersPageTitle'), active: true },
                ]}
            />
            <Card className={`min-vh-100 py-3 py-lg-4 bg-body-tertiary bg-opacity-50 rounded-5 rounded-sm-2 shadow-sm atc-${team.toLowerCase()}`}>
                <div className="m-1">
                    <div className="row g-4">
                        <aside className="col-12 col-lg-4 p-1 px-3 px-md-4 px-lg-5">
                            <div className="position-sticky" style={{ top: '2rem' }}>
                                <div className="mb-4">
                                    <span className="text-primary text-uppercase fw-bold small">{year || '25/26'} {ta('actYearTeam.season')}</span>
                                    <h1 className="display-6 fw-bold mt-2 mb-0 lh-1">{ta('actYearTeam.teamPrefix')}<span className="text-primary"> {team}</span></h1>
                                </div>

                                <TeamBudgetCard
                                    available={available}
                                    spentPerc={spentPerc}
                                    totalBudget={totalBudget}
                                    totalSpent={totalSpent}
                                    formatAmount={formatAmount}
                                />

                                <TeamStatsCard totalPlayers={totalPlayers} boys={boys} girls={girls} />

                                {data?.selected_team_mentor?.full_name && (
                                    <TeamMentorCard
                                        fullName={data.selected_team_mentor.full_name}
                                        empNumber={data.selected_team_mentor.emp_number}
                                        profilePicture={mentorProfilePicture}
                                    />
                                )}
                            </div>
                        </aside>

                        <section className="col-12 col-lg-8 py-2 py-lg-3 px-3 px-md-4 pe-lg-5">
                            <div className="d-flex flex-row justify-content-between align-items-start align-items-sm-center gap-2 mb-4">
                                <h4 className="fw-bold mb-0">{ta('actYearTeam.activePlayers')}</h4>

                                <Link
                                    href={routes.list}
                                    className="btn btn-link btn-sm text-body-secondary fw-bold border-1 rounded-2 border-secondary d-inline-flex align-items-center gap-2 px-2 py-1"
                                >
                                    <i className="psi-arrow-left text-body-emphasis"></i>
                                    <span className="text-body-emphasis">{ta('actYearTeam.backToTeams')}</span>
                                </Link>
                            </div>

                            <div className="row g-3">
                                {players.length === 0 ? (
                                    <div className="col-12">
                                        <div className="text-body-secondary">{ta('actYearTeam.noPlayersFound')}</div>
                                    </div>
                                ) : (
                                    players.map((p) => (
                                        <TeamPlayerCard
                                            key={p.id}
                                            id={p.id}
                                            name={p.name}
                                            role={p.role}
                                            points={p.points}
                                            activeStatus={p.active_status}
                                            profilePicture={p.profile_picture}
                                            basePath={basePath}
                                            formatAmount={formatAmount}
                                        />
                                    ))
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </Card>
        </>
    );
};

export default ActivityYearTeamPlayersView;
