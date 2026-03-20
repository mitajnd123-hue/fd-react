
"use client";

import { useEffect } from "react";
import { ASSET_BASE } from "./assets";

const AUTH_STYLE_LINKS = [
    "https://fonts.googleapis.com",
    "https://fonts.gstatic.com",
    "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;700&family=Ubuntu:wght@400;500;700&display=swap",
    `${ASSET_BASE}/css/bootstrap.min.css`,
    `${ASSET_BASE}/css/nifty.css`,
    `${ASSET_BASE}/css/demo-purpose/demo-settings.min.css`,
    `${ASSET_BASE}/vendors/loader.css/loader.min.css`,
    `${ASSET_BASE}/vendors/awesome-notifications/style.css`,
];

export default function AuthStyleSheetLoader() {
    useEffect(() => {
        // Check all existing link hrefs (not just auth-tagged ones) to avoid
        // loading nifty.css twice when StyleSheetLoader already added it.
        const existing = new Set(
            Array.from(document.head.querySelectorAll('link')).map((el) =>
                el.getAttribute("href")
            )
        );

        const addLink = (href: string, rel: "stylesheet" | "preconnect", crossOrigin?: string) => {
            if (!href || existing.has(href)) return;
            const link = document.createElement("link");
            link.setAttribute("data-theme-style", "nifty-auth");
            link.rel = rel;
            link.href = href;
            if (crossOrigin) {
                link.crossOrigin = crossOrigin;
            }
            document.head.appendChild(link);
            existing.add(href);
        };

        addLink(AUTH_STYLE_LINKS[0], "preconnect");
        addLink(AUTH_STYLE_LINKS[1], "preconnect", "anonymous");
        AUTH_STYLE_LINKS.slice(2).forEach((href) => addLink(href, "stylesheet"));
    }, []);

    return null;
}
