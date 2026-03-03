"use client";

import React from "react";

interface NavCategoryProps {
    caption?: string;
    children: React.ReactNode;
}

export default function NavCategory({ caption, children }: NavCategoryProps) {
    return (
        <div className="mainnav__categoriy py-1">
            {caption && (
                <h6 className="mainnav__caption mt-0 fw-bold">{caption}</h6>
            )}
            <ul className="mainnav__menu nav flex-column">
                {children}
            </ul>
        </div>
    );
}
