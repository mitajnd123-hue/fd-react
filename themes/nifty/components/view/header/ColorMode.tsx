import React, { useState, useEffect } from "react";
import Button from "../../ui-element/Button";
import { usePreferences, useUpdateSinglePreference } from '@/hooks/preferences/usePreferences';
import { UserPreferences } from '@/hooks/preferences/interface/preferencesInterface';
import { useLoading } from '@/themes/nifty/context/LoadingContext';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';

export default function ColorMode() {
  const [mounted, setMounted] = useState(false);
  const { data: preferences, isLoading } = usePreferences();
  const { mutate: updateSinglePreference } = useUpdateSinglePreference();
  const { showLoading, hideLoading } = useLoading();
  const router = useRouter();
  const queryClient = useQueryClient();

  // When mounted on client, now we can show the UI
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMounted(true);
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  // Sync DOM theme attribute with backend preferences
  useEffect(() => {
    if (!preferences?.color_mode) return;

    if (preferences.color_mode === 'system') {
      document.documentElement.removeAttribute('data-bs-theme');
      return;
    }

    document.documentElement.setAttribute('data-bs-theme', preferences.color_mode);
  }, [preferences?.color_mode]);

  if (isLoading || !preferences) return null;

  const handleChange = (key: keyof UserPreferences, value: unknown) => {
    showLoading('viewport');
    updateSinglePreference({ key, value }, {
      onSuccess: () => {
        // Invalidate and refetch preferences
        queryClient.invalidateQueries({ queryKey: ['user-preferences'] });

        // Refresh Next.js components
        router.refresh();

        setTimeout(() => hideLoading('viewport'), 800);
      },
      onError: () => {
        hideLoading('viewport');
      }
    });
  }


  const currentTheme = preferences?.color_mode || 'light';

  const getIcon = (mode: string) => {
    switch (mode) {
      case 'light': return <i className="psi-sun-2 fs-5" />;
      case 'dark': return <i className="psi-half-moon fs-5" />;
      case 'system': return <i className="psi-contrast fs-5" />;
      default: return <i className="psi-sun-2 fs-5" />;
    }
  };

  if (!mounted) {
    return (
      <div className="btn-group color-mode">
        <Button
          type="button"
          className="cm-selected dropdown-toggle hide-arrow header__btn btn btn-icon btn-sm"
          data-bs-toggle="dropdown"
          aria-expanded="false"
        >
          <span className="cm-selected-icon" />
        </Button>
      </div>
    );
  }

  const handleThemeChange = (newTheme: string) => {
    if (newTheme === 'system') {
      document.documentElement.removeAttribute('data-bs-theme');
    } else {
      document.documentElement.setAttribute('data-bs-theme', newTheme);
    }
    handleChange('color_mode', newTheme);
  };

  return (
    <div className="btn-group color-mode">
      <Button
        type="button"
        className="cm-selected dropdown-toggle hide-arrow header__btn btn btn-icon btn-sm"
        data-bs-toggle="dropdown"
        aria-expanded="false"
      >
        {getIcon(currentTheme)}
      </Button>
      <div className="dropdown-menu dropdown-menu-end w-100px min-w-0">
        <Button
          className={`dropdown-item cm-switcher${currentTheme === "light" ? " active" : ""}`}
          type="button"
          data-color-mode="light"
          onClick={() => handleThemeChange("light")}
        >
          <i className="psi-sun-2 fs-5" />
          <span className="ms-2">Light</span>
        </Button>
        <Button
          className={`dropdown-item cm-switcher${currentTheme === "dark" ? " active" : ""}`}
          type="button"
          data-color-mode="dark"
          onClick={() => handleThemeChange("dark")}
        >
          <i className="psi-half-moon fs-5" />
          <span className="ms-2">Dark</span>
        </Button>
        <Button
          className={`dropdown-item cm-switcher${currentTheme === "system" ? " active" : ""}`}
          type="button"
          data-color-mode="system"
          onClick={() => handleThemeChange("system")}
        >
          <i className="psi-contrast fs-5" />
          <span className="ms-2">System</span>
        </Button>
      </div>
    </div>
  );
}
