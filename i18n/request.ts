import { getRequestConfig } from 'next-intl/server';
import { locales, defaultLocale, type Locale } from './config';
import { cookies } from 'next/headers';

export default getRequestConfig(async ({ locale }) => {
    // If locale is missing (common with localePrefix: 'never'), check the cookie
    let targetLocale = locale;
    if (!targetLocale) {
        const cookieStore = await cookies();
        targetLocale = cookieStore.get('NEXT_LOCALE')?.value || defaultLocale;
    }

    // Use default locale if the incoming locale is invalid
    const validLocale = (locales.includes(targetLocale as Locale) ? targetLocale : defaultLocale) as string;

    return {
        locale: validLocale,
        messages: (await import(`../messages/${validLocale}.json`)).default
    };
});
