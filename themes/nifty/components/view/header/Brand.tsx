"use client";

import Image from "next/image";
import Link from "next/link";
import { ASSET_BASE } from "@/themes/nifty/utils/assets";
import { usePreferences } from "@/hooks/preferences/usePreferences";

export default function Brand() {
  const { data: preferences } = usePreferences();

  const selectedHeaderMode = preferences?.color_header_mode;
  const selectedColorMode = preferences?.color_mode || "light";

  // Determine logo variant based on sidebar mode + header mode combinations in light mode.
  const sidebarNavigationMode = preferences?.sidebar_navigation_mode;
  const isFairOrTallHeader =
    selectedHeaderMode === "tm--fair-hd" || selectedHeaderMode === "tm--tall-hd";
  const isPrimaryHeader = selectedHeaderMode === "tm--primary-mn";
  const isPushSlideReveal =
    sidebarNavigationMode === "push" ||
    sidebarNavigationMode === "slide" ||
    sidebarNavigationMode === "reveal";
  const isMiniOrMaxi =
    sidebarNavigationMode === "mini" || sidebarNavigationMode === "maxi";
  const logoSuffix =
    selectedColorMode !== "light"
      ? "light"
      : isPushSlideReveal && isFairOrTallHeader
        ? "light"
        : isPushSlideReveal && isPrimaryHeader
          ? "dark"
          : isMiniOrMaxi && isFairOrTallHeader
            ? "dark"
            : "light";

  return (
    <div className="header__brand">
      <div className="brand-wrap w-100">
        <Link
          href="/"
          className="brand-img stretched-link d-flex align-items-center justify-content-center"
          style={{ height: "100%", width: "100%" }}
        >
          {/* Favicon for mini sidebar */}
          <Image
            src={`${ASSET_BASE}/img/favicon-${logoSuffix}.png`}
            alt="NuWave Favicon"
            width={0}
            height={0}
            priority
            className="d-mn-min"
          />
          {/* Desktop logo for maxi sidebar */}
          <Image
            src={`${ASSET_BASE}/img/desktop-${logoSuffix}.png`}
            alt="NuWave Logo"
            width={0}
            height={0}
            priority
            className="d-mn-max"
          />
        </Link>
      </div>
    </div>
  );
}

