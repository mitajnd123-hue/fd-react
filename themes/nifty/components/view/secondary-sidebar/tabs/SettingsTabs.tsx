
import Checkbox from '../../../ui-element/Checkbox';

export default function SettingsTab() {
  return (
    <>
      <h5 className="px-3">Account Settings</h5>
      <div className="list-group list-group-borderless">
        <div className="list-group-item mb-1">
          <div className="d-flex justify-content-between mb-1">
            <label className="form-check-label text-body-emphasis stretched-link" htmlFor="_dm-sbPersonalStatus">Show my personal status</label>
            <div className="form-check form-switch">
              <Checkbox id="_dm-sbPersonalStatus" isSwitch defaultChecked bare />
            </div>
          </div>
          <small className="text-body-secondary">Lorem ipsum dolor sit amet, consectetuer adipiscing elit.</small>
        </div>
        <div className="list-group-item mb-1">
          <div className="d-flex justify-content-between mb-1">
            <label className="form-check-label text-body-emphasis stretched-link" htmlFor="_dm-sbOfflineContact">Show offline contact</label>
            <div className="form-check form-switch">
              <Checkbox id="_dm-sbOfflineContact" isSwitch bare />
            </div>
          </div>
          <small className="text-body-secondary">Aenean commodo ligula eget dolor. Aenean massa.</small>
        </div>
        <div className="list-group-item mb-1">
          <div className="d-flex justify-content-between mb-1">
            <label className="form-check-label text-body-emphasis stretched-link" htmlFor="_dm-sbInvisibleMode">Invisible Mode</label>
            <div className="form-check form-switch">
              <Checkbox id="_dm-sbInvisibleMode" isSwitch bare />
            </div>
          </div>
          <small className="text-body-secondary">Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus.</small>
        </div>
      </div>

      <h5 className="mt-5 px-3">Public Settings</h5>
      <div className="list-group list-group-borderless">
        <div className="list-group-item d-flex justify-content-between mb-1">
          <label className="form-check-label" htmlFor="_dm-sbOnlineStatus">Online Status</label>
          <div className="form-check form-switch">
            <Checkbox id="_dm-sbOnlineStatus" isSwitch defaultChecked bare />
          </div>
        </div>
        <div className="list-group-item d-flex justify-content-between mb-1">
          <label className="form-check-label" htmlFor="_dm-sbMuteNotifications">Mute Notifications</label>
          <div className="form-check form-switch">
            <Checkbox id="_dm-sbMuteNotifications" isSwitch defaultChecked bare />
          </div>
        </div>
        <div className="list-group-item d-flex justify-content-between mb-1">
          <label className="form-check-label" htmlFor="_dm-sbMyDevicesName">Show my device name</label>
          <div className="form-check form-switch">
            <Checkbox id="_dm-sbMyDevicesName" isSwitch defaultChecked bare />
          </div>
        </div>
      </div>
    </>
  );
}
