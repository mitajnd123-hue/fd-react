import Card from "../../ui-element/Card";
import SettingsLayouts from "./SettingsLayouts";
import SettingsSidebars from "./SettingsSidebars";
import SettingsColors from "./SettingsColors";
import PageHeader from "../../common/PageHeader";
import { useTranslations } from "next-intl";




export default function Preference() {
    const t = useTranslations();
    return (
        <>
            <PageHeader
                title={t('navigation.preference')}
                breadcrumbs={[
                    { label: <i className="pli-home" aria-label="Home"></i>, url: '/' },
                    { label: 'Settings', active: true },
                    { label: 'Preference', active: true }
                ]}
            />
            <Card>

                <div className="card-body">
                    <div
                        id="_dm-settingsContainer"
                        className="_dm-settings "
                        tabIndex={-1}
                    >

                        <div className="offcanvas-body py-0">
                            <div className="_dm-settings-container__content row">
                                <SettingsLayouts />
                                <SettingsSidebars />
                                <SettingsColors />
                            </div>
                        </div>
                    </div>
                </div>


            </Card></>
    );
}