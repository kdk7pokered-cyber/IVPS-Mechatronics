import React, { useRef } from 'react';
import { motion } from 'framer-motion';

interface OtpDigitPadProps {
  value: string;
  onChange: (otp: string) => void;
  hasError?: boolean;
}

export const OtpDigitPad: React.FC<OtpDigitPadProps> = ({ value, onChange, hasError = false }) => {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const handleDigitChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      const next = digits.map((d, i) => (i === index ? '' : d)).join('');
      onChange(next);
      return;
    }

    if (clean.length > 1) {
      const pasted = clean.slice(0, 6);
      onChange(pasted);
      const focusIdx = Math.min(pasted.length, 5);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const updated = [...digits];
    updated[index] = clean[0];
    onChange(updated.join(''));
    if (index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted) {
      onChange(pasted);
      inputsRef.current[Math.min(pasted.length, 5)]?.focus();
    }
  };

  return (
    <motion.div
      animate={hasError ? { x: [-8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
      className="flex items-center justify-center gap-2 sm:gap-3"
    >
      {digits.map((digit, idx) => (
        <motion.div key={idx} whileFocus={{ scale: 1.04 }} className="relative flex items-center">
          <input
            ref={(el) => {
              inputsRef.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={digit}
            onChange={(e) => handleDigitChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={handlePaste}
            aria-label={`OTP digit ${idx + 1}`}
            className={`w-11 h-14 sm:w-12 sm:h-15 text-center font-mono text-xl sm:text-2xl font-black rounded-2xl border-2 bg-[#F8FAFC] text-[#0F172A] focus:outline-none focus:bg-white transition-all ${
              hasError
                ? 'border-rose-500 shadow-[0_0_0_3px_rgba(220,38,38,0.18)]'
                : digit
                ? 'border-[#1D4ED8] bg-blue-50/40 shadow-[0_0_0_3px_rgba(29,78,216,0.12)]'
                : 'border-slate-300 focus:border-[#1D4ED8] focus:shadow-[0_0_0_3px_rgba(29,78,216,0.18)]'
            }`}
          />
          {idx === 2 && (
            <span className="hidden sm:inline-block mx-1 text-slate-400 font-mono font-bold">-</span>
          )}
        </motion.div>
      ))}
    </motion.div>
  );
};
