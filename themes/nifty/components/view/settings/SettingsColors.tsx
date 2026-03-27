


import React from 'react';
import Image from 'next/image';
import Button from '../../ui-element/Button';
import Checkbox from '../../ui-element/Checkbox';
import Alert from '../../ui-element/Alert';
import { useColorPreferences } from '@/hooks/preferences/usePreferences';
import ColorHeaderModeSelector from './ColorHeaderModeSelector';



export default function SettingsColors() {
    const {
        preferences,
        isLoading,
        colorSchemes,
        selectedColorScheme,
        selectedHeaderMode,
        selectedColorMode,
        headerModeRows,
        colorContainerRef,
        handlePreferenceChange
    } = useColorPreferences();




    if (isLoading || !preferences) return null;

    return (
        <div className="col-lg-6 p-4">
            <div className="d-flex gap-3 my-3">
                <h4 className="fw-bold  mb-2">Colors</h4>


            </div>

            <div className="d-flex mb-4 pb-4">
                <div className="d-flex flex-column">
                    <h5 className="h6 mb-1">Modes</h5>
                    <div>
                        {selectedColorMode === 'light' ? (
                            <Button
                                className="btn btn-icon cm-switcher active"
                                type="button"
                                data-color-mode="light"
                                onClick={() => handlePreferenceChange('color_mode', 'dark')}
                            >
                                <i className="psi-sun-2 fs-3" />
                            </Button>
                        ) : (
                            <Button
                                className="btn btn-icon cm-switcher active"
                                type="button"
                                data-color-mode="dark"
                                onClick={() => handlePreferenceChange('color_mode', 'light')}
                            >
                                <i className="psi-half-moon fs-3" />
                            </Button>
                        )}
                    </div>
                </div>
                <div className="vr mx-4" />
                <div className="_dm-colorSchemesMode__colors">
                    <h5 className="h6">Color Schemes</h5>
                    <div
                        id="dm_colorSchemesContainer"
                        className="d-flex flex-wrap justify-content-center"
                        ref={colorContainerRef}
                    >
                        {colorSchemes.map(color => (
                            <Button
                                key={color}
                                id={`dm_color_${color}`}
                                className={`_dm-colorSchemes _dm-box-xs _dm-bg-${color} ${selectedColorScheme === color ? 'active' : ''}`}
                                type="button"
                                data-color={color}
                                onClick={() => handlePreferenceChange('color_scheme', color)}
                                plain={true}
                            />
                        ))}
                    </div>
                </div>
            </div>
            <ColorHeaderModeSelector
                selectedHeaderMode={selectedHeaderMode}
                headerModeRows={headerModeRows}
                onChange={(mode) => handlePreferenceChange('color_header_mode', mode)}
            />
        </div>
    );
}
