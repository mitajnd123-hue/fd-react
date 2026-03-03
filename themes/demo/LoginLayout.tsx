"use client";

import { useEffect, useState } from "react";


import { LoadingProvider, useLoading } from "@/themes/nifty/context/LoadingContext";


function LoadingTrigger() {
    const { showLoading, hideLoading } = useLoading();
    useEffect(() => {
        showLoading();
        const timer = setTimeout(hideLoading, 1000);
        return () => clearTimeout(timer);
    }, [showLoading, hideLoading]);
    return null;
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Set body class for login page
        document.body.className = "front-container";
        // Force light theme for login page (Nifty login is usually light)
        document.documentElement.setAttribute("data-bs-theme", "light");

        const timer = setTimeout(() => setIsVisible(true), 50);

        return () => {
            clearTimeout(timer);
        };
    }, []);

    return (
        <LoadingProvider>

            <div
                id="root"
                className="root front-container"
                style={{ opacity: isVisible ? 1 : 0, transition: 'opacity 0.3s ease-in-out' }}
            >
                <section id="content" className="content">
                    Login Demo Layout

                </section>

            </div>

            <LoadingTrigger />
        </LoadingProvider>

    );
}