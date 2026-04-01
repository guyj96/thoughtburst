import EntryForm from '@/components/entry/EntryForm';

export default function EntryPage() {
  return (
    <main className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden bg-gradient-to-br from-slate-50 via-white to-violet-50">
      {/* 배경 블러 블롭 */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-violet-200 opacity-30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-16 w-80 h-80 rounded-full bg-indigo-200 opacity-25 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 left-1/4 w-48 h-48 rounded-full bg-pink-100 opacity-20 blur-2xl" />

      <div className="relative z-10 w-full max-w-lg">
        <EntryForm />
      </div>
    </main>
  );
}
