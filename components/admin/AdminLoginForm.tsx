'use client';

import { useState } from 'react';

export default function AdminLoginForm() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        setLoading(false);
        return;
      }

      window.location.reload();
    } catch {
      setError('Network error signing in.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 sm:py-20 animate-fade-up">
      <div className="bg-white rounded-3xl border border-[#E5E3DC] p-7 sm:p-9 shadow-sm">
        <div className="w-11 h-11 rounded-2xl bg-[#047857] text-white font-extrabold flex items-center justify-center text-base mb-4 shadow-2xs">
          TI
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 mb-1">
          Trend Intel Admin
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mb-6">
          Sign in to manage MDX briefings, calculators, and daily autoblog pipelines.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-700">Admin Password</span>
            <input
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter ADMIN_PASSWORD"
              className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#047857] focus:outline-none"
            />
          </label>

          {error && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#047857] hover:bg-[#065F46] disabled:opacity-60 text-white text-sm font-semibold shadow-2xs transition-colors"
          >
            {loading ? 'Verifying...' : 'Unlock Editorial Console →'}
          </button>
        </form>
      </div>
    </div>
  );
}
