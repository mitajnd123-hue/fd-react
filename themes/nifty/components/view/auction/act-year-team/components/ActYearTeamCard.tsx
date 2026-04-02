"use client";

import Card from "@/themes/nifty/components/ui-element/Card";
import Button from "@/themes/nifty/components/ui-element/Button";
import ConfirmDialog from "@/themes/nifty/components/ui-element/ConfirmDialog";
import Image from "next/image";
import { formatYearLabel } from "@/hooks/auction/act-year-team/useActivityTeamListView";
import { useTranslations } from "next-intl";

export interface ActivityYearTeamCardData {
    total_points: number;
    id: number | string;
    year: string;
    team: string;
    lead: string;
    avatarSrc: string;
    played: number;
    wins: number;
    losses: number;
    ties: number;
}

interface ActivityYearTeamCardProps {
    team: ActivityYearTeamCardData;
    index: number;
    showDeleteModal: boolean;
    onPlayersClick: () => void;
    onEditClick: () => void;
    onOpenDelete: () => void;
    onCloseDelete: () => void;
    onConfirmDelete: () => Promise<void> | void;
}

export type TeamCardData = ActivityYearTeamCardData;

export default function ActivityYearTeamCard({
    team,
    index,
    showDeleteModal,
    onPlayersClick,
    onEditClick,
    onOpenDelete,
    onCloseDelete,
    onConfirmDelete,
}: ActivityYearTeamCardProps) {
    const t = useTranslations();
    const ta = useTranslations('auction');

    return (
        <Card className={`border-0 shadow-sm transition-all hover-lift rounded-4 overflow-hidden atc-${team.team.toLowerCase()} atc-gradient-light atc-act  `}>

            {/* Header */}
            <div className="card-header border-0 p-4 pb-5 position-relative shadow-sm atc-card-dark">
                <div className="d-flex justify-content-between align-items-start">
                    <div>
                        <small className="text-uppercase fw-bold opacity-75 d-block fs-6">
                            {ta('actYearTeam.season')} {team.year}
                        </small>
                        <p className="fs-3 fw-bold mb-0">{team.team}</p>
                    </div>
                    <span className="badge rounded-pill bg-dark bg-opacity-10 fs-6">
                        #{String(index + 1).padStart(2, "0")}
                    </span>
                </div>

                {/* Profile Image */}
                <div className="position-absolute start-50 translate-middle bottom-0">
                    <span className="position-absolute top-100 start-50 translate-middle rounded-circle text-white d-inline-flex align-items-center justify-content-center z-2 hv-outline-parent hv-grow-parent">
                        <Image className="hv-oc hv-gc img-lg rounded-circle shadow-sm w-40 h-40" src={team.avatarSrc} alt="Profile Picture" loading="lazy" width={160} height={160} />
                    </span>
                </div>
            </div>

            {/* Body */}
            <div className="card-body pt-5 text-center">
                <div className="mt-2">
                    <small className="text-body-secondary fw-medium">
                        {ta('actYearTeam.leadBy')}
                    </small>
                    <h5 className="mb-0 fw-bold text-body-emphasis">{team.lead}</h5>
                </div>

                {/* Stats */}
                <div className="mt-4 p-3 rounded-4 bg-light bg-opacity-50 border mx-2 shadow-sm">
                    {/* <div className="text-uppercase fw-bold small">Points</div>
                    <div className="fw-bold h6 mb-0 text-success">{team.total_points}</div> */}
                    <h6 className="pb-2 fw-bold border-bottom">
                        {ta('actYearTeam.score')} : {team.total_points}
                    </h6>
                    <div className="row g-0 mt-2">
                        <div className="col text-center border-end text-black small">
                            <div className="fw-bold h6 mb-0 text-success">{team.wins}</div>
                            <div className="text-uppercase fw-bold small">{ta('actYearTeam.wins')}</div>
                        </div>
                        <div className="col text-center border-end text-black small">
                            <div className="fw-bold h6 mb-0">{team.ties}</div>
                            <div className="text-uppercase fw-bold small">{ta('actYearTeam.ties')}</div>
                        </div>
                        <div className="col text-center text-black small">
                            <div className="fw-bold h6 mb-0 text-danger">{team.losses}</div>
                            <div className="text-uppercase fw-bold small">{ta('actYearTeam.loss')}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="mt-auto d-flex flex-column align-items-center pb-4">
                <div className="d-flex justify-content-center gap-0 mt-1 px-2">
                    <Button
                        type="button"
                        plain
                        onClick={onPlayersClick}
                        className="btn btn-link btn-sm text-body-secondary fs-6 fw-bold rounded-2 d-inline-flex align-items-center gap-2 px-2 py-1 border-0 text-body-emphasis"
                    >
                        <span className="d-inline-block">
                            <i className="psi-male-female me-1"></i>{ta('actYearTeam.players')}
                        </span>
                    </Button>

                    <Button
                        type="button"
                        plain
                        onClick={onEditClick}
                        className="btn btn-link btn-sm text-primary fs-6 fw-bold rounded-2 d-inline-flex align-items-center gap-2 px-2 py-1 border-0"
                    >
                        <span className="d-inline-block">
                            <i className="psi-pen-5 me-1"></i> {t('common.edit')}
                        </span>
                    </Button>
                    <Button
                        type="button"
                        plain
                        onClick={onOpenDelete}
                        className="btn btn-link btn-sm text-danger fs-6 fw-bold rounded-2 d-inline-flex align-items-center gap-2 px-2 py-1 "
                    >
                        <span className="d-inline-block">
                            <i className="psi-recycling me-1"></i> {t('common.delete')}
                        </span>
                    </Button>
                </div>
            </div>

            <ConfirmDialog
                show={showDeleteModal}
                title={ta('actYearTeam.deleteTeamTitle')}
                onClose={onCloseDelete}
                onConfirm={onConfirmDelete}
                confirmText={t('common.delete')}
                cancelText={t('common.cancel')}
                confirmButtonClass="btn-danger"
            >
                <p className="mb-0">{ta('actYearTeam.deleteTeamConfirm')} <strong>{team.team}</strong>?</p>
            </ConfirmDialog>

        </Card>
    );
}
