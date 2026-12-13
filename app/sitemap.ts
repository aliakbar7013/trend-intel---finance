import type { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/posts';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://trendintel.blog';
  const posts = getAllPosts();
  const latestDate = posts[0] ? new Date(posts[0].date) : new Date();

  const regionEntries: MetadataRoute.Sitemap = ['india', 'uae', 'us', 'global'].map((slug) => ({
    url: `${baseUrl}/region/${slug}`,
    lastModified: latestDate,
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: latestDate,
      changeFrequency: 'hourly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/tools`,
      lastModified: latestDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: latestDate,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/editorial-policy`,
      lastModified: latestDate,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: latestDate,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    ...regionEntries,
    ...postEntries,
  ];
}
