"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";

interface ConfirmDialogLockPinProps {
    show: boolean;
    title: string;
    children?: React.ReactNode;
    onClose: () => void;
    onConfirm?: () => void;
    confirmText?: string;
    cancelText?: string;
    confirmButtonClass?: string;
    hideFooter?: boolean;
    size?: "sm" | "lg" | "xl";
}

export default function ConfirmDialogLockPin({
    show,
    title,
    children,
    onClose,
    onConfirm,
    confirmText = "Confirm",
    cancelText = "Cancel",
    confirmButtonClass = "btn-danger",
    hideFooter = false,
    size,
}: ConfirmDialogLockPinProps) {
    const canUseDOM = typeof window !== "undefined" && typeof document !== "undefined" && !!document.body;

    useEffect(() => {
        if (!canUseDOM || !show) return;

        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.body.classList.add("modal-open");

        return () => {
            document.body.style.overflow = originalOverflow;
            document.body.classList.remove("modal-open");
        };
    }, [canUseDOM, show]);

    if (!show) return null;
    if (!canUseDOM) return null;

    const dialogSizeClass = size ? `modal-${size}` : "";

    return createPortal(
        <>
            <div
                className="modal fade show d-block"
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                style={{ display: "block" }}
                onClick={onClose}
            >
                <div
                    className={`modal-dialog modal-dialog-centered ${dialogSizeClass}`.trim()}
                    role="document"
                    onClick={(event) => event.stopPropagation()}
                >
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">{title}</h5>
                            <button type="button" className="btn-close" aria-label="Close" onClick={onClose}></button>
                        </div>

                        <div className="modal-body">{children}</div>

                        {!hideFooter && (
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={onClose}>
                                    {cancelText}
                                </button>
                                {onConfirm && (
                                    <button type="button" className={`btn ${confirmButtonClass}`} onClick={onConfirm}>
                                        {confirmText}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className="modal-backdrop fade show"></div>
        </>,
        document.body
    );
}
