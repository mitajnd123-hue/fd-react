import React from "react";

type SkeletonProps = {
    /** Shape variant */
    variant?: "text" | "circle" | "rect" | "card";
    /** Number of text lines to render (only for variant="text") */
    lines?: number;
    width?: string | number;
    height?: string | number;
    className?: string;
    /** Extra class(es) on the wrapper when lines > 1 */
    wrapperClassName?: string;
};

/**
 * Generic skeleton placeholder.
 *
 * Usage:
 *   <Skeleton variant="text" />                     – single line
 *   <Skeleton variant="text" lines={3} />            – 3 lines
 *   <Skeleton variant="circle" width={40} height={40} />
 *   <Skeleton variant="rect" width="100%" height={200} />
 *   <Skeleton variant="card" height={120} />
 */
export default function Skeleton({
    variant = "text",
    lines = 1,
    width,
    height,
    className = "",
    wrapperClassName = "",
}: SkeletonProps) {
    const style: React.CSSProperties = {};
    if (width !== undefined) style.width = typeof width === "number" ? `${width}px` : width;
    if (height !== undefined) style.height = typeof height === "number" ? `${height}px` : height;

    /* Preset styles per variant */
    const variantClass: Record<NonNullable<SkeletonProps["variant"]>, string> = {
        text:   "skeleton-line",
        circle: "skeleton-circle",
        rect:   "skeleton-rect",
        card:   "skeleton-card-block",
    };

    const base = `skeleton-box ${variantClass[variant]} ${className}`;

    if (variant === "text" && lines > 1) {
        return (
            <div className={`skeleton-lines ${wrapperClassName}`}>
                {Array.from({ length: lines }).map((_, i) => (
                    <div
                        key={i}
                        className={base}
                        style={{
                            ...style,
                            /* last line slightly shorter for natural look */
                            width: i === lines - 1 ? "65%" : (style.width ?? "100%"),
                        }}
                    />
                ))}
            </div>
        );
    }

    return <div className={base} style={style} />;
}
