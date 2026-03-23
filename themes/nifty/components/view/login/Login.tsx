'use client';

import React, { useEffect } from 'react';
import { useLoginForm } from '@/hooks/auth/login/useLogin';
import Button from '../../ui-element/Button';
import Input from '../../ui-element/Input';
import Card from '../../ui-element/Card';
import Checkbox from '../../ui-element/Checkbox';
import FormGroup from '../../ui-element/FormGroup';
import BallSpinLoading from '../../common/BallSpinLoading';
import { Link } from '@/i18n/navigation';
export default function Login() {
    const { register, handleSubmit, errors, loginError, t, isLoading } = useLoginForm();

    useEffect(() => {
        try {
            localStorage.removeItem('theme');
            localStorage.removeItem('resolvedTheme');
        } catch {
            // ignore
        }
        document.documentElement.setAttribute('data-bs-theme', 'light');
    }, []);

    return (
        <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center">
            {isLoading && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 9999
                }}>
                    <BallSpinLoading />
                </div>
            )}
            {/* Login card */}
            <Card className="shadow-lg">
                <div className="card-body p-4">
                    <div className="text-center">
                        <h1 className="h2">{t('login.title')}</h1>
                        <p>{t('login.subtitle')}</p>
                    </div>

                    {loginError && (
                        <div className="alert alert-danger mt-3 py-2 text-center" role="alert">
                            {loginError}
                        </div>
                    )}

                    <form className="mt-4" onSubmit={handleSubmit}>
                        <FormGroup className="mb-3" error={errors.username?.message}>
                            <Input
                                type="text"
                                className="form-control"
                                placeholder={t('login.usernamePlaceholder')}
                                autoComplete='username'
                                autoFocus={true}
                                isInvalid={!!errors.username}
                                {...register('username')}
                            />
                        </FormGroup>
                        <FormGroup className="mb-3" error={errors.password?.message}>
                            <Input
                                type="password"
                                className="form-control"
                                placeholder={t('login.passwordPlaceholder')}
                                autoComplete='current-password'
                                isInvalid={!!errors.password}
                                {...register('password')}
                            />
                        </FormGroup>
                        <Checkbox
                            id="_dm-loginCheck"
                            label={t('login.rememberMe')}
                        />
                        <div className="d-grid mt-5">
                            <Button className="btn btn-primary btn-lg" type="submit">
                                {t('login.signIn')}
                            </Button>
                        </div>
                    </form>
                    <div className="d-flex justify-content-between gap-md-5 mt-4">
                        <Link
                            href="/forgot-password"
                            className="link-offset-2 link-underline-dotted"
                        >
                            {t('login.forgotPassword')}
                        </Link>
                        <a
                            href="#"
                            className="link-offset-2 link-underline-dotted"
                            onClick={(e) => e.preventDefault()}
                        >
                            {t('login.createAccount')}
                        </a>
                    </div>

                </div>
            </Card>
            {/* END : Login card */}

        </div>
    );
}