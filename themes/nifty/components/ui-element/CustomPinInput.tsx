import React, { ChangeEvent, ClipboardEvent, CSSProperties, KeyboardEvent, useEffect, useRef, useState } from 'react';

export const pinInputStyleUnderline: CSSProperties = {
  width: '3.2rem',
  height: '3.2rem',
  borderRadius: 0,
  padding: 0,
  backgroundColor: 'transparent',
  border: 'none',
  borderBottom: '2px solid #cbd3f8',
  boxShadow: 'none',
};

export const pinInputStyleBoxed: CSSProperties = {
  width: '2.2rem',
  height: '2.2rem',
  borderRadius: 0,
  padding: 0,
  backgroundColor: 'transparent',
  border: 'none',
  borderBottom: '2px solid #cbd3f8',
  boxShadow: 'none',
};

interface CustomPinInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  isInvalid?: boolean;
  autoFocus?: boolean;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  inputStyle?: CSSProperties;
  label?: string;
}

const normalizeDigits = (value: string, length: number): string[] => {
  const cleaned = value.replace(/\D/g, '').slice(0, length);
  const digits = Array(length).fill('');

  for (let i = 0; i < cleaned.length; i += 1) {
    digits[i] = cleaned[i];
  }

  return digits;
};

const CustomPinInput: React.FC<CustomPinInputProps> = ({
  value,
  onChange,
  label,
  length = 6,
  isInvalid = false,
  autoFocus = true,
  disabled = false,
  className = 'd-flex justify-content-center gap-2 flex-wrap',
  inputClassName = 'text-center fw-semibold fs-4',
  inputStyle,
}) => {
  const [digits, setDigits] = useState<string[]>(() => normalizeDigits(value, length));
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    setDigits(normalizeDigits(value, length));
  }, [value, length]);

  const focusDigit = (index: number) => {
    const input = inputRefs.current[index];
    if (input) {
      input.focus();
      input.select();
    }
  };

  const commitDigits = (nextDigits: string[]) => {
    setDigits(nextDigits);
    onChange(nextDigits.join(''));
  };

  const handleDigitChange = (index: number, event: ChangeEvent<HTMLInputElement>) => {
    const rawValue = event.target.value;
    const numericValue = rawValue.replace(/\D/g, '');
    const nextDigits = [...digits];

    if (!numericValue) {
      nextDigits[index] = '';
      commitDigits(nextDigits);
      return;
    }

    if (numericValue.length === 1) {
      nextDigits[index] = numericValue;
      commitDigits(nextDigits);
      if (index < length - 1) {
        focusDigit(index + 1);
      }
      return;
    }

    for (let offset = 0; offset < numericValue.length && index + offset < length; offset += 1) {
      nextDigits[index + offset] = numericValue[offset];
    }

    commitDigits(nextDigits);
    focusDigit(Math.min(index + numericValue.length, length - 1));
  };

  const handleDigitKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      const nextDigits = [...digits];

      if (nextDigits[index]) {
        nextDigits[index] = '';
        commitDigits(nextDigits);
        return;
      }

      if (index > 0) {
        nextDigits[index - 1] = '';
        commitDigits(nextDigits);
        focusDigit(index - 1);
      }
      return;
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      focusDigit(index - 1);
      return;
    }

    if (event.key === 'ArrowRight' && index < length - 1) {
      event.preventDefault();
      focusDigit(index + 1);
    }
  };

  const handleDigitPaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    const pastedDigits = event.clipboardData.getData('text').replace(/\D/g, '');
    if (!pastedDigits) {
      return;
    }

    event.preventDefault();
    const nextDigits = [...digits];
    for (let offset = 0; offset < pastedDigits.length && index + offset < length; offset += 1) {
      nextDigits[index + offset] = pastedDigits[offset];
    }

    commitDigits(nextDigits);
    focusDigit(Math.min(index + pastedDigits.length, length - 1));
  };

  return (
    <>
      {label && <label className="form-label">{label}</label>}
      <div className={className}>
        {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputRefs.current[index] = element;
          }}
          type="password"
          className={`form-control ${inputClassName}`.trim()}
          style={inputStyle || pinInputStyleBoxed}
          value={digit}
          onChange={(event) => handleDigitChange(index, event)}
          onKeyDown={(event) => handleDigitKeyDown(index, event)}
          onPaste={(event) => handleDigitPaste(index, event)}
          onFocus={(event) => event.currentTarget.select()}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          autoFocus={autoFocus && index === 0}
          maxLength={1}
          aria-label={`PIN digit ${index + 1}`}
          disabled={disabled}
        />
      ))}
      </div>
    </>
  );
};

export default CustomPinInput;
