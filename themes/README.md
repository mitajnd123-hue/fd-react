# Theme Architecture

This project supports multiple themes through a centralized configuration and a standardized asset loading strategy.

## How it works

1.  **Configuration**: The active theme is defined in `themes/theme.config.ts`.
2.  **Asset Loading**: Each theme has its own folder in `public/` (e.g., `public/nifty/assets`).
3.  **Path Resolution**: The `themes/utils/assetPath.ts` utility handles prepending the correct base path for the active theme.

## Adding a New Theme

To add a new theme (e.g., "modern"):

1.  **Create Folders**:
    *   `themes/modern/`: For theme-specific components and logic.
    *   `public/modern/assets/`: For stylesheets, scripts, and images.

2.  **Register Theme**:
    Add the theme to `THEME_CONFIG` in `themes/theme.config.ts`:
    ```typescript
    modern: {
        id: 'modern',
        name: 'Modern Theme',
        assetBase: '/modern/assets',
    }
    ```

3.  **Implement Components**:
    Create the necessary layout components in `themes/modern/components/layout`. Refer to `themes/nifty` for inspiration.

4.  **Reference Assets**:
    Use the `assetPath` utility to load assets:
    ```typescript
    import { assetPath } from '@/themes/utils/assetPath';
    // ...
    <link rel="stylesheet" href={assetPath('/css/styles.css')} />
    ```

5.  **Switch Theme**:
    Update `ACTIVE_THEME` in `themes/theme.config.ts` to `modern`.

## Directory Structure

```text
themes/
├── theme.config.ts     <-- Central theme switcher
├── utils/
│   └── assetPath.ts    <-- Shared asset utility
├── nifty/              <-- Current default theme
│   ├── components/
│   ├── context/
│   └── utils/
└── demo/               <-- Demo theme placeholder
```
