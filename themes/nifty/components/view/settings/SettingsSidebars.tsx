import React from 'react';
import Checkbox from '../../ui-element/Checkbox';
import { useSidebarPreferences } from '@/hooks/preferences/usePreferences';


export default function SettingsSidebars() {

    const {
        preferences,
        isLoading,
        isStickySidebar,
        isSidebarProfileWidgetEnabled,
        sidebarNavigationMode,
        handlePreferenceChange
    } = useSidebarPreferences();

    if (isLoading || !preferences) return null;

    return (
        <div className="col-lg-3 p-4 bg-body">
            <h4 className="fw-bold pb-3 mb-2">Sidebars</h4>
            {/* OPTION : Sticky Navigation */}
            <h6 className="mb-2 pb-1">Navigation</h6>
            <div className="d-flex align-items-center pt-1 mb-2">
                <label
                    className="form-check-label flex-fill"
                    htmlFor="_dm-stickyNavCheckbox"
                >
                    Sticky navigation
                </label>
                <div className="form-check form-switch">
                    <Checkbox
                        id="_dm-stickyNavCheckbox"
                        className="ms-0"
                        autoComplete="off"
                        checked={isStickySidebar}
                        onChange={(e) => {
                            const newValue = e.target.checked;
                            handlePreferenceChange('sidebar_sticky_nav', newValue ? 1 : 0);
                        }}
                        bare={true}
                    />
                </div>
            </div>
            {/* OPTION : Navigation Profile Widget */}
            <div className="d-flex align-items-center pt-1 mb-2">
                <label
                    className="form-check-label flex-fill"
                    htmlFor="_dm-profileWidgetCheckbox"
                >
                    Widget Profile
                </label>
                <div className="form-check form-switch">
                    <Checkbox
                        id="_dm-profileWidgetCheckbox"
                        className="ms-0"
                        autoComplete="off"
                        checked={isSidebarProfileWidgetEnabled}
                        onChange={(e) => {
                            const newValue = e.target.checked;
                            handlePreferenceChange('sidebar_widget_profile', newValue ? 1 : 0);
                        }}
                        bare={true}
                    />
                </div>
            </div>
            {/* OPTION : Mini navigation mode */}
            <div className="d-flex align-items-center pt-3 mb-2">
                <label className="form-check-label flex-fill" htmlFor="_dm-miniNavRadio">
                    Min / Collapsed Mode
                </label>
                <div className="form-check form-switch">
                    <Checkbox
                        id="_dm-miniNavRadio"
                        className="ms-0"
                        type="radio"
                        value="mini"
                        checked={sidebarNavigationMode === 'mini'}
                        onChange={() => handlePreferenceChange('sidebar_navigation_mode', 'mini')}
                        name="navigation-mode"
                        autoComplete="off"
                        bare={true}
                    />
                </div>
            </div>
            {/* OPTION : Maxi navigation mode */}
            <div className="d-flex align-items-center pt-1 mb-2">
                <label className="form-check-label flex-fill" htmlFor="_dm-maxiNavRadio">
                    Max / Expanded Mode
                </label>
                <div className="form-check form-switch">
                    <Checkbox
                        id="_dm-maxiNavRadio"
                        className="ms-0"
                        type="radio"
                        value="maxi"
                        checked={sidebarNavigationMode === 'maxi'}
                        onChange={() => handlePreferenceChange('sidebar_navigation_mode', 'maxi')}
                        name="navigation-mode"
                        autoComplete="off"
                        bare={true}
                    />
                </div>
            </div>
            {/* OPTION : Push navigation mode */}
            <div className="d-flex align-items-center pt-1 mb-2">
                <label className="form-check-label flex-fill" htmlFor="_dm-pushNavRadio">
                    Push Mode
                </label>
                <div className="form-check form-switch">
                    <Checkbox
                        id="_dm-pushNavRadio"
                        className="ms-0"
                        type="radio"
                        value="push"
                        checked={sidebarNavigationMode === 'push'}
                        onChange={() => handlePreferenceChange('sidebar_navigation_mode', 'push')}
                        name="navigation-mode"
                        autoComplete="off"
                        bare={true}
                    />
                </div>
            </div>
            {/* OPTION : Slide on top navigation mode */}
            <div className="d-flex align-items-center pt-1 mb-2">
                <label className="form-check-label flex-fill" htmlFor="_dm-slideNavRadio">
                    Slide on top
                </label>
                <div className="form-check form-switch">
                    <Checkbox
                        id="_dm-slideNavRadio"
                        className="ms-0"
                        type="radio"
                        value="slide"
                        checked={sidebarNavigationMode === 'slide'}
                        onChange={() => handlePreferenceChange('sidebar_navigation_mode', 'slide')}
                        name="navigation-mode"
                        autoComplete="off"
                        bare={true}
                    />
                </div>
            </div>
            {/* OPTION : Slide on top navigation mode */}
            <div className="d-flex align-items-center pt-1 mb-2">
                <label className="form-check-label flex-fill" htmlFor="_dm-revealNavRadio">
                    Reveal Mode
                </label>
                <div className="form-check form-switch">
                    <Checkbox
                        id="_dm-revealNavRadio"
                        className="ms-0"
                        type="radio"
                        value="reveal"
                        checked={sidebarNavigationMode === 'reveal'}
                        onChange={() => handlePreferenceChange('sidebar_navigation_mode', 'reveal')}
                        name="navigation-mode"
                        autoComplete="off"
                        bare={true}
                    />
                </div>
            </div>
        </div>

    );
}
