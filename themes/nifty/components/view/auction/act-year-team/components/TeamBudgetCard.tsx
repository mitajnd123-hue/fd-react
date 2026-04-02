import Card from '@/themes/nifty/components/ui-element/Card';
import { useTranslations } from 'next-intl';

interface TeamBudgetCardProps {
  available: number;
  spentPerc: number;
  totalBudget: number;
  totalSpent: number;
  formatAmount: (value: number) => string;
}

export default function TeamBudgetCard({
  available,
  spentPerc,
  totalBudget,
  totalSpent,
  formatAmount,
}: TeamBudgetCardProps) {
  const ta = useTranslations('auction');
  return (
    <Card className="border-0 shadow-sm rounded-4 mb-3 overflow-hidden atc-act">
      <div className="card-body p-0">
        <div className="bg-opacity-50 p-3 text-center atc-card-dark">
          <small className="text-uppercase fw-bold d-block mb-1">{ta('actYearTeam.budgetStatus')}</small>
          <h2 className="fw-bold mb-0 atc-card-dark">#{formatAmount(available)}</h2>
          <small>{ta('actYearTeam.available')}</small>
        </div>

        <div className="p-3 border-bottom">
          <div className="progress mb-2" style={{ height: '8px' }}>
            <div
              className="progress-bar atc-card-dark"
              role="progressbar"
              style={{ width: `${spentPerc}%` }}
              aria-valuenow={spentPerc}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
          <div className="d-flex justify-content-between small">
            <span className="text-body-secondary">{ta('actYearTeam.budgetUsed')}: <strong className="text-body-emphasis">{spentPerc.toFixed(1)}%</strong></span>
            <span className="text-body-secondary">{ta('actYearTeam.budget')}: <strong className="text-body-emphasis">#{formatAmount(totalBudget)}</strong></span>
          </div>
        </div>

        <div className="p-3">
          <div className="row g-2 mb-2">
            <div className="col-6">
              <div className="text-center p-2 bg-light bg-opacity-50 rounded-3">
                <div className="small text-dark fw-bold mb-1">{ta('actYearTeam.totalBudget')}</div>
                <div className="fw-bold text-dark">#{formatAmount(totalBudget)}</div>
              </div>
            </div>
            <div className="col-6">
              <div className="text-center p-2 bg-light bg-opacity-50 rounded-3">
                <div className="small text-dark fw-bold mb-1">{ta('actYearTeam.budgetUsed')}</div>
                <div className="fw-bold text-danger">#{formatAmount(totalSpent)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
