
"use client";

import { useEffect } from "react";
import { ASSET_BASE } from "./assets";
import { getAuthStyleLinks } from "@/themes/utils/authStyleLinks";

export default function AuthStyleSheetLoader() {
    useEffect(() => {
        const existing = new Set(
            Array.from(document.head.querySelectorAll('link[data-theme-style="nifty-auth"]')).map((el) =>
                el.getAttribute("href")
            )
        );

        const addLink = (href: string, rel: "stylesheet" | "preconnect", crossOrigin?: "anonymous") => {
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

        getAuthStyleLinks(ASSET_BASE).forEach((link) => {
            addLink(link.href, link.rel, link.crossOrigin);
        });
    }, []);

    return null;
}
