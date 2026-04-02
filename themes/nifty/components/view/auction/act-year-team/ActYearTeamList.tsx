"use client";

import { useActivityTeamListView } from "@/hooks/auction/act-year-team/useActivityTeamListView";
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import BallSpinLoading from "@/themes/nifty/components/common/BallSpinLoading";
import Button from "@/themes/nifty/components/ui-element/Button";
import ActivityYearTeamCard from "./components/ActYearTeamCard";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

export default function ActivityYearTeamListView() {
    const t = useTranslations();
    const ta = useTranslations('auction');
    const router = useRouter();
    const {
        selectedYear,
        onYearChange,
        yearOptions,
        teams,
        routes,
        isLoading,
        formatYearLabel,
        deleteTeam,
        setNavigationContext,
        openDeleteModal,
        closeDeleteModal,
        isDeleteModalOpen,
    } = useActivityTeamListView();

    return (
        <>
            <PageHeader
                title={ta('actYearTeam.title')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: "/" },
                    { label: ta('actYearTeam.title'), active: true },
                ]}
            />

            <div className="pt-3">
                <div className="d-flex gap-2 mb-3 position-relative z-3">
                    {yearOptions.map((year) => (
                        <Button
                            key={year}
                            className={`btn px-4 py-2 rounded-3 fw-bold shadow-sm ${selectedYear === year ? "btn-primary border border-light" : "btn-outline-light"}`}
                            onClick={() => onYearChange(year)}
                        >
                            {formatYearLabel(year)}
                        </Button>
                    ))}
                </div>

                {isLoading && (
                    <div className="py-5 d-flex justify-content-center align-items-center">
                        <BallSpinLoading />
                    </div>
                )}

                {!isLoading && (
                    <div className="row g-4 mt-1">
                        {teams.map((team, idx) => (
                            <div key={String(team.id)} className="col-12 col-sm-6 col-lg-4 col-xl-3 hv-grow">
                                <ActivityYearTeamCard
                                    team={team}
                                    index={idx}
                                    showDeleteModal={isDeleteModalOpen(team)}
                                    onPlayersClick={() => { 
                                        setNavigationContext(team);
                                        router.push(routes.players);
                                    }}
                                    onEditClick={() => {
                                        setNavigationContext(team);
                                        router.push(routes.edit);
                                    }}
                                    onOpenDelete={() => openDeleteModal(team)}
                                    onCloseDelete={closeDeleteModal}
                                    onConfirmDelete={() => deleteTeam(team)}
                                />
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </>
    );
}
