"use client";

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { locales, localeNames, localeFlags, type Locale } from '@/i18n/config';
import { usePreferences, useUpdateSinglePreference } from '@/hooks/preferences/usePreferences';
import type { UserPreferences } from '@/hooks/preferences/interface/preferencesInterface';
import { useLoading } from '@/themes/nifty/context/LoadingContext';
import { useQueryClient } from '@tanstack/react-query';
import { startTransition, useEffect } from 'react';

export default function LanguageSwitcher() {
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();
    const t = useTranslations('header');

    const { data: preferences } = usePreferences();
    const { mutate: updateSinglePreference } = useUpdateSinglePreference();
    const { showLoading, hideLoading } = useLoading();
    const queryClient = useQueryClient();

    const handleChange = (key: keyof UserPreferences, value: unknown) => {
        showLoading('viewport');
        updateSinglePreference({ key, value }, {
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: ['user-preferences'] });
                router.refresh();
                setTimeout(() => hideLoading('viewport'), 800);
            },
            onError: () => {
                hideLoading('viewport');
            }
        });
    }


    // Sync language from backend preferences if it differs from current locale
    useEffect(() => {
        if (preferences?.language && preferences.language !== locale) {
            const newLocale = preferences.language as Locale;
            if (locales.includes(newLocale)) {
                startTransition(() => {
                    router.replace(pathname, { locale: newLocale });
                    router.refresh();
                });
            }
        }
    }, [preferences?.language, locale, pathname, router]);

    const handleLanguageChange = (newLocale: Locale) => {
        // Persist to backend
        handleChange('language', newLocale);

        // Update UI
        startTransition(() => {
            router.replace(pathname, { locale: newLocale });
            router.refresh();
        });
    };

    return (
        <div className="dropdown">
            <button
                className="header__btn btn btn-icon btn-sm"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                title={t('language')}
            >
                <i className={`${localeFlags[locale as Locale]} fs-5`}></i>
            </button>

            <div className="dropdown-menu dropdown-menu-end">
                <h6 className="dropdown-header">{t('selectLanguage')}</h6>
                <div className="dropdown-divider"></div>
                {locales.map((loc) => (
                    <button
                        key={loc}
                        className={`dropdown-item d-flex align-items-center ${locale === loc ? 'active' : ''}`}
                        onClick={() => handleLanguageChange(loc)}
                        type="button"
                    >
                        <i className={`${localeFlags[loc]} me-2 fs-5`}></i>
                        <span>{localeNames[loc]}</span>
                        {locale === loc && (
                            <i className="psi-check ms-auto text-primary"></i>
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}
