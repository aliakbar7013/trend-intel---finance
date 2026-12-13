import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/admin',
    },
    sitemap: [
      'https://trendintel.blog/sitemap.xml',
      'https://trendintel.blog/news-sitemap.xml',
    ],
  };
}
