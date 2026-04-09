/**
 * Skeleton Components
 * ─────────────────────────────────────────────────────────────────
 * Base <Skeleton> primitive + named, ready-to-use layout skeletons.
 * Import what you need and drop it in place of your loading state.
 *
 * Usage:
 *   import Skeleton, { ProfileCardSkeleton, FormSkeleton, TableSkeleton } from '@/themes/nifty/components/common/skeletons';
 *
 *   if (isLoading) return <ProfileCardSkeleton />;
 */

import React from "react";

// ─── Base Skeleton primitive ──────────────────────────────────────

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
                            width: i === lines - 1 ? "65%" : (style.width ?? "100%"),
                        }}
                    />
                ))}
            </div>
        );
    }

    return <div className={base} style={style} />;
}

// ─── helpers ─────────────────────────────────────────────────────

const S = ({
    w = "100%",
    h,
    v = "rect" as const,
    cls = "",
}: {
    w?: string | number;
    h: number;
    v?: "rect" | "circle" | "text";
    cls?: string;
}) => <Skeleton variant={v} width={w} height={h} className={cls} />;

const SkCard = ({
    children,
    cls = "",
}: {
    children: React.ReactNode;
    cls?: string;
}) => (
    <div className={`card shadow-sm border-0 ${cls}`}>
        <div className="card-body p-4">{children}</div>
    </div>
);

// ─── 1. Profile / Employee detail card ───────────────────────────

export function ProfileCardSkeleton() {
    return (
        <div className="card shadow-sm">
            <div className="card-body p-4">
                <div className="row align-items-center g-3">
                    {/* left: name + contact rows */}
                    <div className="col-12 col-md">
                        <S v="text" w="50%" h={22} cls="mb-3" />
                        <Skeleton variant="text" lines={4} />
                    </div>
                    {/* centre: business unit / dept / manager */}
                    <div className="col-12 col-md">
                        <Skeleton variant="text" lines={3} />
                    </div>
                    {/* right: profile photo */}
                    <div className="col-12 col-md-auto">
                        <S v="rect" w={200} h={200} />
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── 2. Generic form skeleton ─────────────────────────────────────
// fields × cols, e.g. <FormSkeleton fields={8} cols={3} />

export function FormSkeleton({ fields = 6, cols = 2 }: { fields?: number; cols?: number }) {
    const colClass = `col-md-${Math.floor(12 / cols)}`;
    return (
        <SkCard>
            <div className="row g-3">
                {[...Array(fields)].map((_, i) => (
                    <div key={i} className={`col-12 ${colClass}`}>
                        <S v="text" w="50%" h={12} cls="mb-1" />
                        <S v="rect" w="100%" h={40} />
                    </div>
                ))}
            </div>
        </SkCard>
    );
}

// ─── 3. Table / list rows skeleton ───────────────────────────────

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
    return (
        <div className="d-flex flex-column gap-2">
            {[...Array(rows)].map((_, i) => (
                <S key={i} v="rect" w="100%" h={44} />
            ))}
        </div>
    );
}

// ─── 4. Stats / summary cards skeleton ───────────────────────────

export function StatsCardsSkeleton({ count = 4, colClass = "col-md-3" }: { count?: number; colClass?: string }) {
    return (
        <div className="row g-3">
            {[...Array(count)].map((_, i) => (
                <div key={i} className={colClass}>
                    <SkCard cls="h-100">
                        <div className="d-flex align-items-center gap-3">
                            <S v="rect" w={48} h={48} />
                            <div className="flex-grow-1">
                                <S v="text" w="60%" h={13} cls="mb-2" />
                                <S v="text" w="40%" h={22} />
                            </div>
                        </div>
                    </SkCard>
                </div>
            ))}
        </div>
    );
}

// ─── 5. Detail view (left content + right sidebar) ───────────────

export function DetailViewSkeleton({ leftCols = 8, rows = 5 }: { leftCols?: number; rows?: number }) {
    const rightCols = 12 - leftCols;
    return (
        <div className="row g-4">
            <div className={`col-lg-${leftCols}`}>
                <SkCard>
                    <S v="text" w="40%" h={22} cls="mb-4" />
                    {[...Array(rows)].map((_, i) => (
                        <div key={i} className="mb-3">
                            <S v="text" w="30%" h={12} cls="mb-1" />
                            <S v="rect" w="100%" h={18} />
                        </div>
                    ))}
                </SkCard>
            </div>
            <div className={`col-lg-${rightCols}`}>
                <SkCard>
                    <Skeleton variant="text" lines={6} />
                </SkCard>
            </div>
        </div>
    );
}

// ─── 6. Card grid (e.g. player cards, HR info cards) ─────────────

export function CardGridSkeleton({
    count = 9,
    colClass = "col-md-4",
    avatarVariant = "circle" as "circle" | "rect",
    avatarSize = 48,
}: {
    count?: number;
    colClass?: string;
    avatarVariant?: "circle" | "rect";
    avatarSize?: number;
}) {
    return (
        <div className="row g-3">
            {[...Array(count)].map((_, i) => (
                <div key={i} className={colClass}>
                    <SkCard cls="h-100">
                        <div className="d-flex align-items-center gap-3">
                            <Skeleton variant={avatarVariant} width={avatarSize} height={avatarSize} />
                            <Skeleton variant="text" lines={2} wrapperClassName="flex-grow-1" />
                        </div>
                    </SkCard>
                </div>
            ))}
        </div>
    );
}

// ─── 7. List rows (name + meta, like player/employee lists) ──────

export function ListRowsSkeleton({ rows = 6 }: { rows?: number }) {
    return (
        <div className="d-flex flex-column gap-0">
            {[...Array(rows)].map((_, i) => (
                <div key={i} className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
                    <S v="text" w="55%" h={14} />
                    <S v="text" w="15%" h={11} />
                </div>
            ))}
        </div>
    );
}

// ─── 8. Dashboard ────────────────────────────────────────────────

const IconRow = ({ size, cls = '' }: { size: number; cls?: string }) => (
    <div className={`d-flex align-items-center gap-3 ${cls}`}>
        <S v="rect" w={size} h={size} />
        <Skeleton variant="text" lines={2} wrapperClassName="flex-grow-1" />
    </div>
);

export function DashboardSkeleton() {
    return (
        <>
            {/* Page Header */}
            <div className="mb-4">
                <S v="text" w={220} h={28} cls="mb-2" />
                <S v="text" w={160} h={16} />
            </div>

            {/* Summary Cards (3) + Attendance Cards (4) */}
            <div className="mb-4">
                <div className="row g-3">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="col-md-4">
                            <SkCard cls="h-100"><IconRow size={56} /></SkCard>
                        </div>
                    ))}
                    {[...Array(4)].map((_, i) => (
                        <div key={`a${i}`} className="col-md-3">
                            <SkCard cls="h-100">
                                <IconRow size={40} cls="mb-3" />
                                <S v="text" w="50%" h={8} />
                            </SkCard>
                        </div>
                    ))}
                </div>
            </div>

            {/* Punch Status + Alert */}
            <div className="row g-3 mb-4">
                <div className="col-12">
                    <SkCard>
                        <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
                            <IconRow size={56} cls="flex-grow-1" />
                            <S v="rect" w={90} h={30} />
                        </div>
                    </SkCard>
                </div>
                <div className="col-12">
                    <S v="rect" w="100%" h={52} />
                </div>
            </div>

            {/* HR Info Cards (3) */}
            <div className="row g-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="col-lg-4 col-md-6">
                        <SkCard cls="h-100">
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <S v="text" w="50%" h={16} />
                                <S v="rect" w={60} h={22} />
                            </div>
                            {[...Array(4)].map((_, j) => (
                                <div key={j} className="d-flex align-items-center gap-2 mb-3">
                                    <Skeleton variant="circle" width={40} height={40} />
                                    <Skeleton variant="text" lines={2} wrapperClassName="flex-grow-1" />
                                </div>
                            ))}
                        </SkCard>
                    </div>
                ))}
            </div>
        </>
    );
}
