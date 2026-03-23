'use client';

import Card from '../../ui-element/Card';
import CustomPinInput, { pinInputStyleBoxed } from '../../ui-element/CustomPinInput';
import Button from '../../ui-element/Button';
import BallSpinLoading from '../../common/BallSpinLoading';
import type { FormEvent } from 'react';
import { useForgotLockPin } from '@/hooks/auth/lock-pin/useForgotLockPin';

export default function ForgotLockPin() {
  const {
    newPin,
    confirmPin,
    handleSubmit,
    submitError,
    t,
    isLoading,
    setNewPin,
    setConfirmPin,
  } = useForgotLockPin();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSubmit();
  };

  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center">
      {isLoading && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
          }}
        >
          <BallSpinLoading />
        </div>
      )}

      <Card className="shadow-lg">
        <div className="card-body p-4">
          <div className="text-center">
            <h1 className="h2">{t('login.forgotLockPinTitle')}</h1>
            <p>{t('login.forgotLockPinSubtitle')}</p>
          </div>

          {submitError && (
            <div className="alert alert-danger mt-3 py-2 text-center" role="alert">
              {submitError}
            </div>
          )}

          <form className="mt-4" onSubmit={onSubmit}>
            <div className="mb-3">
              <CustomPinInput
                value={newPin}
                label={t('login.newPin')}
                onChange={setNewPin}
                inputStyle={pinInputStyleBoxed}
              />
            </div>
            <div className="mb-3">
              <CustomPinInput
                value={confirmPin}
                label={t('login.confirmPin')}
                onChange={setConfirmPin}
                inputStyle={pinInputStyleBoxed}
              />
            </div>
            <div className="d-grid mt-4">
              <Button className="btn btn-primary btn-lg" type="submit" disabled={isLoading}>
                {t('login.changeLockPin')}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}
