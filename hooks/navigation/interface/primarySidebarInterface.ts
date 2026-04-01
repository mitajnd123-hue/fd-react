export interface NavCategoryProps {
    caption?: string;
    children: React.ReactNode;
}

export interface SubItem {
  label: string;
  path?: string;
  isExternal?: boolean;
  visible?: boolean;
  subItems?: SubItem[]; // Nested submenus 
}

export interface MenuItem {
  label: string;
  icon: string;
  path?: string;
  subItems?: SubItem[];
  visible?: boolean;
}

export interface MenuGroup {
  caption?: string;
  items: MenuItem[];
}

export interface SubItem {
    label: string;
    path?: string;
    isExternal?: boolean;
    badge?: {
        text: string;
        color: string;
    };
    disabled?: boolean;
    subItems?: SubItem[]; // Nested submenus 
}

export interface NavItemProps {
    label: string;
    path?: string;
    icon: string;
    subItems?: SubItem[];
    currentPath: string;
}

export interface SubItem {
    label: string;
    path?: string;
    isExternal?: boolean;
    badge?: {
        text: string;
        color: string;
    };
    disabled?: boolean;
    subItems?: SubItem[]; // Nested submenus 
}

export interface NavSubmenulistProps {
    items: SubItem[];
    currentPath: string;
}