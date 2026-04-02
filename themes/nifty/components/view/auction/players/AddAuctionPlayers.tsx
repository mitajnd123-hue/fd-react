'use client';

import React from 'react';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import Button from '@/themes/nifty/components/ui-element/Button';
import Select from '@/themes/nifty/components/ui-element/Select';
import Input from '@/themes/nifty/components/ui-element/Input';
import FormGroup from '@/themes/nifty/components/ui-element/FormGroup';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';
import { useAuctionPlayers } from '@/hooks/auction/players/useAuctionPlayers';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

const AddAuctionPlayers: React.FC = () => {
    const t = useTranslations();
    const ta = useTranslations('auction');
    const {
        playerName,
        setPlayerName,
        categories,
        totalCount,
        isLoading,
        isAssigning,
        routes,
        selectedCategory,
        setSelectedCategory,
        availablePlayers,
        selectedPlayers,
        addPlayer,
        removePlayer,
        submit,
        selectedEmployeeIdsCount,
    } = useAuctionPlayers('add');

    return (
        <>
            <PageHeader
                title={ta('players.add.title')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: ta('players.title'), url: routes.list },
                    { label: ta('players.add.breadcrumb'), active: true },
                ]}
            />

            <Card className="shadow-sm rounded-4 border-0">
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <div className="text-muted small">{ta('players.add.availablePrefix')} {totalCount} {ta('players.add.availableSuffix')}</div>
                        <Link href={routes.list} className="btn btn-outline-secondary btn-sm">
                            {ta('players.backToPlayers')}
                        </Link>
                    </div>


                    <div className="row g-3">
                        <FormGroup className="col-12 col-md-6" label={`${ta('players.add.categoryLabel')} *`} id="auction-category">
                            <Select
                                id="auction-category"
                                className="form-select"
                                value={selectedCategory}
                                onChange={e => setSelectedCategory(e.target.value)}
                                options={[
                                    { label: ta('players.add.selectCategory'), value: '' },
                                    ...categories.map((cat) => ({
                                        label: cat.category_name,
                                        value: String(cat.id)
                                    }))
                                ]}
                            />
                        </FormGroup>
                        <FormGroup className="col-12 col-md-6" label={ta('players.add.searchPlayer')} id="auction-player-search">
                            <Input
                                id="auction-player-search"
                                type="text"
                                className="form-control"
                                placeholder={ta('players.add.searchPlaceholder')}
                                value={playerName}
                                onChange={e => setPlayerName(e.target.value)}
                                autoComplete="off"
                            />
                        </FormGroup>

                        {/* Selected players */}
                        <div className="col-12">
                            <label className="form-label">
                                {ta('players.add.selectedPlayers')}
                                {selectedEmployeeIdsCount > 0 && (
                                    <span className="badge bg-primary ms-2">{selectedEmployeeIdsCount}</span>
                                )}
                            </label>
                            <div className="border rounded-3 p-2 d-flex flex-wrap gap-2 bg-light bg-opacity-50" >
                                {selectedEmployeeIdsCount === 0 ? (
                                    <span className="text-muted small align-self-center ps-1">
                                        {ta('players.add.selectedHint')}
                                    </span>
                                ) : (
                                    selectedPlayers.map((p: any) => (
                                        <span
                                            key={p.employee_id}
                                            className="badge rounded-pill d-inline-flex align-items-center gap-1 px-2 py-1 bg-primary text-white"
                                        >
                                            {p.full_name}
                                            <button
                                                type="button"
                                                className="btn-close btn-close-white ms-1"
                                                style={{ fontSize: '0.55rem' }}
                                                aria-label={ta('players.add.remove')}
                                                onClick={() => removePlayer(String(p.employee_id))}
                                            />
                                        </span>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Player list */}
                        <div className="col-12">
                            <label className="form-label text-body-secondary small">
                                {ta('players.add.playersListHint')}
                            </label>
                            <div className="border rounded-3 overflow-auto position-relative" style={{ maxHeight: 300 }}>
                                {isLoading ? (
                                    <div className="d-flex justify-content-center align-items-center py-4">
                                        <BallSpinLoading />
                                    </div>
                                ) : availablePlayers.length === 0 ? (
                                    <div className="text-muted small text-center py-4">
                                        {playerName
                                            ? ta('players.add.noPlayersMatch')
                                            : ta('players.add.allPlayersSelected')}
                                    </div>
                                ) : (
                                    <ul className="list-group list-group-flush">
                                        {availablePlayers.map((p: any) => (
                                            <li
                                                key={p.employee_id}
                                                className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => addPlayer(String(p.employee_id), p.full_name)}
                                            >
                                                <span>{p.full_name}</span>
                                                <span className="text-muted small">#{p.employee_id}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            <div className="form-text">{ta('players.add.formHint')}</div>
                        </div>
                    </div>

                    <div className="d-flex justify-content-end gap-2 mt-4">
                        <Link href={routes.list} className="btn btn-outline-secondary">
                            {t('common.cancel')}
                        </Link>
                        <Button
                            type="button"
                            className="btn btn-primary"
                            onClick={submit}
                            disabled={!selectedCategory || selectedEmployeeIdsCount === 0 || isAssigning}
                        >
                            {isAssigning
                                ? t('common.loading')
                                : `${ta('players.add.addPrefix')} ${selectedEmployeeIdsCount > 0 ? `${selectedEmployeeIdsCount} ` : ''}${ta('players.add.addSuffix')}`}
                        </Button>
                    </div>
                </div>
            </Card>
        </>
    );
};

export default AddAuctionPlayers;
