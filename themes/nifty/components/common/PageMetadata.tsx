'use client';

import { useLayoutEffect } from 'react';

interface PageMetadataProps {
    title: string;
    description: string;
}

export default function PageMetadata({ title, description }: PageMetadataProps) {
    useLayoutEffect(() => {
        // Update document title
        document.title = title;

        // Update meta description
        let metaDescription = document.head.querySelector('meta[name="description"]');
        if (metaDescription) {
            metaDescription.setAttribute('content', description);
        } else {
            // Create if it doesn't exist
            metaDescription = document.createElement('meta');
            metaDescription.setAttribute('name', 'description');
            metaDescription.setAttribute('content', description);
            document.head.appendChild(metaDescription);
        }
    }, [title, description]);

    return null;
}
