import Card from '@/themes/nifty/components/ui-element/Card';
import Image from 'next/image';

interface TeamMentorCardProps {
  fullName: string;
  empNumber: number | null;
  profilePicture?: string;
}

export default function TeamMentorCard({ fullName, empNumber, profilePicture }: TeamMentorCardProps) {
  return (
    <Card className="border-0 shadow-sm rounded-4">
      <div className="card-body p-3">
        <h6 className="text-uppercase fw-bold text-body-secondary mb-2 small">Team Mentor</h6>
        <div className="d-flex align-items-center gap-2">
          {profilePicture ? (
            <Image src={profilePicture} width={40} height={40} alt={fullName} className="rounded-circle" style={{ objectFit: 'cover' }} />
          ) : (
            <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
              <i className="psi-male fs-5 text-primary" />
            </div>
          )}
          <div className="flex-grow-1">
            <div className="fw-bold text-body-emphasis">{fullName}</div>
            {empNumber && <small className="text-body-secondary">Emp #{empNumber}</small>}
          </div>
        </div>
      </div>
    </Card>
  );
}
