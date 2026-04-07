import Card from '@/themes/nifty/components/ui-element/Card';
import { TeamStatsCardProps } from '@/hooks/auction/act-year-team/interface/activityInterface';
import { useTranslations } from 'next-intl';


export default function TeamStatsCard({ totalPlayers, boys, girls }: TeamStatsCardProps) {
  const ta = useTranslations('auction');
  return (
    <Card className="border-0 shadow-sm rounded-4 mb-3">
      <div className="card-body p-3">
        <h6 className="text-uppercase fw-bold text-body-secondary mb-3 small">{ta('actYearTeam.teamStatistics')}</h6>
        <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
          <span className="text-body-secondary">{ta('actYearTeam.totalPlayers')}</span>
          <span className="badge bg-primary rounded-pill">{totalPlayers}</span>
        </div>
        <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
          <span className="text-body-secondary">{ta('actYearTeam.boys')}</span>
          <span className="badge bg-info rounded-pill">{boys}</span>
        </div>
        <div className="d-flex justify-content-between align-items-center">
          <span className="text-body-secondary">{ta('actYearTeam.girls')}</span>
          <span className="badge bg-danger rounded-pill">{girls}</span>
        </div>
      </div>
    </Card>
  );
}
