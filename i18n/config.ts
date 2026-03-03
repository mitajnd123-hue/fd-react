export const locales = ['en', 'es', 'fr', 'hi'] as const;
export const defaultLocale = 'en' as const;


export type  Locale = (typeof locales)[number];

export const localeNames: Record<Locale, string> = {
    en: 'English',
    es: 'Español',
    fr: 'Français',
    hi: 'हिन्दी'
};

export const localeFlags: Record<Locale, string> = {
    en: 'fi fi-gb',
    es: 'fi fi-es',
    fr: 'fi fi-fr',
    hi: 'fi fi-in'
};
