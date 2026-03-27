import Image from 'next/image';
import Button from '../../ui-element/Button';
import { ASSET_BASE } from '@/themes/nifty/utils/assets';
import { type HeaderModeOption } from '@/hooks/preferences/usePreferences';

interface ColorHeaderModeSelectorProps {
    selectedHeaderMode: string;
    headerModeRows: HeaderModeOption[][];
    onChange: (mode: string) => void;
}

export default function ColorHeaderModeSelector({ selectedHeaderMode, headerModeRows, onChange }: ColorHeaderModeSelectorProps) {
    return (
        <div id="dm_colorModeContainer">
            {headerModeRows.map((row, rowIndex) => (
                <div className="row text-center mb-2" key={rowIndex}>
                    {row.map((option) => (
                        <div className="col-md-4" key={option.mode}>
                            <h6 className="m-0">{option.label}</h6>
                            <div className="_dm-colorShcemesMode">
                                <Button
                                    type="button"
                                    data-color-mode={option.mode}
                                    className={`_dm-colorModeBtn btn p-1 shadow-none ${selectedHeaderMode === option.mode ? 'active' : ''}`}
                                    onClick={() => onChange(option.mode)}
                                >
                                    <Image
                                        src={`${ASSET_BASE}/img/color-schemes/${option.image}`}
                                        alt="color scheme illustration"
                                        width={100}
                                        height={60}
                                        loading="lazy"
                                    />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}