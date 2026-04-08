import { useEffect } from "react";

const stylesheetUsageCount = new Map<string, number>();

export const useDynamicStylesheet = (stylesheetPath: string) => {
    useEffect(() => {
        const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
        const href = `${basePath}${stylesheetPath}`;

        const currentCount = stylesheetUsageCount.get(href) || 0;
        stylesheetUsageCount.set(href, currentCount + 1);

        let link = document.querySelector(`link[rel="stylesheet"][href="${href}"]`) as HTMLLinkElement | null;

        if (!link) {
            link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = href;
            link.setAttribute("data-dynamic-stylesheet", "true");
            document.head.appendChild(link);
        }

        return () => {
            const updatedCount = (stylesheetUsageCount.get(href) || 1) - 1;

            if (updatedCount <= 0) {
                stylesheetUsageCount.delete(href);

                const target = document.querySelector(`link[rel="stylesheet"][href="${href}"]`) as HTMLLinkElement | null;
                if (target && target.getAttribute("data-dynamic-stylesheet") === "true") {
                    document.head.removeChild(target);
                }

                return;
            }

            stylesheetUsageCount.set(href, updatedCount);
        };
    }, [stylesheetPath]);
};