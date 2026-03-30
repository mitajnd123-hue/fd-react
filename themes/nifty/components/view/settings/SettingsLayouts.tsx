
import Checkbox from '../../ui-element/Checkbox';
import Button from '../../ui-element/Button';
import Select from '../../ui-element/Select';
import { useLayoutPreferences } from '@/hooks/preferences/usePreferences';

export default function SettingsLayouts() {

    const {
        preferences,
        isLoading,
        currentLayoutType,
        currentDirection,
        currentTransition,
        isStickyHeader,
        handlePreferenceChange
    } = useLayoutPreferences();

    if (isLoading || !preferences) return null;

    return (
        <div className="col-lg-3 p-4">
            <h4 className="fw-bold pb-3 mb-2">Layouts</h4>
            {/* OPTION : Centered Layout */}
            <h6 className="mb-2 pb-1">Layouts</h6>
            <div className="d-flex align-items-center pt-1 mb-2">
                <label
                    className="form-check-label flex-fill"
                    htmlFor="_dm-fluidLayoutRadio"
                >
                    Fluid Layout
                </label>
                <div className="form-check form-switch">
                    <Checkbox
                        id="_dm-fluidLayoutRadio"
                        className="ms-0"
                        type="radio"
                        name="settingLayouts"
                        value="fluid"
                        autoComplete="off"
                        checked={currentLayoutType === 'fluid'}
                        onChange={() => handlePreferenceChange('layout_type', 'fluid')}
                        bare={true}
                    />
                </div>
            </div>
            {/* OPTION : Boxed layout */}
            <div className="d-flex align-items-center pt-1 mb-2">
                <label
                    className="form-check-label flex-fill"
                    htmlFor="_dm-boxedLayoutRadio"
                >
                    Boxed Layout
                </label>
                <div className="form-check form-switch">
                    <Checkbox
                        id="_dm-boxedLayoutRadio"
                        className="ms-0"
                        type="radio"
                        name="settingLayouts"
                        value="boxed"
                        autoComplete="off"
                        checked={currentLayoutType === 'boxed'}
                        onChange={() => handlePreferenceChange('layout_type', 'boxed')}
                        bare={true}
                    />
                </div>
            </div>
            {/* OPTION : Boxed layout with background images */}
            {/* <div
                id="_dm-boxedBgOption"
                className={`${isBoxedLayout ? '' : 'opacity-50'} d-flex align-items-center pt-1 mb-2`}
            >
                <label className="form-label flex-fill mb-0">BG for Boxed Layout</label>
                <Button
                    id="_dm-boxedBgBtn"
                    className="btn-icon btn-primary btn-xs"
                    type="button"
                    data-bs-toggle="offcanvas"
                    data-bs-target="#_dm-boxedBgContent"
                    disabled={!isBoxedLayout}
                >
                    <i className="psi-dot-horizontal" />
                </Button>
            </div> */}
            {/* OPTION : Centered Layout */}
            <div className="d-flex align-items-start py-1">
                <label
                    className="form-check-label flex-fill text-nowrap"
                    htmlFor="_dm-centeredLayoutRadio"
                >
                    Centered Layout
                </label>
                <div className="form-check form-switch">
                    <Checkbox
                        id="_dm-centeredLayoutRadio"
                        className="ms-0"
                        type="radio"
                        name="settingLayouts"
                        value="centered"
                        autoComplete="off"
                        checked={currentLayoutType === 'centered'}
                        onChange={() => handlePreferenceChange('layout_type', 'centered')}
                        bare={true}
                    />
                </div>
            </div>
            {/* OPTION : Transition timing */}
            <h6 className="mt-4 mb-2 py-1">Transitions</h6>
            <div className="d-flex">
                <div className="grow">
                    <div className="d-flex align-items-center py-1">
                        <Select
                            id="_dm-transitionSelect"
                            aria-label="select transition timing"
                            value={currentTransition}
                            onChange={(e) => handlePreferenceChange('layout_transition', e.target.value)}
                            options={[
                                { label: "In Quart", value: "in-quart" },
                                { label: "Out Quart", value: "out-quart" },
                                { label: "In Back", value: "in-back" },
                                { label: "Out Back", value: "out-back" },
                                { label: "In Out Back", value: "in-out-back" },
                                { label: "Steps", value: "steps" },
                                { label: "Jumping", value: "jumping" },
                                { label: "Rubber", value: "rubber" },
                            ]}
                        />
                    </div>
                </div>
                <div className="shrink-0">
                    <div id="_dm-tryTransitions" className="d-none mt-1">
                        <Button className="nav-toggler btn-warning ms-2" type="button">
                            Try it!
                        </Button>
                    </div>
                </div>
            </div>
            {/* OPTION : Sticky Header */}
            <h6 className="mt-4 mb-2 py-1">Header</h6>
            <div className="d-flex align-items-center py-1">
                <label
                    className="form-check-label flex-fill"
                    htmlFor="_dm-stickyHeaderCheckbox"
                >
                    Sticky header
                </label>
                <div className="form-check form-switch">
                    <Checkbox
                        id="_dm-stickyHeaderCheckbox"
                        type="checkbox"
                        className="ms-0"
                        autoComplete="off"
                        checked={isStickyHeader}
                        onChange={(e) => {
                            const newValue = e.target.checked;
                            handlePreferenceChange('layout_sticky_header', newValue ? 1 : 0);
                        }}
                        bare={true}
                    />
                </div>
            </div>
            {/* OPTION : Additional Offcanvas */}
            {/* <h6 className="mt-4 mb-2 py-1">Additional Offcanvas</h6>
            <p>Select the offcanvas placement.</p>
            <div className="text-nowrap">
                <Button
                    type="button"
                    className="_dm-offcanvasBtn btn-sm btn-primary"
                    value="offcanvas-top"
                >
                    Top
                </Button>
                <>  </>
                <Button
                    type="button"
                    className="_dm-offcanvasBtn btn-sm btn-primary"
                    value="offcanvas-end"
                >
                    Right
                </Button>  <>  </>
                <Button
                    type="button"
                    className="_dm-offcanvasBtn btn-sm btn-primary"
                    value="offcanvas-bottom"
                >
                    Btm
                </Button>  <>  </>
                <Button
                    type="button"
                    className="_dm-offcanvasBtn btn-sm btn-primary"
                    value="offcanvas-start"
                >
                    Left
                </Button>
            </div> */}
            {/* OPTION : RTL Switch */}
            <div className="d-flex">
                <div className="shrink-0">
                    <h6 className="mt-4 mb-2 py-1">Direction</h6>
                </div>
                <div className="grow ms-3 mt-3 mb-2 py-1">
                    <div className="d-grid gap-2">
                        <Button
                            type="button"
                            id="_dm-rtlBtn"
                            className="btn-sm btn-danger"
                            onClick={() => handlePreferenceChange('layout_direction', currentDirection === 'rtl' ? 'ltr' : 'rtl')}
                        >
                            {currentDirection === 'rtl' ? 'Switch to LTR' : 'Switch to RTL'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>

    );
}
