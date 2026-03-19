
"use client";

import { useEffect } from "react";
import { ASSET_BASE } from "./assets";

const STYLE_LINKS = [
    "https://fonts.googleapis.com",
    "https://fonts.gstatic.com",
    "https://fonts.googleapis.com/css2?family=Geist:wght@100..900&display=swap",
    `${ASSET_BASE}/css/bootstrap.min.css`,
    `${ASSET_BASE}/css/nifty.css`,
    `${ASSET_BASE}/css/demo-purpose/demo-icons.min.css`,
    `${ASSET_BASE}/css/demo-purpose/demo-settings.min.css`,
    `${ASSET_BASE}/vendors/loader.css/loader.min.css`,
    `${ASSET_BASE}/css/agtables/ag-tables.css`,
    `${ASSET_BASE}/vendors/themify-icons/themify-icons.css`,
    `${ASSET_BASE}/vendors/flag-icons/css/flag-icons.min.css`,
    `${ASSET_BASE}/premium/icon-sets/line-icons/premium-line-icons.css`,
    `${ASSET_BASE}/vendors/awesome-notifications/style.css`,
    `${ASSET_BASE}/css/attendance/attendance.css`,
    `${ASSET_BASE}/css/activity/act-team-card.css`,
];

export default function StyleSheetLoader() {
    useEffect(() => {
        const existing = new Set(
            Array.from(document.head.querySelectorAll('link[data-theme-style="nifty"]')).map((el) =>
                el.getAttribute("href")
            )
        );

        const addLink = (href: string, rel: "stylesheet" | "preconnect", crossOrigin?: string) => {
            if (!href || existing.has(href)) return;
            const link = document.createElement("link");
            link.setAttribute("data-theme-style", "nifty");
            link.rel = rel;
            link.href = href;
            if (crossOrigin) {
                link.crossOrigin = crossOrigin;
            }
            document.head.appendChild(link);
            existing.add(href);
        };

        addLink(STYLE_LINKS[0], "preconnect");
        addLink(STYLE_LINKS[1], "preconnect", "anonymous");
        STYLE_LINKS.slice(2).forEach((href) => addLink(href, "stylesheet"));
    }, []);

    return null;
}