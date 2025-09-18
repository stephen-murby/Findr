export default function OfflinePage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-semibold text-slate-100">You&apos;re offline</h1>
      <p className="text-sm text-slate-400">
        Findr works best with an internet connection. You can still browse events that you&apos;ve viewed
        recently, and we&apos;ll resync the latest data once you reconnect.
      </p>
    </div>
  );
}
