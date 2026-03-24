import type { MouseEvent } from "react";
import type { User } from "@/types/auth.types";
import { buildYiiAutoLoginUrl } from "@/legacy-bridge";
import { getAccessToken, getRefreshToken } from "@/utils/auth";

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
        accessToken: getAccessToken(),
        refreshToken: getRefreshToken(),
    };
}

export function getLegacyAutoLoginHref(
    legacyPath: string,
    user: User | null,
    accessToken: string | null,
    refreshToken: string | null,
): string {
    // Switch bridge: build tokenized Next.js -> Yii URL from one shared helper.
    return buildYiiAutoLoginUrl({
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