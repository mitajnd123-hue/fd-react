import type { AuthStyleLink as StyleLink } from './authStyleLinks';

export type { StyleLink };

export function getMainStyleLinks(assetBase: string): StyleLink[] {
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
      href: 'https://fonts.googleapis.com/css2?family=Geist:wght@100..900&display=swap',
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/css/bootstrap.min.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/css/nifty.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/css/demo-purpose/demo-icons.min.css`,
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
      href: `${assetBase}/css/agtables/ag-tables.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/vendors/themify-icons/themify-icons.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/vendors/flag-icons/css/flag-icons.min.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/premium/icon-sets/line-icons/premium-line-icons.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/vendors/awesome-notifications/style.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/css/attendance/attendance.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/css/summary/summary.css`,
      rel: 'stylesheet',
    },
    {
      href: `${assetBase}/css/activity/act-team-card.css`,
      rel: 'stylesheet',
    },
  ];
}
