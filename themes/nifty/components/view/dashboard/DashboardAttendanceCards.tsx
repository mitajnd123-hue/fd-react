import type { DashboardAttendanceCardsProps } from "@/hooks/dashboard/interface/dashboardInterface";

export default function DashboardAttendanceCards({ stats, cards }: DashboardAttendanceCardsProps) {
    return (
        <>
            {cards.map((card) => (
                <div className="col-lg-3 col-md-6" key={card.id}>
                    {/* <div className={`card shadow-sm border-0 h-100 overflow-hidden ${card.cardClass}`}>
                        <div className="card-body p-4 position-relative">
                            <div className="d-flex align-items-center justify-content-between mb-2">
                                <h5 className="">{card.title}</h5>
                                <div className={`d-flex align-items-center justify-content-center ${card.iconWrapperClass}`}>
                                    <i className={card.iconClass}></i>
                                </div>
                            </div>
                            <h3 className="mb-0 fw-bold">{stats[card.valueKey]}</h3>
                        </div>
                        <div className={card.footerClass}></div>
                    </div> */}
                </div>
            ))}
        </>
    );
}