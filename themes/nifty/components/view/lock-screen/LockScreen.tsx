'use client';

import Image from 'next/image';
import { useLockScreen } from '@/hooks/auth/lock-pin/useLockScreen';
import Card from '../../ui-element/Card';
import { Link } from '@/i18n/navigation';
import Button from '../../ui-element/Button';
import CustomPinInput, { pinInputStyleUnderline } from '../../ui-element/CustomPinInput';
import InlineErrorAlert from '../../common/InlineErrorAlert';

interface LockScreenProps {
	onUnlocked?: () => void;
}

export default function LockScreen({ onUnlocked }: LockScreenProps) {
	const {
		t,
		pin,
		PIN_LENGTH,
		showValidationError,
		unlockError,
		isLoading,
		displayName,
		displayRole,
		imgSrc,
		setImgSrc,
		fallbackImage,
		handlePinChange,
		handleSubmit,
	} = useLockScreen(onUnlocked);

	return (
		<div id="root" className="root front-container">
			<div className="w-100 min-vh-100 d-flex flex-column align-items-center justify-content-center">
				<Card className="shadow-lg hv-outline-parent">
					<div className="card-body p-4">
						<div className="text-center">
							<Image className="hv-oc img-lg rounded-circle mb-3" src={imgSrc} alt="Picture profile" width={100} height={100} onError={() => setImgSrc(fallbackImage)} />
							<h1 className="h3">{displayName}</h1>
							<p>{displayRole}</p>
						</div>

						<InlineErrorAlert message={unlockError} />

						<form className="mt-4" onSubmit={handleSubmit}>
							<div className="mb-3">
								<CustomPinInput
									value={pin}
									label='Enter Pin (Press Ctrl+Shift+L to lock)'
									onChange={handlePinChange}
									inputStyle={pinInputStyleUnderline}
									length={PIN_LENGTH}
									isInvalid={showValidationError}
									disabled={isLoading}
								/>
								{showValidationError && (
									<div className="invalid-feedback d-block">
										Lock PIN must be {PIN_LENGTH} digits.
									</div>
								)}
							</div>
							<div className="d-grid mt-5">
								<Button className="btn btn-primary btn-lg" type="submit" disabled={isLoading}>
									{t('login.signIn')}
								</Button>
							</div>
						</form>
						<div className="md-5 mt-4">
							<Link
								href="/forgot-lock-pin"
								className="link-offset-2 link-underline-dotted"
							>
								{t('login.forgotLockPin')}
							</Link>
						</div>

					</div>
				</Card>
			</div>
		</div>
	);
}
