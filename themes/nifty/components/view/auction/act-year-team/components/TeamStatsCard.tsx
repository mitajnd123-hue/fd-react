import Card from '@/themes/nifty/components/ui-element/Card';
import { TeamStatsCardProps } from '@/hooks/auction/act-year-team/interface/activityInterface';


export default function TeamStatsCard({ totalPlayers, boys, girls }: TeamStatsCardProps) {
  return (
    <Card className="border-0 shadow-sm rounded-4 mb-3">
      <div className="card-body p-3">
        <h6 className="text-uppercase fw-bold text-body-secondary mb-3 small">Team Statistics</h6>
        <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
          <span className="text-body-secondary">Total Players</span>
          <span className="badge bg-primary rounded-pill">{totalPlayers}</span>
        </div>
        <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
          <span className="text-body-secondary">Boys</span>
          <span className="badge bg-info rounded-pill">{boys}</span>
        </div>
        <div className="d-flex justify-content-between align-items-center">
          <span className="text-body-secondary">Girls</span>
          <span className="badge bg-danger rounded-pill">{girls}</span>
        </div>
      </div>
    </Card>
  );
}
