import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/site';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap { return [{ url: absoluteUrl('/'), lastModified: new Date(), changeFrequency: 'daily', priority: 1 }]; }
