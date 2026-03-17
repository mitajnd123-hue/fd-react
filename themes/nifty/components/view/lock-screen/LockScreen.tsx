'use client';

import React, { FormEvent, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ASSET_BASE } from '@/themes/nifty/utils/assets';
import { useCurrentUser } from '@/stores/useUserStore';
import { getParsedUser } from '@/utils/getParsedUser';
import { User } from '@/types/auth.types';
import { useRouter } from '@/i18n/navigation';
import { verifyLockPin } from '@/services/authService';
import { parseValidationErrors } from '@/utils/apiResponseHelpers';
import { getAccessToken, getLockedRedirectPath, getLockedUsername, isSessionLocked, unlockSession } from '@/utils/auth';
import { notification_alert } from '@/utils/notifications';
import Card from '../../ui-element/Card';
import Input from '../../ui-element/Input';
import Button from '../../ui-element/Button';

interface LockScreenProps {
	onUnlocked?: () => void;
}

export default function LockScreen({ onUnlocked }: LockScreenProps) {
	const t = useTranslations();
	const router = useRouter();
	const user = useCurrentUser();
	const parsedUser = getParsedUser<User>(user);

	const [pin, setPin] = useState('');
	const [showValidationError, setShowValidationError] = useState(false);
	const [unlockError, setUnlockError] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		if (!onUnlocked && !isSessionLocked()) {
			router.replace('/');
		}
	}, [onUnlocked, router]);


	const displayName = parsedUser?.employee?.full_name || parsedUser?.username || 'Guest User';
	const displayRole = parsedUser?.role || parsedUser?.roles?.[0] || 'Administrator';

	const profileImage = parsedUser?.employee?.profile_picture?.startsWith('data:image')
		? parsedUser.employee.profile_picture
		: `${ASSET_BASE}/img/profile-photos/1.png`;


	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setUnlockError(null);

		if (!pin.trim()) {
			setShowValidationError(true);
			return;
		}

		setShowValidationError(false);

		const username = getLockedUsername() || parsedUser?.username;
		if (!username) {
			const message = 'Unable to identify locked account. Please login again.';
			setUnlockError(message);
			notification_alert('danger', message, 'Error');
			return;
		}

		const token = getAccessToken();
		if (!token) {
			const message = 'Authentication token missing. Please login again.';
			setUnlockError(message);
			notification_alert('danger', message, 'Error');
			return;
		}

		setIsLoading(true);
		try {
			const response = await verifyLockPin({ pin }, token);

			if (!response.success) {
				const message = parseValidationErrors(response.errors) || response.message || 'Unlock failed';
				setUnlockError(message);
				notification_alert('danger', message, 'Error');
				return;
			}

			notification_alert('success', response.message || 'PIN verified successfully', 'Success');
			unlockSession();

			if (onUnlocked) {
				onUnlocked();
				return;
			}

			const redirectPath = getLockedRedirectPath();
			await router.replace(redirectPath || '/');

		} catch (error) {
			const message = error instanceof Error ? error.message : 'Unlock failed';
			setUnlockError(message);
			notification_alert('danger', message, 'Error');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div id="root" className="root front-container">
			<div className="w-100 min-vh-100 d-flex flex-column align-items-center justify-content-center">
				<Card className="shadow-lg hv-outline-parent">
					<div className="card-body p-4">
						<div className="text-center">
							<img className="hv-oc img-lg rounded-circle mb-3" src={profileImage} alt="Picture profile" />
							<h1 className="h3">{displayName}</h1>
							<p>{displayRole}</p>
						</div>

						{unlockError && (
							<div className="alert alert-danger mt-3 py-2 text-center" role="alert">
								{unlockError}
							</div>
						)}

						<form className="mt-4" onSubmit={handleSubmit}>
							<div className="mb-3">
								<Input
									type="password"
									className="form-control"
									placeholder="Lock PIN"
									value={pin}
									onChange={(event) => setPin(event.target.value)}
									inputMode="numeric"
									autoComplete="off"
									autoFocus
									isInvalid={showValidationError}
								/>
								{showValidationError && (
									<div className="invalid-feedback d-block">
										Lock PIN is required.
									</div>
								)}
							</div>
							<div className="d-grid mt-5">
								<Button className="btn btn-primary btn-lg" type="submit" disabled={isLoading}>
									{t('login.signIn')}
								</Button>
							</div>
						</form>
					</div>
				</Card>
			</div>
		</div>
	);
}
