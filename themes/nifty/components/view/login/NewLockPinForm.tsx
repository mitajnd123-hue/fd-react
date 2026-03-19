'use client';

import Input from '../../ui-element/Input';
import { useNewLockPin } from '@/hooks/useNewLockPin';

interface NewLockPinFormProps {
  onSuccess?: () => void;
}

export default function NewLockPinForm({ onSuccess }: NewLockPinFormProps) {
  const {
    newPin,
    confirmPin,
    lockPinError,
    isSubmittingLockPin,
    setNewPin,
    setConfirmPin,
    handleSetLockPin,
  } = useNewLockPin({ onSuccess });

  return (
    <>
      <div className="mb-3">
        <p className="mb-3">Please set your Lock PIN to continue.</p>
        <Input
          type="password"
          className="form-control"
          placeholder="New PIN"
          value={newPin}
          onChange={(event) => setNewPin(event.target.value)}
          inputMode="numeric"
          autoComplete="new-password"
        />
      </div>
      <div className="mb-3">
        <Input
          type="password"
          className="form-control"
          placeholder="Confirm PIN"
          value={confirmPin}
          onChange={(event) => setConfirmPin(event.target.value)}
          inputMode="numeric"
          autoComplete="new-password"
        />
      </div>
      {lockPinError && (
        <div className="alert alert-danger py-2" role="alert">
          {lockPinError}
        </div>
      )}
      <div className="d-grid mt-4">
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleSetLockPin}
          disabled={isSubmittingLockPin}
        >
          {isSubmittingLockPin ? 'Setting PIN...' : 'Set PIN'}
        </button>
      </div>
    </>
  );
}
