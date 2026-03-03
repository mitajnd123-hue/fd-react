// components/sidebar/Sidebar.tsx

import { useState } from "react";
import SidebarTabs from "./SidebarTabs";
import ChatTab from "./tabs/ChatTab";
import ReportsTab from "./tabs/ReportsTabs";
import SettingsTab from "./tabs/SettingsTabs";

const TAB_KEYS = ["chat", "reports", "settings"];

export default function SecondarySidebar() {
  const [activeTab, setActiveTab] = useState("chat");

  return (
    <aside className="sidebar">
      <div className="sidebar__inner scrollable-content">
        {/* Stick mode close */}
        <div className="sidebar__stuck align-items-center mb-3 px-3">
          <button
            type="button"
            className="sidebar-toggler btn-close btn-lg rounded-circle"
            aria-label="Close"
          />
          <p className="m-0 text-danger fw-bold">&lt;= Close the sidebar</p>
        </div>

        <SidebarTabs activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Tabs content */}
        <div className="tab-content sidebar__wrap" id="nav-tabContent">
          {activeTab === "chat" && (
            <div id="nav-chat" className="tab-pane fade py-4 show active" role="tabpanel" aria-labelledby="nav-chat-tab">
              <ChatTab />
            </div>
          )}
          {activeTab === "reports" && (
            <div id="nav-reports" className="tab-pane fade py-4 show active" role="tabpanel" aria-labelledby="nav-reports-tab">
              <ReportsTab />
            </div>
          )}
          {activeTab === "settings" && (
            <div id="nav-settings" className="tab-pane fade py-4 show active" role="tabpanel" aria-labelledby="nav-settings-tab">
              <SettingsTab />
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
