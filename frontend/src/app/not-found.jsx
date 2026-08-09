export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-6 space-y-6 relative overflow-hidden">
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none"></div>
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 flex items-center justify-center animate-bounce">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /></svg>
      </div>
      <div className="text-center space-y-2 relative z-10 max-w-sm">
        <h1 className="text-4xl font-extrabold tracking-tight">404 — Out of bounds</h1>
        <p className="text-xs text-slate-400 leading-relaxed">The requested cryptographic route does not exist. The vault router has blocked this probe.</p>
      </div>
      <a href="/" className="relative z-10 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors">
        Return to Safety
      </a>
    </div>
  );
}
