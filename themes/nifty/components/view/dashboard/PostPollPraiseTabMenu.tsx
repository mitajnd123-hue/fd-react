
import { memo, useState } from "react";
import Card from "../../ui-element/Card";

type TabKey = 'post' | 'poll' | 'praise';

type PostPollPraiseState = {
    activeTab: TabKey;
    postFocused: boolean;
    postValue: string;
    postAudience: string;
    pollFocused: boolean;
    pollQuestion: string;
    pollOptions: string[];
    pollExpiry: string;
    pollNotify: boolean;
    pollAnonymous: boolean;
    pollAudience: string;
    praiseFocused: boolean;
    praiseEmployee: string;
    praiseReason: string;
    praiseBadge: string;
    praiseProject: string;
    praiseAudience: string;
    praiseAttachment: File[];
};

function PostPollPraiseTabMenu() {
    const [state, setState] = useState<PostPollPraiseState>({
        activeTab: 'post',
        postFocused: false,
        postValue: '',
        postAudience: 'Organization',
        pollFocused: false,
        pollQuestion: '',
        pollOptions: ['', '', ''],
        pollExpiry: '',
        pollNotify: false,
        pollAnonymous: false,
        pollAudience: 'Organization',
        praiseFocused: false,
        praiseEmployee: '',
        praiseReason: '',
        praiseBadge: '',
        praiseProject: '',
        praiseAudience: 'Organization',
        praiseAttachment: [],
    });

    const updateState = (updates: Partial<PostPollPraiseState>) => {
        setState(prev => ({ ...prev, ...updates }));
    };

    // --- Handlers ---
    // Tab change resets all focus
    const handleTabChange = (tab: TabKey) => {
        updateState({
            activeTab: tab,
            postFocused: false,
            pollFocused: false,
            praiseFocused: false,
        });
    };

    // Poll option helpers
    const handlePollOptionChange = (idx: number, value: string) => {
        setState(prev => ({
            ...prev,
            pollOptions: prev.pollOptions.map((opt, i) => (i === idx ? value : opt)),
        }));
    };
    const handleAddPollOption = () => {
        setState(prev => ({
            ...prev,
            pollOptions: [...prev.pollOptions, ''],
        }));
    };
    const handleRemovePollOption = (idx: number) => {
        setState(prev => ({
            ...prev,
            pollOptions: prev.pollOptions.length > 2
                ? prev.pollOptions.filter((_, i) => i !== idx)
                : prev.pollOptions,
        }));
    };
    const resetPoll = () => {
        updateState({
            pollFocused: false,
            pollQuestion: '',
            pollOptions: ['', '', ''],
            pollExpiry: '',
            pollNotify: false,
            pollAnonymous: false,
            pollAudience: 'Organization',
        });
    };

    // Praise reset
    const resetPraise = () => {
        updateState({
            praiseFocused: false,
            praiseEmployee: '',
            praiseReason: '',
            praiseBadge: '',
            praiseProject: '',
            praiseAudience: 'Organization',
            praiseAttachment: [],
        });
    };

    return (
        <>
            {/* Tab Menu */}
            <div className="d-flex align-items-center border-bottom px-4 pt-3 pb-0 gap-4 postPollTabMenu">
                <button
                    className={`btn btn-link px-0 py-2 d-flex align-items-center gap-1 text-decoration-none ${state.activeTab === 'post' ? 'text-primary border-bottom' : 'text-muted'}`}
                    onClick={() => handleTabChange('post')}
                >
                    <i className="pli-pen-5"></i>
                    <span>Post</span>
                </button>
                <button
                    className={`btn btn-link px-0 py-2 d-flex align-items-center gap-1 text-decoration-none ${state.activeTab === 'poll' ? 'text-success border-bottom' : 'text-muted'}`}
                    onClick={() => handleTabChange('poll')}
                >
                    <i className="pli-bar-chart"></i>
                    <span>Poll</span>
                </button>
                <button
                    className={`btn btn-link px-0 py-2 d-flex align-items-center gap-1 text-decoration-none ${state.activeTab === 'praise' ? 'text-warning border-bottom' : 'text-muted'}`}
                    onClick={() => handleTabChange('praise')}
                >
                    <i className="pli-medal"></i>
                    <span>Praise</span>
                </button>
            </div>

            {/* Fixed height, scrollable content */}
            <div className="px-4 py-3 overflow-auto postPollTabContent">
                {/* --- Post Tab --- */}
                {state.activeTab === 'post' && (
                    <div>
                        {!state.postFocused ? (
                            <input
                                placeholder="Write your post here and mention your peers"
                                onFocus={() => updateState({ postFocused: true })}
                                value={state.postValue}
                                onChange={e => updateState({ postValue: e.target.value })}
                                className="form-control mb-0 dashboardCursorPointer"
                            />
                        ) : (
                            <Card className="shadow-sm border-0">
                                <div className="card-body p-3">
                                <textarea
                                    className="form-control mb-2 border-0 shadow-none dashboardNoResize"
                                    placeholder="Write your post here and mention your peers"
                                    rows={3}
                                    autoFocus
                                    value={state.postValue}
                                    onChange={e => updateState({ postValue: e.target.value })}
                                />
                                <div className="d-flex align-items-center justify-content-between mt-2">
                                    <div className="d-flex align-items-center gap-2">
                                        {/* Attachments, Emoji, etc. */}
                                        <button className="btn btn-link p-0" tabIndex={-1} type="button">📎</button>
                                        <button className="btn btn-link p-0" tabIndex={-1} type="button">😊</button>
                                        <button className="btn btn-link p-0" tabIndex={-1} type="button">#</button>
                                    </div>
                                    <div className="d-flex align-items-center gap-2">
                                        <select className="form-select form-select-sm dashboardSelectSm" value={state.postAudience} onChange={e => updateState({ postAudience: e.target.value })}>
                                            <option>Organization</option>
                                            <option>Department</option>
                                            <option>Team</option>
                                        </select>
                                        <button className="btn btn-light border me-2" type="button" onClick={() => updateState({ postFocused: false, postValue: '', postAudience: 'Organization' })}>Cancel</button>
                                        <button className="btn btn-primary" disabled={!state.postValue.trim()}>Post</button>
                                    </div>
                                </div>
                                </div>
                            </Card>
                        )}
                    </div>
                )}

                {/* --- Poll Tab --- */}
                {state.activeTab === 'poll' && (
                    <div>
                        {!state.pollFocused ? (
                            <input
                                className="form-control mb-0 dashboardCursorPointer"
                                placeholder="Title of the Poll"
                                onFocus={() => updateState({ pollFocused: true })}
                                value={state.pollQuestion}
                                onChange={e => updateState({ pollQuestion: e.target.value })}
                            />
                        ) : (
                            <Card className="shadow-sm border-0">
                                <div className="card-body p-3">
                                <div className="mb-2">
                                    <label className="form-label fw-medium dashboardFormLabelMd">What this poll is about</label>
                                    <textarea
                                        className="form-control border-0 shadow-none dashboardNoResize"
                                        placeholder="Title of the Poll"
                                        rows={2}
                                        autoFocus
                                        value={state.pollQuestion}
                                        onChange={e => updateState({ pollQuestion: e.target.value })}
                                    />
                                </div>
                                <div className="mb-2">
                                    {state.pollOptions.map((opt, idx) => (
                                        <div className="input-group mb-1" key={idx}>
                                            <input
                                                className="form-control"
                                                placeholder={`Option ${idx + 1}`}
                                                value={opt}
                                                onChange={e => handlePollOptionChange(idx, e.target.value)}
                                            />
                                            {state.pollOptions.length > 2 && (
                                                <button className="btn btn-outline-danger" type="button" onClick={() => handleRemovePollOption(idx)}>-</button>
                                            )}
                                        </div>
                                    ))}
                                    <button className="btn btn-link text-success px-0" type="button" onClick={handleAddPollOption}>+ Add Option</button>
                                </div>
                                <div className="row mb-2 align-items-center">
                                    <div className="col-auto">
                                        <label className="form-label mb-0 me-2">Expiry</label>
                                        <input type="date" className="form-control form-control-sm d-inline-block dashboardDateInputSm" value={state.pollExpiry} onChange={e => updateState({ pollExpiry: e.target.value })} />
                                    </div>
                                    <div className="col-auto">
                                        <div className="form-check form-check-inline">
                                            <input className="form-check-input" type="checkbox" checked={state.pollNotify} onChange={e => updateState({ pollNotify: e.target.checked })} id="pollNotify" />
                                            <label className="form-check-label" htmlFor="pollNotify">Notify</label>
                                        </div>
                                        <div className="form-check form-check-inline">
                                            <input className="form-check-input" type="checkbox" checked={state.pollAnonymous} onChange={e => updateState({ pollAnonymous: e.target.checked })} id="pollAnonymous" />
                                            <label className="form-check-label" htmlFor="pollAnonymous">Anonymous</label>
                                        </div>
                                    </div>
                                </div>
                                <div className="d-flex align-items-center justify-content-between mt-2">
                                    <div className="d-flex align-items-center gap-2">
                                        <select className="form-select form-select-sm dashboardSelectSm" value={state.pollAudience} onChange={e => updateState({ pollAudience: e.target.value })}>
                                            <option>Organization</option>
                                            <option>Department</option>
                                            <option>Team</option>
                                        </select>
                                    </div>
                                    <div className="d-flex align-items-center gap-2">
                                        <button className="btn btn-light border me-2" type="button" onClick={resetPoll}>Cancel</button>
                                        <button className="btn btn-success" disabled={!state.pollQuestion.trim() || state.pollOptions.filter(opt => opt.trim()).length < 2}>Post</button>
                                    </div>
                                </div>
                                </div>
                            </Card>
                        )}
                    </div>
                )}

                {/* --- Praise Tab --- */}
                {state.activeTab === 'praise' && (
                    <div>
                        {!state.praiseFocused ? (
                            <input
                                className="form-control mb-0 dashboardCursorPointer"
                                placeholder="Give praise from here"
                                onFocus={() => updateState({ praiseFocused: true })}
                                value={state.praiseReason}
                                onChange={e => updateState({ praiseReason: e.target.value })}
                            />
                        ) : (
                            <Card className="shadow-sm border-0">
                                <div className="card-body p-3">
                                <input
                                    className="form-control mb-2"
                                    placeholder="Search Employee"
                                    value={state.praiseEmployee}
                                    onChange={e => updateState({ praiseEmployee: e.target.value })}
                                />
                                <textarea
                                    className="form-control mb-2"
                                    placeholder="What did the employee do to deserve the praise"
                                    rows={2}
                                    value={state.praiseReason}
                                    onChange={e => updateState({ praiseReason: e.target.value })}
                                />
                                <div className="d-flex align-items-center mb-2">
                                    <div className="me-3 text-center dashboardBadgePreview">
                                        <div className="bg-light border rounded dashboardBadgePreviewIcon">
                                            <i className="pli-medal fs-2 text-secondary"></i>
                                        </div>
                                        <small className="text-muted">Select badge</small>
                                    </div>
                                    <div className="flex-grow-1">
                                        <label className="form-label mb-1">Projects (optional)</label>
                                        <select className="form-select" value={state.praiseProject} onChange={e => updateState({ praiseProject: e.target.value })}>
                                            <option value="">Select project</option>
                                            <option value="Project A">Project A</option>
                                            <option value="Project B">Project B</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="mb-2">
                                    <label className="form-label mb-1">Add Attachment</label>
                                    <input type="file" className="form-control" multiple onChange={e => updateState({ praiseAttachment: Array.from(e.target.files || []) })} />
                                    <small className="text-muted">Max number of files allowed is 5</small>
                                </div>
                                <div className="d-flex align-items-center justify-content-between mt-2">
                                    <div className="d-flex align-items-center gap-2">
                                        <select className="form-select form-select-sm dashboardSelectSm" value={state.praiseAudience} onChange={e => updateState({ praiseAudience: e.target.value })}>
                                            <option>Organization</option>
                                            <option>Department</option>
                                            <option>Team</option>
                                        </select>
                                    </div>
                                    <div className="d-flex align-items-center gap-2">
                                        <button className="btn btn-light border me-2" type="button" onClick={resetPraise}>Cancel</button>
                                        <button className="btn btn-warning text-white" disabled={!state.praiseEmployee.trim() || !state.praiseReason.trim()}>Post</button>
                                    </div>
                                </div>
                                </div>
                            </Card>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}

export default memo(PostPollPraiseTabMenu);