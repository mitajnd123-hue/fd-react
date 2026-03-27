"use client";

import { API_ENDPOINTS } from "@/routes/apiEndpoints";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { notification_alert } from "@/utils/notifications";
import { decryptIfEnabled, encryptIfEnabled } from "@/utils/enAndDecUtils";
import { useEffect, useRef } from "react";
import { useLoading } from "@/themes/nifty/context/LoadingContext";
import { useRouter } from "next/navigation";
import { getAccessToken } from "@/utils/auth";

export interface UserPreferences {
    id?: number;
    user_id?: number;
    layout_type: 'fluid' | 'boxed' | 'centered';
    layout_transition: string;
    layout_sticky_header: boolean;
    layout_direction: 'ltr' | 'rtl';
    layout_boxed_bg?: string;
    sidebar_sticky_nav: boolean;
    sidebar_widget_profile: boolean;
    sidebar_navigation_mode: 'mini' | 'maxi' | 'push' | 'slide' | 'reveal';
    sidebar_disable_backdrop: boolean;
    sidebar_static_position: boolean;
    sidebar_stuck: boolean;
    sidebar_unite: boolean;
    sidebar_pinned: boolean;
    color_mode: 'light' | 'dark' | 'system';
    color_scheme: 'gray' | 'navy' | 'ocean' | 'lime' | 'violet' | 'orange' | 'teal' | 'corn' | 'cherry' | 'coffee' | 'pear' | 'night';
    color_header_mode?: string;
    color_nav_mode?: string;
    header_style: string;
    header_fixed: boolean;
    header_shadow: boolean;
    font_size: number;
    font_family?: string;
    scrollbar_body: boolean;
    scrollbar_sidebars: boolean;
    language: string;
    timezone?: string;
    date_format: string;
    time_format: string;
}

export interface HeaderModeOption {
    label: string;
    mode: string;
    image: string;
}

const API_PATH = API_ENDPOINTS.PREFERENCES.INDEX;

const getHeaders = () => {
    const token = getAccessToken() || '';
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

/**
 * Hook to fetch user preferences
 */
export const usePreferences = () => {
    return useQuery<UserPreferences>({
        queryKey: ["user-preferences"],
        queryFn: async () => {
            const response = await fetch(API_PATH, {
                headers: getHeaders(),
            });

            const result = await response.json();

            if (!response.ok) throw new Error(result.message || "Failed to fetch preferences");
            const decrypted = decryptIfEnabled(result.data);
            const preferences = decrypted?.preferences || decrypted;
            // Extract preferences from the nested data structure
            // return result.data?.preferences || result.data;
            return preferences;
        },
        staleTime: 1000 * 60 * 60, // 1 hour
    });
};

/**
 * Hook to update a single preference setting
 */
export const useUpdateSinglePreference = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ key, value }: { key: keyof UserPreferences; value: unknown }) => {
            const encryptedBody = encryptIfEnabled({ key, value });
            const response = await fetch(API_PATH, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify(encryptedBody),
            });

            // Get full response for dynamic message
            const result = await response.json();

            if (!response.ok) throw new Error(result.message || "Failed to update preference");

            return result;
        },
        onSuccess: (response) => {
            // Extract preferences from response data
            const preferences = response.data?.preferences || response.data;
            queryClient.setQueryData(["user-preferences"], preferences);
            
            // Use dynamic message from API response
            notification_alert('success', response.message);
        },
        onError: (error: Error) => {
            // Show error notification with dynamic message from API
            notification_alert('danger', error.message);
        },
    });
};

const usePreferenceChangeHandler = () => {
    const { mutate: updateSinglePreference } = useUpdateSinglePreference();
    const { showLoading, hideLoading } = useLoading();
    const router = useRouter();
    const queryClient = useQueryClient();

    const handlePreferenceChange = (key: keyof UserPreferences, value: unknown) => {
        showLoading('viewport');
        updateSinglePreference(
            { key, value },
            {
                onSuccess: () => {
                    queryClient.invalidateQueries({ queryKey: ["user-preferences"] });
                    router.refresh();
                    setTimeout(() => hideLoading('viewport'), 800);
                },
                onError: () => {
                    hideLoading('viewport');
                }
            }
        );
    };


    return { handlePreferenceChange };
};

export const useColorPreferences = () => {
    const { data: preferences, isLoading } = usePreferences();
    const { handlePreferenceChange } = usePreferenceChangeHandler();

    const colorSchemes: UserPreferences["color_scheme"][] = [
        "gray",
        "navy",
        "ocean",
        "lime",
        "violet",
        "orange",
        "teal",
        "corn",
        "cherry",
        "coffee",
        "pear",
        "night"
    ];

    const selectedColorScheme = preferences?.color_scheme || "navy";
    const selectedHeaderMode = preferences?.color_header_mode || "tm--primary-mn";
    const selectedColorMode = preferences?.color_mode || "light";

    const headerModeRows: HeaderModeOption[][] = [
        [
            { label: 'Expanded Header', mode: 'tm--expanded-hd', image: 'expanded-header.png' },
            { label: 'Fair Header', mode: 'tm--fair-hd', image: 'fair-header.png' },
            { label: 'Full Header', mode: 'tm--full-hd', image: 'full-header.png' }
        ],
        [
            { label: 'Primary Nav', mode: 'tm--primary-mn', image: 'navigation.png' },
            { label: 'Brand', mode: 'tm--primary-brand', image: 'brand.png' },
            { label: 'Tall Header', mode: 'tm--tall-hd', image: 'tall-header.png' }
        ]
    ];

    const colorContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (colorContainerRef.current) {
            colorSchemes.forEach((color) => {
                const buttonElement = document.getElementById(`dm_color_${color}`);
                if (buttonElement) {
                    buttonElement.classList.remove("active");
                }
            });
            const selectedButtonElement = document.getElementById(`dm_color_${selectedColorScheme}`);
            if (selectedButtonElement) {
                selectedButtonElement.classList.add("active");
            }
        }
    }, [selectedColorScheme, colorSchemes]);

    return {
        preferences,
        isLoading,
        colorSchemes,
        selectedColorScheme,
        selectedHeaderMode,
        selectedColorMode,
        headerModeRows,
        colorContainerRef,
        handlePreferenceChange
    };
};

export const useLayoutPreferences = () => {
    const { data: preferences, isLoading } = usePreferences();
    const { handlePreferenceChange } = usePreferenceChangeHandler();

    const currentLayoutType = preferences?.layout_type || "fluid";
    const currentDirection = preferences?.layout_direction || "ltr";
    const currentTransition = preferences?.layout_transition || "out-quart";
    const isStickyHeader = Boolean(preferences?.layout_sticky_header);

    return {
        preferences,
        isLoading,
        currentLayoutType,
        currentDirection,
        currentTransition,
        isStickyHeader,
        handlePreferenceChange
    };
};

export const useSidebarPreferences = () => {
    const { data: preferences, isLoading } = usePreferences();
    const { handlePreferenceChange } = usePreferenceChangeHandler();

    const isStickySidebar = Boolean(preferences?.sidebar_sticky_nav);
    const isSidebarProfileWidgetEnabled = Boolean(preferences?.sidebar_widget_profile);
    const sidebarNavigationMode = preferences?.sidebar_navigation_mode || "maxi";

    return {
        preferences,
        isLoading,
        isStickySidebar,
        isSidebarProfileWidgetEnabled,
        sidebarNavigationMode,
        handlePreferenceChange
    };
};

