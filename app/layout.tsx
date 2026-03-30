import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getLocale } from 'next-intl/server';
import { locales, defaultLocale, type Locale } from '@/i18n/config';
import { ACTIVE_THEME, getCurrentTheme } from '@/themes/theme.config';
import { getAuthStyleLinks } from '@/themes/utils/authStyleLinks';
import { cookies } from 'next/headers';
import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const assetBase = getCurrentTheme().assetBase;
  const shouldPreloadAuthStyles = ACTIVE_THEME === 'nifty';
  const authStyleLinks = shouldPreloadAuthStyles ? getAuthStyleLinks(assetBase) : [];

  // Get the locale from cookie or getLocale() as fallback
  // In some next-intl versions with localePrefix: 'never', 
  // getLocale() on server-side might default to en if not careful.
  const locale = cookieStore.get('NEXT_LOCALE')?.value as Locale || await getLocale() as Locale || defaultLocale;

  // Get messages for the locale
  const messages = await getMessages({ locale });

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {authStyleLinks.map((link) => (
          <link
            key={link.href}
            data-theme-style="nifty-auth"
            rel={link.rel}
            href={link.href}
            crossOrigin={link.crossOrigin}
          />
        ))}
      </head>
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
