import SettingsLayouts from "./SettingsLayouts";
import SettingsSidebars from "./SettingsSidebars";
import SettingsColors from "./SettingsColors";
import Button from '../../ui-element/Button';

export default function SettingsOffcanvas() {
  return (
    <div
      id="_dm-settingsContainer"
      className="_dm-settings-container offcanvas offcanvas-end rounded-start"
      tabIndex={-1}
    >
      <Button
        id="_dm-settingsToggler"
        className="_dm-btn-settings btn btn-sm btn-danger p-2 rounded-0 rounded-start shadow-none"
        type="button"
        data-bs-toggle="offcanvas"
        data-bs-target="#_dm-settingsContainer"
        aria-label="Customization button"
        aria-controls="#_dm-settingsContainer"
      >
        <i className="psi-gear fs-1" />
      </Button>

      <div className="offcanvas-body py-0">
        <div className="_dm-settings-container__content row">
          <SettingsLayouts />
          <SettingsSidebars />
          <SettingsColors />
        </div>
      </div>
    </div>

  );
}
