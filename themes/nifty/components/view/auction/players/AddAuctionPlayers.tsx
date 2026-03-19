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

const AddAuctionPlayers: React.FC = () => {
    const {
        playerName,
        setPlayerName,
        categories,
        totalCount,
        isLoading,
        isAssigning,
        goToListPage,
        selectedCategory,
        setSelectedCategory,
        availablePlayers,
        selectedPlayers,
        addPlayer,
        removePlayer,
        submit,
        selectedEmpNumbersCount,
    } = useAuctionPlayers('add');

    return (
        <>
            <PageHeader
                title="Add Auction Players"
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: 'Auction Players', url: '/auction/players' },
                    { label: 'Add Players', active: true },
                ]}
            />

            <Card className="shadow-sm rounded-4 border-0">
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <div className="text-muted small">Available: {totalCount} players</div>
                        <Button type="button" className="btn btn-outline-secondary btn-sm" onClick={goToListPage}>
                            Back to Players
                        </Button>
                    </div>


                    <div className="row g-3">
                        <FormGroup className="col-12 col-md-6" label="Category *" id="auction-category">
                            <Select
                                id="auction-category"
                                className="form-select"
                                value={selectedCategory}
                                onChange={e => setSelectedCategory(e.target.value)}
                                options={[
                                    { label: 'Select Category', value: '' },
                                    ...categories.map((cat) => ({
                                        label: cat.category_name,
                                        value: String(cat.id)
                                    }))
                                ]}
                            />
                        </FormGroup>
                        <FormGroup className="col-12 col-md-6" label="Search Player" id="auction-player-search">
                            <Input
                                id="auction-player-search"
                                type="text"
                                className="form-control"
                                placeholder="Type to filter players..."
                                value={playerName}
                                onChange={e => setPlayerName(e.target.value)}
                                autoComplete="off"
                            />
                        </FormGroup>

                        {/* Selected players */}
                        <div className="col-12">
                            <label className="form-label">
                                Selected Players
                                {selectedEmpNumbersCount > 0 && (
                                    <span className="badge bg-success ms-2">{selectedEmpNumbersCount}</span>
                                )}
                            </label>
                            <div className="border rounded-3 p-2 d-flex flex-wrap gap-2 bg-light bg-opacity-50" >
                                {selectedEmpNumbersCount === 0 ? (
                                    <span className="text-muted small align-self-center ps-1">
                                        Click players below to add them here
                                    </span>
                                ) : (
                                    selectedPlayers.map((p: any) => (
                                        <span
                                            key={p.emp_number}
                                            className="badge rounded-pill d-inline-flex align-items-center gap-1 px-2 py-1 bg-success text-white"
                                            // style={{ fontSize: '0.8rem', background: 'var(--bs-success)', color: '#fff' }}
                                        >
                                            {p.name}
                                            <button
                                                type="button"
                                                className="btn-close btn-close-white ms-1"
                                                style={{ fontSize: '0.55rem' }}
                                                aria-label="Remove"
                                                onClick={() => removePlayer(Number(p.emp_number))}
                                            />
                                        </span>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Player list */}
                        <div className="col-12">
                            <label className="form-label text-body-secondary small">
                                Players list — click to select
                            </label>
                            <div className="border rounded-3 overflow-auto position-relative" style={{ maxHeight: 300 }}>
                                {isLoading ? (
                                    <div className="d-flex justify-content-center align-items-center py-4">
                                        <BallSpinLoading />
                                    </div>
                                ) : availablePlayers.length === 0 ? (
                                    <div className="text-muted small text-center py-4">
                                        {playerName
                                            ? 'No players match your search.'
                                            : 'All available players have been selected.'}
                                    </div>
                                ) : (
                                    <ul className="list-group list-group-flush">
                                        {availablePlayers.map((p: any) => (
                                            <li
                                                key={p.emp_number}
                                                className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => addPlayer(Number(p.emp_number), p.name)}
                                            >
                                                <span>{p.name}</span>
                                                <span className="text-muted small">#{p.emp_number}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            <div className="form-text">Only employees not yet in this auction are listed.</div>
                        </div>
                    </div>

                    <div className="d-flex justify-content-end gap-2 mt-4">
                        <Button type="button" className="btn btn-outline-secondary" onClick={goToListPage}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            className="btn btn-success"
                            onClick={submit}
                            disabled={!selectedCategory || selectedEmpNumbersCount === 0 || isAssigning}
                        >
                            {isAssigning
                                ? 'Saving...'
                                : `Add ${selectedEmpNumbersCount > 0 ? selectedEmpNumbersCount + ' ' : ''}Players`}
                        </Button>
                    </div>
                </div>
            </Card>
        </>
    );
};

export default AddAuctionPlayers;
