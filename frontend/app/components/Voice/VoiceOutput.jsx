'use client';

export default function VoiceOutput({ isSpeaking, onStop }) {
  if (!isSpeaking) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 animate-fade-in">
      {/* Sound wave animation */}
      <div className="flex items-center gap-0.5 h-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="w-0.5 bg-indigo-400 rounded-full"
            style={{
              height: '100%',
              animation: `soundwave 0.6s ease-in-out ${i * 0.1}s infinite alternate`,
            }}
          />
        ))}
      </div>

      <span className="text-xs text-indigo-300">Speaking...</span>

      <button
        onClick={onStop}
        className="ml-1 text-surface-400 hover:text-surface-200 transition-colors"
        title="Stop speaking"
      >
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M6 6h12v12H6z" />
        </svg>
      </button>

      <style jsx>{`
        @keyframes soundwave {
          0%   { transform: scaleY(0.3); }
          100% { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}
