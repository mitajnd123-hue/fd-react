import type { DashboardSummaryCardsProps } from "@/hooks/dashboard/interface/dashboardInterface";

export default function DashboardSummaryCards({ stats, cards }: DashboardSummaryCardsProps) {
    return (
        <>
            {cards.map((card) => (
                <div className="col-lg-4 col-md-6" key={card.id}>
                    <div className={`card shadow-sm border-0 h-100 overflow-hidden ${card.cardClass}`}>
                        <div className="card-body position-relative p-4">
                            <div className={`position-absolute ${card.bubbleClass}`}></div>
                            <div className="d-flex align-items-center justify-content-between">
                                <div>
                                    <div className="medium text-uppercase fw-semibold text-muted">{card.title}</div>
                                    <h2 className="mb-0 fw-bold">{stats[card.valueKey]}</h2>
                                </div>
                                <div className={`d-flex align-items-center justify-content-center ${card.iconWrapperClass}`}>
                                    <i className={card.iconClass}></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </>
    );
}