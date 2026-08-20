'use client';

const STATES = [
  { key: 'idle',     label: '😐 Idle',     color: 'surface' },
  { key: 'thinking', label: '🤔 Think',    color: 'amber'   },
  { key: 'talking',  label: '💬 Talk',     color: 'indigo'  },
  { key: 'smiling',  label: '😊 Smile',    color: 'emerald' },
  { key: 'nodding',  label: '👍 Nod',      color: 'cyan'    },
  { key: 'waving',   label: '👋 Wave',     color: 'purple'  },
];

export default function AvatarControls({ currentState = 'idle', onChangeState }) {
  return (
    <div className="flex flex-wrap gap-1.5 justify-center">
      {STATES.map((s) => (
        <button
          key={s.key}
          onClick={() => onChangeState?.(s.key)}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
            currentState === s.key
              ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-500/40 shadow-sm'
              : 'bg-surface-800/40 text-surface-400 border border-surface-700/40 hover:bg-surface-700/50'
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
