'use client';

import { useState, useEffect } from "react";
import Script from "next/script";
import { ASSET_BASE } from "./assets";

export function AuthScriptLoader() {
    const [popperLoaded, setPopperLoaded] = useState(false);
    const [bootstrapLoaded, setBootstrapLoaded] = useState(false);
    const assetVersion = process.env.NEXT_PUBLIC_ASSET_VERSION || '1';

    // Check if core libraries are already loaded from previous navigation
    useEffect(() => {
        // @ts-ignore
        if (typeof window !== 'undefined' && window.Popper) {
            setPopperLoaded(true);
        }
        // @ts-ignore
        if (typeof window !== 'undefined' && window.bootstrap) {
            setBootstrapLoaded(true);
        }
    }, []);

    return (
        <>
            {/* 1. Load Popper First (if not already loaded) */}
            <Script
                src={ASSET_BASE + "/vendors/popperjs/popper.min.js"}
                strategy="afterInteractive"
                onLoad={() => setPopperLoaded(true)}
            />

            {/* 2. Load Bootstrap only after Popper is loaded (if not already loaded) */}
            {popperLoaded && (
                <Script
                    src={ASSET_BASE + "/vendors/bootstrap/bootstrap.min.js"}
                    strategy="afterInteractive"
                    onLoad={() => setBootstrapLoaded(true)}
                />
            )}

            {/* 3. Load Nifty and others only after Bootstrap is loaded */}
            {bootstrapLoaded && (
                <>
                    <Script
                        src={ASSET_BASE + "/vendors/awesome-notifications/index_variable.js"}
                        strategy="afterInteractive"
                    />
                    <Script
                        src={`${ASSET_BASE}/js/nifty.js?v=${assetVersion}`}
                        strategy="afterInteractive"
                        onLoad={() => {
                            // Manually re-initialize Nifty components if needed
                            // @ts-ignore
                            if (window.nifty && window.nifty.SmoothDropdown) {
                                // @ts-ignore
                                const dropdowns = document.querySelectorAll('.dropdown-toggle');
                                // @ts-ignore
                                dropdowns.forEach(el => new window.nifty.SmoothDropdown(el));
                            }
                        }}
                    />
                </>
            )}
        </>
    );
}
