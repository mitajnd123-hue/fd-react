'use client';


import React from 'react';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import Button from '@/themes/nifty/components/ui-element/Button';
import Select from '@/themes/nifty/components/ui-element/Select';
import Input from '@/themes/nifty/components/ui-element/Input';
import FormGroup from '@/themes/nifty/components/ui-element/FormGroup';
import BallSpinLoading from '@/themes/nifty/components/common/BallSpinLoading';
import AuctionPlayerCard from './components/AuctionPlayerCard';
import { useAuctionPlayers } from '@/hooks/auction/players/useAuctionPlayers';

const AuctionPlayersList: React.FC = () => {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const {
        year,
        effectiveYear,
        setYear,
        categoryId,
        setCategoryId,
        categories,
        years,
        playerName,
        setPlayerName,
        teamPlayers,
        totalCount,
        isLoading,
        hasNextPage,
        isFetchingMore,
        fetchNextPage,
        goToAddPage,
        sentinelRef,
        initialLoadDone,
        manualLoadMore,
        handleManualLoadMore,
    } = useAuctionPlayers('list');

    return (
        <>
            <PageHeader
                title="Auction Players"
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: 'Auction Players', active: true },
                ]}
            />

            <Card className="shadow-sm bg-light bg-opacity-75 rounded-4 border-0">
                <div className="card-body top-5 sticky">
                    <div className="mb-3">
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 gap-md-4">
                            <div className="text-muted mb-2 mb-md-0">
                                Showing <b>{teamPlayers.length}</b> of <b>{totalCount}</b> players
                            </div>
                            <form className="d-flex flex-wrap align-items-center gap-2 w-100 w-md-auto" role="search" onSubmit={e => e.preventDefault()}>
                                <FormGroup className="mb-0" id="auction-year">
                                    <Select
                                        id="auction-year"
                                        className="form-select form-select"
                                        value={effectiveYear}
                                        onChange={e => {
                                            setCategoryId('');
                                            setYear(e.target.value);
                                        }}
                                        options={
                                            (years && years.length > 0)
                                                ? years.map((y: { year_code?: string; year?: string }) => ({
                                                    label: y.year || y.year_code || '',
                                                    value: y.year_code || y.year || ''
                                                }))
                                                : []
                                        }
                                    />
                                </FormGroup>
                                <FormGroup className="mb-0" id="auction-category">
                                    <Select
                                        id="auction-category"
                                        className="form-select form-select"
                                        value={categoryId}
                                        onChange={e => setCategoryId(e.target.value)}
                                        options={[
                                            { label: 'All Categories', value: '' },
                                            ...categories.map((category) => ({
                                                label: category.category_name,
                                                value: String(category.id)
                                            }))
                                        ]}
                                    />
                                </FormGroup>
                                <FormGroup className="mb-0 flex-grow-1" id="auction-player-search">
                                    <Input
                                        id="auction-player-search"
                                        type="text"
                                        className="form-control form-control"
                                        placeholder="Search by player name"
                                        value={playerName}
                                        onChange={e => setPlayerName(e.target.value)}
                                        autoComplete="off"
                                    />
                                </FormGroup>
                                <Button className="btn btn-success btn px-3" type="button" onClick={goToAddPage} style={{ whiteSpace: 'nowrap' }}>
                                    <i className="pli-plus me-1" /> Add Players
                                </Button>
                            </form>
                        </div>
                    </div>

                    <div className="position-relative">
                        {isLoading ? (
                            <div className="d-flex justify-content-center align-items-center py-5">
                                <BallSpinLoading />
                            </div>
                        ) : (
                            <>
                                <div className="row g-3">
                                    {teamPlayers.length === 0 ? (
                                        <div className="col-12">
                                            <div className="alert alert-warning mb-0">
                                                No team players found for the selected filters.
                                            </div>
                                        </div>
                                    ) : (
                                        teamPlayers.map((player) => (
                                            <AuctionPlayerCard
                                                key={player.id}
                                                id={player.id}
                                                name={player.full_name || player.name}
                                                empNumber={player.emp_number}
                                                categoryName={player.category_name}
                                                profilePicture={player.profile_picture}
                                                basePath={basePath}
                                            />
                                        ))
                                    )}
                                </div>

                                {/* Show Load More button after first 9, then switch to infinite scroll */}
                                {!manualLoadMore && initialLoadDone && hasNextPage && (
                                    <div className="d-flex justify-content-center py-3">
                                        <Button className="btn btn-primary px-4" onClick={handleManualLoadMore} disabled={isFetchingMore}>
                                            {isFetchingMore ? <BallSpinLoading /> : 'Load More'}
                                        </Button>
                                    </div>
                                )}

                                {/* Infinite scroll sentinel only after manual load more */}
                                {manualLoadMore && <div ref={sentinelRef} className="py-1" />}

                                {isFetchingMore && (
                                    <div className="d-flex justify-content-center py-3">
                                        <BallSpinLoading />
                                    </div>
                                )}

                                {!hasNextPage && teamPlayers.length > 0 && (
                                    <p className="text-center text-muted small mt-3 mb-0">
                                        All {totalCount} players loaded
                                    </p>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </Card>
        </>
    );
};

export default AuctionPlayersList;
