import type { ContactInfoProps } from '@/hooks/profile/interface/userProfileInterface';
import { useTranslations } from 'next-intl';


const DetailItem = ({ label, value, icon, className = "col-md-6", subValue }: { label: string; value: string | number; icon?: string; className?: string; subValue?: string }) => (
    <div className={className}>
        <div className="d-flex align-items-start gap-3">
            {icon && (
                <div className="flex-shrink-0 mt-1">
                    <div className="d-flex align-items-center justify-content-center bg-light text-primary rounded-circle" style={{ width: '32px', height: '32px' }}>
                        <i className={`${icon} fs-5`}></i>
                    </div>
                </div>
            )}
            <div>
                <div className="text-muted small mb-1">{label}</div>
                <div className="fw-semibold text-break">{value}</div>
                {subValue && <div className="text-muted small mt-1">{subValue}</div>}
            </div>
        </div>
    </div>
);

export default function ContactInfo({ data }: ContactInfoProps) {

    const t = useTranslations();
    
    return (
        <div className="card shadow-sm border-0 h-100">
            <div className="card-body p-4">
                <h5 className="card-title fw-bold mb-4 text-primary d-flex align-items-center gap-2 border-bottom pb-3">
                    <span className="d-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle" style={{ width: '40px', height: '40px' }}>
                        <i className="pli-phone fs-4"></i>
                    </span>
                    {t("profile.menu.profileData.contactInformation.title")}
                </h5>
                <div className="row g-4">
                    <DetailItem label={t("profile.menu.profileData.contactInformation.personalEmail")} value={data.personalEmail} icon="pli-mail" />
                    <DetailItem label={t("profile.menu.profileData.contactInformation.phoneNumber")} value={data.phone} icon="pli-phone" />
                    {/* <DetailItem
                        label={t("profile.menu.profileData.contactInformation.emergencyContact")}
                        value={data.emergencyContactName}
                        subValue={data.emergencyContact}
                        icon="pli-bell"
                    /> */}
                    <DetailItem
                        label={t("profile.menu.profileData.contactInformation.emergencyContact")}
                        value={data.phone}
                        icon="pli-bell"
                    />
                    <DetailItem label={t("profile.menu.profileData.contactInformation.currentAddress")} value={data.currentAddress} icon="pli-home" />
                </div>
            </div>
        </div>
    );
}
