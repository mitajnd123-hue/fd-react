"use client";

import MegaMenu from "./MegaMenu";
import Notifications from "./Notifications";
import UserMenu from "./UserMenu";
import ColorMode from "./ColorMode";
import LanguageSwitcher from "./LanguageSwitcher";
import Button from "../../ui-element/Button";
import { usePreferences, useUpdateSinglePreference } from '@/hooks/preferences/usePreferences';
import type { UserPreferences } from '@/hooks/preferences/interface/preferencesInterface';
import { useLoading } from '@/themes/nifty/context/LoadingContext';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';

export default function HeaderActions() {
  const { data: preferences } = usePreferences();
  const { mutate: updateSinglePreference } = useUpdateSinglePreference();
  const { showLoading, hideLoading } = useLoading();
  const router = useRouter();
  const queryClient = useQueryClient();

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


  const currentFontSize = preferences?.font_size || 16;

  return (
    <>
      <MegaMenu />
      <LanguageSwitcher />
      <Notifications />
      <UserMenu />

      <div className="vr mx-1 d-none d-md-block"></div>

      <ColorMode />

      <div className="vr mx-1 d-none d-md-block"></div>

      <button
        className="sidebar-toggler header__btn btn btn-icon btn-sm"
        type="button"
        aria-label="Sidebar button"
      >
        <i className="psi-dot-vertical"></i>
      </button>
      <div className="d-flex align-items-center justify-content-end gap-1 flex-fill">
        <Button
          className="btn btn-icon btn-sm btn-light shadow-none border"
          onClick={() => {
            const newSize = Math.max(14, currentFontSize - 1);
            handleChange('font_size', newSize);
          }}
          type="button"
        >
          <span className="fw-bold" style={{ fontSize: '14px' }}>A</span>
        </Button>

        {/* <span className="fw-bold">{currentFontSize}px</span> */}

        <Button
          className="btn btn-icon btn-sm btn-light shadow-none border"
          onClick={() => {
            const newSize = Math.min(20, currentFontSize + 1);
            handleChange('font_size', newSize);
          }}
          type="button"
        >
          <span className="fw-bold" style={{ fontSize: '19px' }}>A</span>
        </Button>
      </div>
    </>
  );
}
