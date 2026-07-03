'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import api from '../../lib/axios';

const LIKERT_LABELS = ['Rarely', 'Sometimes', 'Often', 'Usually', 'Almost always'];

export default function AssessmentPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [assessmentId, setAssessmentId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({}); // questionId -> value (number) or array (multi_select)
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const [{ data: startData }, { data: qData }] = await Promise.all([
          api.post('/assessment/start'),
          api.get('/assessment/questions'),
        ]);
        setAssessmentId(startData.assessmentId);
        setQuestions(qData.questions);
        setReady(true);
      } catch {
        setError('Could not load the assessment. Please refresh.');
      }
    })();
  }, [user]);

  if (authLoading || !ready) {
    return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading assessment…</div>;
  }

  const question = questions[step];
  const isLast = step === questions.length - 1;
  const progressPct = Math.round(((step + 1) / questions.length) * 100);

  function setLikertAnswer(value) {
    setAnswers((prev) => ({ ...prev, [question.id]: value }));
  }

  function toggleMultiOption(option) {
    setAnswers((prev) => {
      const current = Array.isArray(prev[question.id]) ? prev[question.id] : [];
      const next = current.includes(option) ? current.filter((o) => o !== option) : [...current, option];
      return { ...prev, [question.id]: next };
    });
  }

  const currentAnswer = answers[question.id];
  const canAdvance =
    question.response_type === 'multi_select' ? true : currentAnswer !== undefined; // triggers question is optional

  async function handleNext() {
    if (!isLast) {
      setStep((s) => s + 1);
      return;
    }
    await submitAll();
  }

  async function submitAll() {
    setSubmitting(true);
    setError('');
    try {
      const responses = questions.map((q) => {
        const a = answers[q.id];
        if (q.response_type === 'multi_select') {
          return { questionId: q.id, selectedOptions: Array.isArray(a) ? a : [] };
        }
        return { questionId: q.id, value: a };
      });

      // Only send answered likert questions (multi-select always sent, even empty)
      const validResponses = responses.filter(
        (r) => r.selectedOptions !== undefined || r.value !== undefined
      );

      await api.put(`/assessment/${assessmentId}/responses`, { responses: validResponses });
      await api.post(`/assessment/${assessmentId}/submit`);
      router.push('/assessment/results');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not submit your assessment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
          <div
            className="bg-amethyst-500 h-2 rounded-full transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {error && <p className="mb-4 text-sm text-red-700 bg-red-50 p-3 rounded-lg">{error}</p>}

        <p className="text-xs uppercase tracking-wide text-periwinkle-700 font-semibold mb-2">
          {question.category.replace('_', ' ')}
        </p>
        <h2 className="text-xl font-semibold mb-6">{question.question_text}</h2>

        {question.response_type === 'likert' ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((val) => (
              <button
                key={val}
                onClick={() => setLikertAnswer(val)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition ${
                  currentAnswer === val
                    ? 'border-amethyst-500 bg-amethyst-50 text-amethyst-700 font-medium'
                    : 'border-gray-200 hover:border-amethyst-300'
                }`}
              >
                {LIKERT_LABELS[val - 1]}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {(question.options || []).map((opt) => {
              const selected = Array.isArray(currentAnswer) && currentAnswer.includes(opt);
              return (
                <button
                  key={opt}
                  onClick={() => toggleMultiOption(opt)}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition ${
                    selected
                      ? 'border-periwinkle-700 bg-periwinkle-50 font-medium'
                      : 'border-gray-200 hover:border-periwinkle-300'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between mt-8">
          <button
            disabled={step === 0}
            onClick={() => setStep((s) => s - 1)}
            className="text-sm text-gray-500 disabled:opacity-0"
          >
            Back
          </button>
          <button
            disabled={!canAdvance || submitting}
            onClick={handleNext}
            className="bg-amethyst-500 hover:bg-amethyst-700 text-white px-6 py-2.5 rounded-lg font-medium disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : isLast ? 'See my results' : 'Next'}
          </button>
        </div>
      </div>
    </main>
  );
}
