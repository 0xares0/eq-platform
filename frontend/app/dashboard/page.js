'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../lib/auth-context';
import api from '../../lib/axios';

export default function DashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    api
      .get('/dashboard')
      .then((res) => setData(res.data))
      .catch(() => setError('Could not load your dashboard. Please refresh.'));
  }, [user]);

  if (authLoading || !user) {
    return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading…</div>;
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-brand-gradient px-6 py-5 flex items-center justify-between text-white">
        <div>
          <p className="text-sm opacity-80">Welcome back</p>
          <h1 className="text-xl font-semibold">{data?.profile?.full_name || user.email}</h1>
        </div>
        <button onClick={logout} className="text-sm bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg">
          Log out
        </button>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {error && <p className="mb-6 text-sm text-red-700 bg-red-50 p-3 rounded-lg">{error}</p>}

        {data?.needsAssessment && (
          <div className="mb-6 bg-amethyst-50 border border-amethyst-100 rounded-2xl p-6 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-amethyst-700">Take your EQ assessment</h2>
              <p className="text-sm text-gray-600">Get your baseline score, strengths, and a personalized plan.</p>
            </div>
            <Link
              href="/assessment"
              className="bg-amethyst-500 hover:bg-amethyst-700 text-white px-5 py-2.5 rounded-lg font-medium"
            >
              Start assessment
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card label="Current EQ Score" value={data?.latestEqResult?.overall_score ?? '—'} accent />
          <Card
            label="Today's Mood"
            value={data?.todayMood ? data.todayMood.emotion_label : 'Not logged yet'}
          />
          <Card
            label="Reflection Streak"
            value={`${data?.habits?.find((h) => h.name === 'Daily Reflection')?.current_streak ?? 0} days`}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="font-semibold mb-3">Growth Tasks</h3>
            {data?.upcomingTasks?.length ? (
              <ul className="space-y-2">
                {data.upcomingTasks.map((t) => (
                  <li key={t.id} className="flex items-center justify-between text-sm border-b pb-2">
                    <span>{t.title}</span>
                    <span className="text-xs text-periwinkle-700 bg-periwinkle-50 px-2 py-1 rounded-full">
                      {t.category}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-400">No tasks yet — complete your assessment to get a plan.</p>
            )}
          </section>

          <section className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="font-semibold mb-3">Daily Reflection</h3>
            <p className="text-sm text-gray-500 mb-4">Take a moment to name what you felt today.</p>
            <button className="bg-periwinkle-500 hover:bg-periwinkle-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
              Write today's entry
            </button>
          </section>
        </div>
      </div>
    </main>
  );
}

function Card({ label, value, accent }) {
  return (
    <div className={`rounded-2xl shadow-sm p-6 ${accent ? 'bg-amethyst-500 text-white' : 'bg-white'}`}>
      <p className={`text-sm ${accent ? 'text-white/80' : 'text-gray-500'}`}>{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}
