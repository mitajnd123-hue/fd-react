'use client';

import { useLoading } from '../../context/LoadingContext';

export default function LoadingScreen() {
    const { isLoading } = useLoading();

    if (!isLoading) return null;

    return (
        <div
            className="loading-screen"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(255, 255, 255, 0.8)', // Semi-transparent white
                zIndex: 9999,
                backdropFilter: 'blur(5px)'
            }}
        >
            <div className="loader">
                <div className="loader-inner ball-scale-ripple-multiple">
                    <div style={{ borderColor: 'var(--bs-primary, #4e6e9e)' }}></div>
                    <div style={{ borderColor: 'var(--bs-primary, #4e6e9e)' }}></div>
                    <div style={{ borderColor: 'var(--bs-primary, #4e6e9e)' }}></div>
                </div>
            </div>
        </div>
    );
}
