'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../lib/auth-context';
import api from '../../../lib/axios';

const PILLARS = [
  { key: 'awareness_score', label: 'Awareness' },
  { key: 'regulation_score', label: 'Regulation' },
  { key: 'interpersonal_score', label: 'Interpersonal Intelligence' },
  { key: 'stress_intelligence_score', label: 'Stress Intelligence' },
  { key: 'expression_score', label: 'Expression' },
];

export default function ResultsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    api
      .get('/assessment/latest-result')
      .then((res) => {
        if (!res.data.eqResult) router.push('/assessment');
        else setResult(res.data.eqResult);
      })
      .catch(() => setError('Could not load your results.'));
  }, [user]);

  if (authLoading || !result) {
    return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading your results…</div>;
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-16">
      <div className="bg-brand-gradient text-white text-center py-12 px-4">
        <p className="text-white/80 mb-1">Your EQ Score</p>
        <p className="text-6xl font-bold">{result.overall_score}</p>
      </div>

      <div className="max-w-3xl mx-auto px-6 -mt-8">
        {error && <p className="mb-4 text-sm text-red-700 bg-red-50 p-3 rounded-lg">{error}</p>}

        <section className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h3 className="font-semibold mb-4">Pillar Breakdown</h3>
          <div className="space-y-3">
            {PILLARS.map((p) => (
              <div key={p.key}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{p.label}</span>
                  <span className="text-gray-500">{result[p.key] ?? '—'}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-amethyst-500 h-2 rounded-full"
                    style={{ width: `${result[p.key] ?? 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <section className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="font-semibold mb-3 text-amethyst-700">Strengths</h3>
            <ul className="text-sm space-y-1 list-disc list-inside text-gray-700">
              {result.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
          <section className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="font-semibold mb-3 text-periwinkle-700">Growth Areas</h3>
            <ul className="text-sm space-y-1 list-disc list-inside text-gray-700">
              {result.weaknesses.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </section>
        </div>

        {result.triggers?.length > 0 && (
          <section className="bg-white rounded-2xl shadow-sm p-6 mb-6">
            <h3 className="font-semibold mb-3">Your Emotional Triggers</h3>
            <div className="flex flex-wrap gap-2">
              {result.triggers.map((t) => (
                <span key={t} className="text-xs bg-periwinkle-50 text-periwinkle-700 px-3 py-1.5 rounded-full">
                  {t}
                </span>
              ))}
            </div>
          </section>
        )}

        <section className="bg-white rounded-2xl shadow-sm p-6 mb-8">
          <h3 className="font-semibold mb-4">Personalized Recommendations</h3>
          <div className="space-y-4">
            {result.recommendations.map((r, i) => (
              <div key={i} className="border-l-2 border-amethyst-500 pl-4">
                <p className="font-medium text-sm">{r.title}</p>
                <p className="text-sm text-gray-500">{r.description}</p>
              </div>
            ))}
          </div>
        </section>

        <Link
          href="/dashboard"
          className="block text-center bg-amethyst-500 hover:bg-amethyst-700 text-white px-6 py-3 rounded-lg font-medium"
        >
          Go to my dashboard
        </Link>
      </div>
    </main>
  );
}
