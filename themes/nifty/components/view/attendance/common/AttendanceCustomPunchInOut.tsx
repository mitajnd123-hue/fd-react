import PageHeader from "@/themes/nifty/components/common/PageHeader";
import { useTranslations } from "next-intl";
import {
    getCurrentLocalDateTime, toInputTime, useAttendanceCustomPunch, useAttendanceCustomPunchForm, type CustomPunchFormState,
    type CustomPunchPayload,
} from "@/hooks/attendance/me/useAttendancePunch";


export default function AttendanceCustomPunchInOut() {
    const t = useTranslations();
    const {
        punchType, date, time, amPm, message, isPending, todayDate, isPunchInNext, nextActionTitle, nextActionHint, setDate, setTime,
        handleSubmit, isTimeValid, validationMessage
    } = useAttendanceCustomPunchForm();

    return (
        <>
            <PageHeader
                title={t('followBack.me.punch-in-out')}
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: t('followBack.me.attendance'), url: '/attendance', active: true },
                    { label: t('followBack.me.punch-in-out'), active: true }
                ]}
            />
            <div className="card mb-4">
                <div className="card-header">
                    <h5 className="card-title mb-0 justify-content-center d-flex fw-bold fs-2">Custom Punch In/Out</h5>
                </div>
                <div className="card-body">
                    <form onSubmit={(e) => e.preventDefault()}>
                        <div className={`alert ${isPunchInNext ? "alert-success" : "alert-danger"} py-2 mb-3`} role="alert">
                            <div className="fw-semibold">{nextActionTitle}</div>
                            <div className="small">{nextActionHint}</div>
                        </div>

                        <div className="row g-3 mt-2 align-items-end">
                            <div className="col-lg-3 col-md-6">
                                <label className="form-label">Punch Type</label>
                                <select
                                    className="form-select"
                                    value={punchType}
                                    disabled
                                >
                                    <option value="in">Punch In</option>
                                    <option value="out">Punch Out</option>
                                </select>
                            </div>

                            <div className="col-lg-3 col-md-6">
                                <label className="form-label">Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={date}
                                    max={todayDate}
                                    onChange={(e) => {
                                        const selectedDate = e.target.value;
                                        if (selectedDate <= todayDate) {
                                            setDate(selectedDate);
                                        }
                                    }}
                                />
                            </div>

                            <div className="col-lg-3 col-md-6">
                                <label className="form-label">Time</label>
                                <div className="input-group">
                                    <input
                                        type="time"
                                        step="1"
                                        className="form-control"
                                        value={time}
                                        onChange={(e) => setTime(e.target.value)}
                                        onBlur={(e) => setTime(e.target.value)}
                                    />
                                    {amPm ? <span className="input-group-text">{amPm}</span> : null}
                                </div>
                            </div>

                            <div className="col-lg-3 col-md-6 d-grid">
                                <label className="form-label d-none d-md-block">&nbsp;</label>
                                <button
                                    type="button"
                                    className={`btn ${isPunchInNext ? "btn-success" : "btn-danger"}`}
                                    onClick={handleSubmit}
                                    disabled={isPending || !isTimeValid}
                                >
                                    {isPending ? "Saving..." : isPunchInNext ? "Punch In" : "Punch Out"}
                                </button>
                            </div>
                        </div>
                        {validationMessage ? (
                            <div className="mt-3 small text-danger">{validationMessage}</div>
                        ) : null}
                        {message ? <div className="mt-3 small">{message}</div> : null}
                    </form>
                </div>
            </div>
        </>
    );
}
