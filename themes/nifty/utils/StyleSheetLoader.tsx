
"use client";

import { useEffect } from "react";
import { ASSET_BASE } from "./assets";
import { getMainStyleLinks } from "@/themes/utils/mainStyleLinks";

export default function StyleSheetLoader() {
    useEffect(() => {
        const existing = new Set(
            Array.from(document.head.querySelectorAll('link[data-theme-style="nifty"]')).map((el) =>
                el.getAttribute("href")
            )
        );

        const addLink = (href: string, rel: "stylesheet" | "preconnect", crossOrigin?: "anonymous") => {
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

        getMainStyleLinks(ASSET_BASE).forEach((link) => {
            addLink(link.href, link.rel, link.crossOrigin);
        });
    }, []);

    return null;
}