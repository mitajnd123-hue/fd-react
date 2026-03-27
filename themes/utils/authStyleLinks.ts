export type AuthStyleLink = {
  href: string;
  rel: 'stylesheet' | 'preconnect';
  crossOrigin?: 'anonymous';
};

export function getAuthStyleLinks(assetBase: string): AuthStyleLink[] {
  return [
    {
      href: 'https://fonts.googleapis.com',
      rel: 'preconnect',
    },
    {
      href: 'https://fonts.gstatic.com',
      rel: 'preconnect',
      crossOrigin: 'anonymous',
    },
    {
      href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;700&family=Ubuntu:wght@400;500;700&display=swap',
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/css/bootstrap.min.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/css/nifty.min.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/css/demo-purpose/demo-settings.min.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/vendors/loader.css/loader.min.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/vendors/awesome-notifications/style.css`,
      rel: 'stylesheet',
    },
  ];
}
