import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-brand-gradient flex flex-col items-center justify-center text-white text-center px-6">
      <h1 className="text-4xl font-bold mb-3">Grow Your Emotional Intelligence</h1>
      <p className="text-white/90 max-w-md mb-8">
        Assess your EQ, track your moods, reflect daily, and build lasting emotional habits.
      </p>
      <div className="flex gap-4">
        <Link href="/signup" className="bg-white text-amethyst-700 font-medium px-6 py-3 rounded-lg">
          Get started
        </Link>
        <Link href="/login" className="border border-white/60 px-6 py-3 rounded-lg font-medium">
          Log in
        </Link>
      </div>
    </main>
  );
}
