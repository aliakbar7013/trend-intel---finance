import type { Metadata } from 'next';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { getAllPosts, getAllDrafts } from '@/lib/posts';
import AdminLoginForm from '@/components/admin/AdminLoginForm';
import AdminDashboard from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Console',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return <AdminLoginForm />;
  }

  const posts = getAllPosts();
  const drafts = getAllDrafts();
  const githubConfigured = Boolean(
    process.env.GITHUB_TOKEN && process.env.GITHUB_OWNER && process.env.GITHUB_REPO
  );
  const adsenseConfigured = Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID);

  return (
    <AdminDashboard
      initialPosts={posts}
      initialDrafts={drafts}
      githubConfigured={githubConfigured}
      adsenseConfigured={adsenseConfigured}
    />
  );
}
