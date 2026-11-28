const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000';
export const siteUrl = rawSiteUrl.replace(/\/+$/, '');
export const siteName = 'Pramod Weather Monitoring';
export const siteDescription = 'Live weather conditions, 7-day forecasts, interactive maps, alerts, and location comparisons for cities around the world.';
export const absoluteUrl = (path = '/') => `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
