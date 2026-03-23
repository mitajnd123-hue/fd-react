'use client';

import React from 'react';
import Card from '../../ui-element/Card';
import Input from '../../ui-element/Input';
import Button from '../../ui-element/Button';
import FormGroup from '../../ui-element/FormGroup';
import BallSpinLoading from '../../common/BallSpinLoading';
import { Link } from '@/i18n/navigation';
import { useForgotPassword } from '@/hooks/auth/password/useForgotPassword';

export default function ForgotPassword() {
  const { register, handleSubmit, errors, submitError, t, isLoading } = useForgotPassword();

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
            <h1 className="h2">{t('login.forgotPasswordTitle')}</h1>
            <p>{t('login.forgotPasswordSubtitle')}</p>
          </div>

          {submitError && (
            <div className="alert alert-danger mt-3 py-2 text-center" role="alert">
              {submitError}
            </div>
          )}

          <form className="mt-4" onSubmit={handleSubmit}>
            <FormGroup className="mb-3" error={errors.username?.message}>
              <Input
                type="text"
                className="form-control"
                placeholder={t('login.usernamePlaceholder')}
                autoComplete="username"
                autoFocus={true}
                isInvalid={!!errors.username}
                {...register('username')}
              />
            </FormGroup>
            <div className="d-grid mt-4">
              <Button className="btn btn-primary btn-lg" type="submit">
                {t('login.sendResetRequest')}
              </Button>
            </div>
          </form>

          <div className="d-flex justify-content-center mt-4">
            <Link href="/login" className="link-offset-2 link-underline-dotted">
              {t('login.backToLogin')}
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
