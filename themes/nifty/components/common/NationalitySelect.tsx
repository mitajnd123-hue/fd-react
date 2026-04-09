'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import '@/public/nifty/assets/css/nationality-select/nationality-select.css';

type NationalitySelectProps = {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyMessage?: string;
    maxHeight?: number;
    disabled?: boolean;
    isInvalid?: boolean;
    countryList?: { code?: string; name?: string; }[];
};

export default function NationalitySelect({
    value,
    onChange,
    placeholder = 'Select nationality',
    searchPlaceholder = 'Search nationality...',
    emptyMessage = 'No nationality found',
    maxHeight = 220,
    disabled = false,
    isInvalid = false,
    countryList,
}: NationalitySelectProps) {
    const listboxId = useId();
    const containerRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const searchInputRef = useRef<HTMLInputElement | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [openUpward, setOpenUpward] = useState(false);

    // Convert dynamic countryList to options format
    const options = useMemo(() => {
        if (countryList && countryList.length > 0) {
            return countryList.map((country) => ({
                code: country.code || '',
                value: country.code || '', // Use code as value to send code instead of name
                label: country.name || '',
            }));
        }
        return [];
    }, [countryList]);

    useEffect(() => {
        if (value && options.length) {
            const exists = options.some(o => o.code === value);
            if (!exists) {
                console.warn("Value not found in options:", value);
            }
        }
    }, [options, value]);

    const filteredOptions = useMemo(() => {
        const normalizedSearchTerm = searchTerm.trim().toLowerCase();

        if (!normalizedSearchTerm) {
            return options;
        }

        return options.filter((option) =>
            option.label.toLowerCase().includes(normalizedSearchTerm)
        );
    }, [searchTerm, options]);

    const selectedOption = options.find(
        (option) => option.code === value || option.value === value
    );
    const selectedLabel =
        selectedOption?.label ||
        (options.length === 0 ? value : '') ||
        placeholder;

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const updatePlacement = () => {
            if (!triggerRef.current) {
                return;
            }

            const triggerRect = triggerRef.current.getBoundingClientRect();
            const estimatedMenuHeight = Math.min(maxHeight + 64, 320);
            const spaceBelow = window.innerHeight - triggerRect.bottom;
            const spaceAbove = triggerRect.top;

            setOpenUpward(spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow);
        };

        const handlePointerDown = (event: MouseEvent | TouchEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        };

        updatePlacement();
        searchInputRef.current?.focus();

        window.addEventListener('resize', updatePlacement);
        window.addEventListener('scroll', updatePlacement, true);
        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('touchstart', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('resize', updatePlacement);
            window.removeEventListener('scroll', updatePlacement, true);
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('touchstart', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, maxHeight]);

    return (
        <div ref={containerRef} className="nationality-select">
            <button
                ref={triggerRef}
                type="button"
                className={`form-control form-control-sm text-start nationality-select__trigger${isInvalid ? ' is-invalid' : ''}`}
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={listboxId}
                onClick={() => {
                    if (disabled) {
                        return;
                    }

                    setIsOpen((prev) => !prev);
                }}
            >
                <span
                    className={`nationality-select__trigger-label${!value ? ' nationality-select__trigger-label--placeholder' : ''}`}
                >
                    {selectedLabel}
                </span>
                <i
                    className={`pli-chevron-down nationality-select__chevron${isOpen ? ' nationality-select__chevron--open' : ''}`}
                    aria-hidden="true"
                ></i>
            </button>

            {isOpen && (
                <div
                    className={`nationality-select__dropdown${openUpward ? ' nationality-select__dropdown--upward' : ' nationality-select__dropdown--downward'}`}
                >
                    <div className="nationality-select__search-wrapper">
                        <input
                            ref={searchInputRef}
                            type="text"
                            value={searchTerm}
                            placeholder={searchPlaceholder}
                            className="form-control form-control-sm"
                            onChange={(event) => setSearchTerm(event.target.value)}
                        />
                    </div>

                    <div
                        id={listboxId}
                        role="listbox"
                        aria-label="Nationality options"
                        className="nationality-select__listbox"
                        style={{ maxHeight: `${maxHeight}px` }}
                    >
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option) => {
                                const isSelected = option.code === value;

                                return (
                                    <button
                                        key={option.code}
                                        type="button"
                                        role="option"
                                        aria-selected={isSelected}
                                        className={`nationality-select__option${isSelected ? ' nationality-select__option--selected' : ''}`}
                                        onClick={() => {
                                            onChange(option.code);
                                            setIsOpen(false);
                                            setSearchTerm('');
                                        }}
                                    >
                                        <span>{option.label}</span>
                                        {isSelected && (
                                            <i
                                                className="pli-check fs-6 text-primary"
                                                aria-hidden="true"
                                            ></i>
                                        )}
                                    </button>
                                );
                            })
                        ) : (
                            <div className="nationality-select__empty">
                                {emptyMessage}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
