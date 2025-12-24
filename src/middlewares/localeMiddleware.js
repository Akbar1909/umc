import createMiddleware from 'next-intl/middleware';

export function localeMiddleware() {
  return createMiddleware({
    // A list of all locales that are supported
    locales: ['ru', 'uz', 'uzc'],

    // If this locale is matched, pathnames work without a prefix (e.g. `/about`)
    defaultLocale: 'uz',
    localePrefix: 'always',
    localeDetection: false,
  });
}
