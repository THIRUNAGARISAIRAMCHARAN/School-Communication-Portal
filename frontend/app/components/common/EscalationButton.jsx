'use client';
import { useState } from 'react';

export default function EscalationButton({ onEscalate, disabled = false }) {
  const [showModal, setShowModal] = useState(false);
  const [reason, setReason] = useState('');
  const [priority, setPriority] = useState('normal');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!reason.trim()) return;
    onEscalate?.({ reason: reason.trim(), priority });
    setSubmitted(true);
    setTimeout(() => {
      setShowModal(false);
      setSubmitted(false);
      setReason('');
      setPriority('normal');
    }, 2500);
  };

  return (
    <>
      <button
        id="escalation-btn"
        onClick={() => setShowModal(true)}
        disabled={disabled}
        className="btn-ghost text-xs flex items-center gap-1.5 disabled:opacity-40"
        title="Escalate to a human"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
        Escalate
      </button>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-md p-6 animate-slide-up">
            {!submitted ? (
              <>
                <h3 className="text-lg font-semibold text-surface-100 mb-1">
                  🔔 Escalate to Human
                </h3>
                <p className="text-sm text-surface-400 mb-5">
                  Connect with a teacher or administrator for personalized help.
                </p>

                <label className="block text-sm font-medium text-surface-300 mb-1.5">Reason</label>
                <textarea
                  id="escalation-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe your concern..."
                  rows={3}
                  className="input-glass resize-none mb-4"
                />

                <label className="block text-sm font-medium text-surface-300 mb-1.5">Priority</label>
                <div className="flex gap-2 mb-6">
                  {['low', 'normal', 'high', 'urgent'].map((p) => (
                    <button
                      key={p}
                      onClick={() => setPriority(p)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        priority === p
                          ? 'bg-indigo-500/30 text-indigo-200 border border-indigo-500/50'
                          : 'bg-surface-800/50 text-surface-400 border border-surface-700/50 hover:bg-surface-700/50'
                      }`}
                    >
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </button>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowModal(false)}
                    className="btn-ghost flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!reason.trim()}
                    className="btn-primary flex-1 disabled:opacity-40"
                  >
                    Submit Escalation
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-6">
                <div className="text-4xl mb-3">✅</div>
                <h3 className="text-lg font-semibold text-surface-100 mb-1">Escalation Submitted</h3>
                <p className="text-sm text-surface-400">
                  A representative will follow up shortly.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
