'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import type { PostMeta } from '@/lib/posts';

interface AdminDashboardProps {
  initialPosts: PostMeta[];
  initialDrafts: PostMeta[];
  githubConfigured: boolean;
  adsenseConfigured: boolean;
}

type ActiveTab = 'drafts' | 'posts' | 'editor' | 'automation';

const REGIONS = ['India', 'UAE', 'US', 'Global'] as const;

export default function AdminDashboard({
  initialPosts,
  initialDrafts,
  githubConfigured,
  adsenseConfigured,
}: AdminDashboardProps) {
  const [posts, setPosts] = useState<PostMeta[]>(initialPosts);
  const [drafts, setDrafts] = useState<PostMeta[]>(initialDrafts);
  const [activeTab, setActiveTab] = useState<ActiveTab>('posts');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState<boolean>(false);

  // MDX Editor State
  const [editorFolder, setEditorFolder] = useState<'finance' | 'drafts'>('finance');
  const [isEditingExisting, setIsEditingExisting] = useState<boolean>(false);
  const [title, setTitle] = useState<string>('');
  const [slug, setSlug] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [region, setRegion] = useState<string>('India');
  const [category, setCategory] = useState<string>('Markets & Policy');
  const [tagsInput, setTagsInput] = useState<string>('India, Markets, RBI');
  const [image, setImage] = useState<string>('/images/finance/default-finance-cover.webp');
  const [sourcesList, setSourcesList] = useState<{ title: string; url: string }[]>([]);
  const [mdxBody, setMdxBody] = useState<string>('');

  // Automation Controls
  const [batchCount, setBatchCount] = useState<string>('2');

  const stats = useMemo(() => {
    const byRegion = { India: 0, UAE: 0, US: 0, Global: 0 };
    for (const p of posts) {
      if (p.region in byRegion) {
        byRegion[p.region as keyof typeof byRegion]++;
      }
    }
    return {
      total: posts.length,
      pendingDrafts: drafts.length,
      ...byRegion,
    };
  }, [posts, drafts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (regionFilter !== 'All' && p.region !== regionFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [posts, regionFilter, searchQuery]);

  const refreshAllLists = async () => {
    const res = await fetch('/api/admin/posts');
    if (res.ok) {
      const data = await res.json();
      setPosts(data.posts || []);
      setDrafts(data.drafts || []);
    }
  };

  const resetEditorToNew = () => {
    setEditorFolder('finance');
    setIsEditingExisting(false);
    setTitle('');
    setSlug('');
    setDescription('');
    setRegion('India');
    setCategory('Markets & Policy');
    setTagsInput('India, Markets, RBI');
    setImage('/images/finance/default-finance-cover.webp');
    setSourcesList([]);
    setMdxBody(
      'Executive lead paragraph summarizing the market development.\n\n> **Analyst Take:** Add your own market observation or regional context here before publishing.\n\n## Core Analysis\n\nWrite institutional-grade analysis grounded in primary sources.\n'
    );
    setActiveTab('editor');
  };

  const handleLoadArticleForEdit = async (
    targetSlug: string,
    folder: 'finance' | 'drafts'
  ) => {
    setBusy(true);
    setBanner(null);
    try {
      const res = await fetch(
        `/api/admin/posts?slug=${encodeURIComponent(targetSlug)}&folder=${folder}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load article');

      const item = data.post;
      setEditorFolder(folder);
      setIsEditingExisting(true);
      setTitle(item.title);
      setSlug(item.slug);
      setDescription(item.description);
      setRegion(item.region);
      setCategory(item.category);
      setTagsInput((item.tags || []).join(', '));
      setImage(item.image || '/images/finance/default-finance-cover.webp');
      setSourcesList(Array.isArray(item.sources) ? item.sources : []);
      setMdxBody(item.content || '');
      setActiveTab('editor');
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to load article',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveOrPromote = async (e: React.FormEvent, promoteDraft = false) => {
    e.preventDefault();
    setBusy(true);
    setBanner(null);

    try {
      const res = await fetch('/api/admin/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          slug,
          description,
          region,
          category,
          tags: tagsInput,
          image,
          sources: sourcesList,
          content: mdxBody,
          isEdit: isEditingExisting,
          targetFolder: promoteDraft ? 'finance' : editorFolder,
          promoteDraft,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');

      if (promoteDraft) {
        setBanner({
          type: 'success',
          text: `Approved & promoted "${data.slug}" to published briefings (${data.mode})!`,
        });
      } else {
        setBanner({
          type: 'success',
          text: `Saved "${data.slug}.mdx" in ${data.folder} (${data.mode}).`,
        });
      }

      await refreshAllLists();
      setActiveTab(promoteDraft || editorFolder === 'finance' ? 'posts' : 'drafts');
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Save error',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteItem = async (targetSlug: string, folder: 'finance' | 'drafts') => {
    if (!window.confirm(`Delete "${targetSlug}" from ${folder} permanently?`)) return;
    setBusy(true);
    setBanner(null);

    try {
      const res = await fetch(
        `/api/admin/posts?slug=${encodeURIComponent(targetSlug)}&folder=${folder}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');

      if (folder === 'drafts') {
        setDrafts((prev) => prev.filter((d) => d.slug !== targetSlug));
      } else {
        setPosts((prev) => prev.filter((p) => p.slug !== targetSlug));
      }

      setBanner({
        type: 'success',
        text: `Deleted "${targetSlug}" from ${folder} (${data.mode}).`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Delete failed',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRunAction = async (action: 'trigger-autoblog' | 'warm-feeds') => {
    setBusy(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, postsPerRun: batchCount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Action failed');

      setBanner({ type: 'success', text: data.message });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Action error',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    window.location.reload();
  };

  const insertSnippet = (snippet: string) => {
    setMdxBody((prev) => `${prev.trimEnd()}\n\n${snippet}\n`);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Midnight Forest Admin Header */}
      <header className="rounded-3xl bg-gradient-to-br from-[#07221A] via-[#0B2E24] to-[#062019] text-white p-6 sm:p-8 border border-emerald-900/70 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-[11px] font-bold text-emerald-300 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-beacon" />
            <span>Human-Reviewed Editorial Workflow</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Trend Intel Admin Console
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/80 mt-1">
            Storage:{' '}
            <strong className="text-amber-300">
              {githubConfigured ? 'GitHub API Sync' : 'Local Filesystem'}
            </strong>{' '}
            • AdSense:{' '}
            <strong className="text-emerald-300">
              {adsenseConfigured ? 'Active' : 'Pending Client ID'}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={resetEditorToNew}
            className="px-4 py-2 rounded-xl bg-[#047857] hover:bg-[#059669] text-white text-xs font-semibold shadow-2xs transition-colors"
          >
            + New MDX Briefing
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-emerald-100 text-xs font-semibold border border-white/15 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Status Notification Banner */}
      {banner && (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-xs sm:text-sm font-medium flex items-center justify-between gap-3 ${
            banner.type === 'success'
              ? 'bg-[#ECFDF5] border-emerald-200 text-[#065F46]'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span>{banner.text}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs font-bold opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        {[
          { label: 'Draft Queue', value: stats.pendingDrafts, accent: 'text-[#B45309]' },
          { label: 'Published', value: stats.total, accent: 'text-slate-900' },
          { label: 'India Desk', value: stats.India, accent: 'text-[#047857]' },
          { label: 'UAE Desk', value: stats.UAE, accent: 'text-[#047857]' },
          { label: 'US Desk', value: stats.US, accent: 'text-teal-700' },
          { label: 'Global Desk', value: stats.Global, accent: 'text-slate-700' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl border border-[#E5E3DC] p-4 shadow-2xs"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {stat.label}
            </p>
            <p className={`text-2xl font-extrabold mt-1 ${stat.accent}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E3DC] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('drafts')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'drafts'
              ? 'bg-[#B45309] text-white shadow-2xs'
              : 'bg-white text-slate-700 border border-[#E5E3DC] hover:text-[#B45309]'
          }`}
        >
          <span>Drafts Queue</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
              activeTab === 'drafts'
                ? 'bg-white/20 text-white'
                : 'bg-amber-50 text-[#B45309] border border-amber-200'
            }`}
          >
            {drafts.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('posts')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'posts'
              ? 'bg-[#047857] text-white shadow-2xs'
              : 'bg-white text-slate-600 border border-[#E5E3DC] hover:text-[#047857]'
          }`}
        >
          Published Briefings ({posts.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('editor')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'editor'
              ? 'bg-[#047857] text-white shadow-2xs'
              : 'bg-white text-slate-600 border border-[#E5E3DC] hover:text-[#047857]'
          }`}
        >
          {isEditingExisting
            ? `Editing (${editorFolder}): ${slug}`
            : 'MDX Post Studio'}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('automation')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'automation'
              ? 'bg-[#047857] text-white shadow-2xs'
              : 'bg-white text-slate-600 border border-[#E5E3DC] hover:text-[#047857]'
          }`}
        >
          Autoblog &amp; SEO Controls
        </button>
      </div>

      {/* TAB 0: DRAFTS APPROVAL QUEUE */}
      {activeTab === 'drafts' && (
        <div className="bg-white rounded-2xl border border-[#E5E3DC] shadow-2xs overflow-hidden">
          <div className="p-4 sm:p-5 bg-amber-50/50 border-b border-[#E5E3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Pending Editorial Review (`content/drafts/`)
              </h2>
              <p className="text-xs text-slate-600">
                Drafts stay hidden from search engines and sitemaps until you add your Analyst Take
                and click <strong>Review &amp; Approve</strong>.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#F7F6F2] border-b border-[#E5E3DC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Draft Briefing</th>
                  <th className="py-3 px-4">Desk</th>
                  <th className="py-3 px-4 hidden md:table-cell">Sources</th>
                  <th className="py-3 px-4 text-right">Editorial Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {drafts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-sm text-slate-500">
                      No drafts waiting in queue. Trigger a draft batch from{' '}
                      <strong>Autoblog &amp; SEO Controls</strong> or create a post manually.
                    </td>
                  </tr>
                ) : (
                  drafts.map((draft) => (
                    <tr key={draft.slug} className="hover:bg-[#F7F6F2]/50 transition-colors">
                      <td className="py-3.5 px-4 max-w-md">
                        <p className="font-bold text-slate-900 line-clamp-1">{draft.title}</p>
                        <p className="text-[11px] text-slate-400 font-mono truncate">
                          content/drafts/{draft.slug}.mdx
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-[#B45309] border border-amber-200">
                          {draft.region}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 hidden md:table-cell text-slate-600 text-xs">
                        {draft.sources.length} citations • {draft.readingTime}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleLoadArticleForEdit(draft.slug, 'drafts')}
                          className="px-3 py-1.5 rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold shadow-2xs"
                        >
                          Review &amp; Approve →
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteItem(draft.slug, 'drafts')}
                          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-red-50 text-red-600 text-xs font-semibold border border-red-200"
                        >
                          Discard
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 1: PUBLISHED ARTICLES TABLE */}
      {activeTab === 'posts' && (
        <div className="bg-white rounded-2xl border border-[#E5E3DC] shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...REGIONS].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegionFilter(r)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    regionFilter === r
                      ? 'bg-[#ECFDF5] text-[#047857] border border-emerald-200'
                      : 'bg-[#F7F6F2] text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter published briefings..."
              className="w-full sm:w-72 rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-1.5 text-xs text-slate-900 focus:bg-white focus:border-[#047857] focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#F7F6F2] border-b border-[#E5E3DC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Briefing</th>
                  <th className="py-3 px-4">Desk</th>
                  <th className="py-3 px-4 hidden md:table-cell">Category</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredPosts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                      No published briefings match the active filter.
                    </td>
                  </tr>
                ) : (
                  filteredPosts.map((post) => (
                    <tr key={post.slug} className="hover:bg-[#F7F6F2]/50 transition-colors">
                      <td className="py-3.5 px-4 max-w-md">
                        <p className="font-bold text-slate-900 line-clamp-1">{post.title}</p>
                        <p className="text-[11px] text-slate-400 font-mono truncate">
                          /blog/{post.slug}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#047857] border border-emerald-200/80">
                          {post.region}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 hidden md:table-cell text-slate-600 text-xs">
                        {post.category}
                      </td>
                      <td className="py-3.5 px-4 hidden sm:table-cell text-slate-500 text-xs whitespace-nowrap">
                        {new Date(post.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                        <Link
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          className="inline-block px-2.5 py-1 rounded-lg bg-[#F7F6F2] hover:bg-emerald-50 text-slate-700 hover:text-[#047857] text-xs font-semibold border border-[#E5E3DC]"
                        >
                          View ↗
                        </Link>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleLoadArticleForEdit(post.slug, 'finance')}
                          className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-[#047857] text-xs font-semibold border border-emerald-200"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteItem(post.slug, 'finance')}
                          className="px-2.5 py-1 rounded-lg bg-white hover:bg-red-50 text-red-600 text-xs font-semibold border border-red-200"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CREATE / EDIT / APPROVE MDX STUDIO */}
      {activeTab === 'editor' && (
        <form
          onSubmit={(e) => handleSaveOrPromote(e, false)}
          className="bg-white rounded-2xl border border-[#E5E3DC] p-5 sm:p-7 shadow-2xs space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-stone-100">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-bold text-slate-900">
                {isEditingExisting ? `Editing: ${slug}` : 'Publish New MDX Briefing'}
              </h2>
              {editorFolder === 'drafts' && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-[#B45309] border border-amber-200">
                  Unpublished Draft
                </span>
              )}
            </div>

            {isEditingExisting && (
              <button
                type="button"
                onClick={resetEditorToNew}
                className="text-xs font-semibold text-[#047857] hover:underline"
              >
                Switch to New Post
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Headline (H1) *</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm text-slate-900 focus:bg-white focus:border-[#047857] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">URL Slug</span>
              <input
                type="text"
                disabled={isEditingExisting}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm font-mono text-slate-900 disabled:opacity-60 focus:bg-white focus:border-[#047857] focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-slate-700">Meta Description (SEO)</span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm text-slate-900 focus:bg-white focus:border-[#047857] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Regional Desk</span>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm text-slate-900 focus:bg-white focus:border-[#047857] focus:outline-none"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Category</span>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm text-slate-900 focus:bg-white focus:border-[#047857] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Tags</span>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm text-slate-900 focus:bg-white focus:border-[#047857] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Hero Image Path</span>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm font-mono text-slate-900 focus:bg-white focus:border-[#047857] focus:outline-none"
              />
            </label>
          </div>

          {/* Quick-Insert Toolbar (Analyst Take + Calculators) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-semibold text-slate-700">MDX Content Body *</span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet(
                      '> **Analyst Take (Ali Akbar):** Add your first-hand market observation or regional comparison here before approving.'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-[#B45309] text-[#B45309] hover:text-white text-[11px] font-semibold border border-amber-200 transition-colors"
                >
                  + Analyst Take
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet('<IndiaCapitalGainsCalculator />')}
                  className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] hover:bg-[#047857] text-[#047857] hover:text-white text-[11px] font-semibold border border-emerald-200 transition-colors"
                >
                  + India LTCG/STCG
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet('<SipCompoundCalculator defaultCurrency="INR" />')
                  }
                  className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] hover:bg-[#047857] text-[#047857] hover:text-white text-[11px] font-semibold border border-emerald-200 transition-colors"
                >
                  + SIP Calculator
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet('<RemittanceTaxCalculator defaultMode="remittance" />')
                  }
                  className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] hover:bg-[#047857] text-[#047857] hover:text-white text-[11px] font-semibold border border-emerald-200 transition-colors"
                >
                  + FX Remittance
                </button>
              </div>
            </div>

            <textarea
              required
              rows={15}
              value={mdxBody}
              onChange={(e) => setMdxBody(e.target.value)}
              className="w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/60 p-4 text-xs sm:text-sm font-mono text-slate-900 focus:bg-white focus:border-[#047857] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab(editorFolder === 'drafts' ? 'drafts' : 'posts')}
              className="px-4 py-2.5 rounded-xl bg-[#F7F6F2] text-slate-700 text-xs sm:text-sm font-semibold border border-[#E5E3DC]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F7F6F2] disabled:opacity-60 text-slate-800 text-xs sm:text-sm font-semibold border border-[#E5E3DC] transition-colors"
            >
              {busy
                ? 'Saving...'
                : editorFolder === 'drafts'
                ? 'Save Draft Changes'
                : isEditingExisting
                ? 'Save & Commit Changes'
                : 'Publish Briefing'}
            </button>

            {editorFolder === 'drafts' && (
              <button
                type="button"
                disabled={busy}
                onClick={(e) => handleSaveOrPromote(e, true)}
                className="px-5 py-2.5 rounded-xl bg-[#047857] hover:bg-[#065F46] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-2xs transition-colors"
              >
                {busy ? 'Publishing...' : 'Approve & Publish to Live Site →'}
              </button>
            )}
          </div>
        </form>
      )}

      {/* TAB 3: AUTOBLOG & SEO PIPELINE CONTROLS */}
      {activeTab === 'automation' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#E5E3DC] p-6 shadow-2xs flex flex-col justify-between space-y-4">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-[#B45309] border border-amber-200 mb-2">
                Draft-First Research Pipeline
              </span>
              <h2 className="text-lg font-bold text-slate-900 mb-1">
                Generate Research Drafts
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Dispatches <code className="text-xs bg-[#F7F6F2] px-1.5 py-0.5 rounded">autoblog.yml</code>{' '}
                to source verified market stories and save structured MDX drafts into{' '}
                <code className="text-xs bg-[#F7F6F2] px-1.5 py-0.5 rounded">content/drafts/</code>{' '}
                for your editorial review.
              </p>
            </div>

            <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <span>Draft Count:</span>
                <select
                  value={batchCount}
                  onChange={(e) => setBatchCount(e.target.value)}
                  className="rounded-xl border border-[#E5E3DC] bg-[#F7F6F2] px-3 py-2 text-xs font-bold"
                >
                  <option value="1">1 Draft</option>
                  <option value="2">2 Drafts (Recommended)</option>
                  <option value="4">4 Drafts</option>
                </select>
              </label>

              <button
                type="button"
                disabled={busy}
                onClick={() => handleRunAction('trigger-autoblog')}
                className="px-4 py-2 rounded-xl bg-[#047857] hover:bg-[#065F46] disabled:opacity-60 text-white text-xs font-semibold shadow-2xs transition-colors"
              >
                {busy ? 'Dispatching...' : 'Generate Drafts →'}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E3DC] p-6 shadow-2xs flex flex-col justify-between space-y-4">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#047857] border border-emerald-200 mb-2">
                Crawl &amp; Monetization Endpoints
              </span>
              <h2 className="text-lg font-bold text-slate-900 mb-1">
                Warm Sitemaps, RSS &amp; ads.txt
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Re-fetches <code className="text-xs bg-[#F7F6F2] px-1.5 py-0.5 rounded">/sitemap.xml</code>,{' '}
                <code className="text-xs bg-[#F7F6F2] px-1.5 py-0.5 rounded">/news-sitemap.xml</code>,{' '}
                <code className="text-xs bg-[#F7F6F2] px-1.5 py-0.5 rounded">/rss.xml</code>, and{' '}
                <code className="text-xs bg-[#F7F6F2] px-1.5 py-0.5 rounded">/ads.txt</code> to verify
                HTTP 200 status and refresh edge caches.
              </p>
            </div>

            <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs font-semibold text-[#047857]">
                <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:underline">
                  sitemap.xml ↗
                </a>
                <a href="/news-sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:underline">
                  news-sitemap.xml ↗
                </a>
                <a href="/ads.txt" target="_blank" rel="noopener noreferrer" className="hover:underline">
                  ads.txt ↗
                </a>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => handleRunAction('warm-feeds')}
                className="px-4 py-2 rounded-xl bg-[#07221A] hover:bg-emerald-950 disabled:opacity-60 text-white text-xs font-semibold transition-colors"
              >
                Warm Endpoints
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
