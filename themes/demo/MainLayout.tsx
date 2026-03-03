'use client';

import { useEffect, useState } from 'react';




export default function MainLayout({ children }: { children: React.ReactNode }) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Set body class for dashboard
        document.body.className = "out-quart";

        // Slight delay to allow styles to parse before showing content
        const timer = setTimeout(() => setIsVisible(true), 50);
        return () => clearTimeout(timer);
    }, []);

    return (

        <div
            id="root"
            className="root mn--max tm--expanded-hd"
            style={{ opacity: isVisible ? 1 : 0, transition: 'opacity 0.3s ease-in-out' }}
        >

            <section id="content" className="content">
                &quot;Demo Theme&quot;

            </section>

        </div>

    );
}
