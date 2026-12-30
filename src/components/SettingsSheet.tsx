import React, { useState } from 'react';
import { HardDrive, RotateCcw, Shield, Smartphone, X } from 'lucide-react';
import { useOdyssey } from '../context/OdysseyContext';

interface SettingsSheetProps {
  open: boolean;
  onClose: () => void;
}

export const SettingsSheet: React.FC<SettingsSheetProps> = ({ open, onClose }) => {
  const { progress, toggleSpoilerShield, resetProgress } = useOdyssey();
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const handleConfirmReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetProgress();
    setConfirmReset(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/72 backdrop-blur-sm"
      onClick={() => {
        setConfirmReset(false);
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
    >
      <div
        className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#111922] border-t sm:border border-[#D4AF6A]/22 p-6 pb-safe shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-[#F0E8D8]/15 mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-xl font-semibold text-[#F0E8D8]">Companion Settings</h2>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onClose();
            }}
            aria-label="Close settings"
            className="w-8 h-8 rounded-full bg-[#1C2733] text-[#9FB0BF] hover:text-[#F0E8D8] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Storage note */}
          <div className="rounded-2xl bg-[#16202B] border border-white/8 p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#2B6282]/30 border border-[#5AA3C9]/25 flex items-center justify-center shrink-0 mt-0.5">
              <HardDrive className="w-4 h-4 text-[#7EC1E3]" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#F0E8D8]">Stored Locally on This Device</p>
              <p className="text-xs text-[#9FB0BF] mt-0.5 leading-relaxed">
                Progress is saved privately in your browser with no account required and zero
                shared data with any other app.
              </p>
            </div>
          </div>

          {/* Spoiler Shield Toggle */}
          <div className="rounded-2xl bg-[#16202B] border border-white/8 p-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#2B6282]/30 border border-[#D4AF6A]/25 flex items-center justify-center shrink-0 mt-0.5">
                <Shield className="w-4 h-4 text-[#D4AF6A]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#F0E8D8]">Spoiler Shield</p>
                <p className="text-xs text-[#9FB0BF] mt-0.5 leading-relaxed">
                  Locks future Books and hides post-read recaps until you finish each Book.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={progress.spoilerShieldEnabled}
              onClick={() => toggleSpoilerShield(!progress.spoilerShieldEnabled)}
              className={`w-12 h-7 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                progress.spoilerShieldEnabled ? 'bg-[#2B6282]' : 'bg-[#2A3745]'
              }`}
            >
              <span
                className={`block w-6 h-6 rounded-full bg-[#F0E8D8] shadow transition-transform ${
                  progress.spoilerShieldEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Install tip */}
          <div className="rounded-2xl bg-[#16202B] border border-white/8 p-4 flex items-start gap-3">
            <Smartphone className="w-4 h-4 text-[#D4AF6A] shrink-0 mt-0.5" />
            <p className="text-xs text-[#9FB0BF] leading-relaxed">
              On iPhone, open in <strong className="text-[#F0E8D8]">Safari</strong> and tap{' '}
              <strong className="text-[#F0E8D8]">Share → Add to Home Screen</strong> for a
              full-screen offline reading companion.
            </p>
          </div>

          {/* Reset progress */}
          <button
            type="button"
            onClick={handleConfirmReset}
            className={`w-full rounded-2xl border px-4 py-3 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              confirmReset
                ? 'bg-rose-600/25 border-rose-400/50 text-rose-200'
                : 'bg-[#16202B] border-white/10 text-[#9FB0BF] hover:text-[#F0E8D8] hover:border-white/20'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {confirmReset
                ? 'Tap again to clear all Odyssey progress'
                : 'Reset Odyssey Reading Progress'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
