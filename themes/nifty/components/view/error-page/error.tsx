'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface ErrorPageProps {
    errorCode?: 403 | 404 | 500;
    title?: string;
    message?: string;
    showBackButton?: boolean;
    showHomeButton?: boolean;
}

const errorConfig = {
    403: {
        badge: 'Forbidden !',
        badgeColor: 'bg-danger',
        message: 'Sorry, but you do not have permission to access this page.',
    },
    404: {
        badge: 'Page not found !',
        badgeColor: 'bg-warning',
        message: 'Sorry, but the page you are looking for has not been found on our server.',
    },
    500: {
        badge: 'Internal Server Error !',
        badgeColor: 'bg-danger',
        message: "Something went wrong and server couldn't process your request.",
    },
};

export default function ErrorPage({
    errorCode = 404,
    title,
    message,
    showBackButton = false,
    showHomeButton = true,
}: ErrorPageProps) {
    const router = useRouter();
    const config = errorConfig[errorCode];

    return (
        <div className="content__header content__boxed rounded-0 overlapping">
            <div className="content__wrap">
                <div className="pt-5 mb-4 text-center">
                    <div className="error-code page-title fw-semibold mb-3">{errorCode}</div>
                    <h3 className="mb-4">
                        <div className={`badge ${config.badgeColor} text-uppercase px-5`}>
                            {title || config.badge}
                        </div>
                    </h3>
                    <p className="lead text-body-emphasis">
                        {message || config.message}
                    </p>
                </div>

                {/* Action buttons */}
                <div className="d-flex justify-content-center gap-3">
                    {showBackButton && (
                        <button
                            onClick={() => router.back()}
                            className="btn btn-secondary shadow-lg hstack gap-2"
                        >
                            <i className="psi-arrow-left fs-5"></i>
                            <span className="vr"></span>
                            Go Back
                        </button>
                    )}

                    {showHomeButton && (
                        <Link href="/" className="btn btn-primary shadow-lg hstack gap-2">
                            <i className="psi-home fs-5"></i>
                            <span className="vr"></span>
                            Return home
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
