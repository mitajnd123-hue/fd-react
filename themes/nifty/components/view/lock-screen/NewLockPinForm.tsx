'use client';

import { useNewLockPin } from '@/hooks/auth/lock-pin/useNewLockPin';
import CustomPinInput, { pinInputStyleBoxed } from '../../ui-element/CustomPinInput';
import InlineErrorAlert from '../../common/InlineErrorAlert';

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
    handleSubmit,
  } = useNewLockPin({ onSuccess });

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3">
        <CustomPinInput
          value={newPin}
          label="New PIN"
          onChange={setNewPin}
          inputStyle={pinInputStyleBoxed}
        />
      </div>
      <div className="mb-3">
        <CustomPinInput
          value={confirmPin}
          label="Confirm PIN"
          onChange={setConfirmPin}
          inputStyle={pinInputStyleBoxed}
        />
      </div>
      <InlineErrorAlert message={lockPinError} className="alert alert-danger py-2" />
      <div className="d-grid mt-4">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmittingLockPin}
        >
          {isSubmittingLockPin ? 'Setting PIN...' : 'Set PIN'}
        </button>
      </div>
    </form>
  );
}
