'use client';

import { useLoading } from '../../context/LoadingContext';

type LoadingScreenScope = 'viewport' | 'content';

interface LoadingScreenProps {
    scope?: LoadingScreenScope;
}

export default function LoadingScreen({ scope = 'viewport' }: LoadingScreenProps) {
    const { isLoading, isViewportLoading } = useLoading();
    const isContentScope = scope === 'content';
    
    // Only show content loading if viewport loading is NOT already active
    // This prevents double loaders on top of each other
    const isShowing = isContentScope 
        ? (isLoading && !isViewportLoading) 
        : isViewportLoading;

    if (!isShowing) return null;


    return (
        <div
            className="loading-screen"
            style={{
                position: isContentScope ? 'absolute' : 'fixed',
                top: 0,
                left: 0,
                width: isContentScope ? '100%' : '100vw',
                height: isContentScope ? '100%' : '100vh',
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

