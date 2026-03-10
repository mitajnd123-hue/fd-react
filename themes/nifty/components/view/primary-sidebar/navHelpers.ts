import type { MouseEvent } from "react";
import type { User } from "@/types/auth.types";
import { LEGACY_CONFIG } from "@/legacy-bridge";
import { buildLegacyAutoLoginUrl } from "@/legacy-bridge/switch-links";

export function normalizeNavPath(path?: string): string {
    if (!path) return "";

    let normalized = path.replace(/^\.\//, "/");
    if (normalized.endsWith(".html")) {
        normalized = normalized.replace(/\.html$/, "");
    }

    return normalized;
}

export function getStorageAuthTokens() {
    if (typeof window === "undefined") {
        return {
            accessToken: null,
            refreshToken: null,
        };
    }

    return {
        accessToken: localStorage.getItem("access_token"),
        refreshToken: localStorage.getItem("refresh_token"),
    };
}

export function getLegacyAutoLoginHref(
    legacyPath: string,
    user: User | null,
    accessToken: string | null,
    refreshToken: string | null,
): string {
    return buildLegacyAutoLoginUrl({
        yiiBaseUrl: LEGACY_CONFIG.backendUrl || "",
        redirectPath: legacyPath,
        user,
        accessToken,
        refreshToken,
    });
}

export function createInternalClickHandler(
    href: string,
    push: (url: string) => void,
) {
    return (e: MouseEvent<HTMLAnchorElement>) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        push(href);
    };
}