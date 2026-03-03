
import Button from '../../ui-element/Button';

interface SidebarTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function SidebarTabs({ activeTab, setActiveTab }: SidebarTabsProps) {
  return (
    <div className="sidebar__wrap">
      <nav>
        <div
          className="nav nav-underline nav-fill nav-component flex-nowrap border-bottom"
          id="nav-tab"
          role="tablist"
        >
          <Button
            className={`nav-link${activeTab === "chat" ? " active" : ""}`}
            id="nav-chat-tab"
            data-bs-toggle="tab"
            data-bs-target="#nav-chat"
            type="button"
            role="tab"
            aria-controls="nav-chat"
            aria-selected={activeTab === "chat"}
            onClick={() => setActiveTab("chat")}
            plain
          >
            <i className="d-block pli-speech-bubble-5 fs-3 mb-2" />
            <span>Chat</span>
          </Button>
          <Button
            className={`nav-link${activeTab === "reports" ? " active" : ""}`}
            id="nav-reports-tab"
            data-bs-toggle="tab"
            data-bs-target="#nav-reports"
            type="button"
            role="tab"
            aria-controls="nav-reports"
            aria-selected={activeTab === "reports"}
            onClick={() => setActiveTab("reports")}
            plain
          >
            <i className="d-block pli-information fs-3 mb-2" />
            <span>Reports</span>
          </Button>
          <Button
            className={`nav-link${activeTab === "settings" ? " active" : ""}`}
            id="nav-settings-tab"
            data-bs-toggle="tab"
            data-bs-target="#nav-settings"
            type="button"
            role="tab"
            aria-controls="nav-settings"
            aria-selected={activeTab === "settings"}
            onClick={() => setActiveTab("settings")}
            plain
          >
            <i className="d-block pli-wrench fs-3 mb-2" />
            <span>Settings</span>
          </Button>
        </div>
      </nav>
    </div>
  );
}
