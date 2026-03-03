import React from 'react';

export interface RouteConfig {
    path: string;
    name: string;
    componentKey: string;
    layout: 'main' | 'auth';
    metadata?: {
        title: string;
        description?: string;
    };
}
