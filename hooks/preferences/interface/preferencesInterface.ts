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

export interface ColorHeaderModeSelectorProps {
    selectedHeaderMode: string;
    headerModeRows: HeaderModeOption[][];
    onChange: (mode: string) => void;
}