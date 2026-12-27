import React, { useState } from 'react';
import { Cog, Lock, Mail, ArrowRight, ShieldCheck, KeyRound } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { GoogleSignInButton } from '../components/auth/GoogleSignInButton';
import { BlueprintBackdrop, EASE_INDUSTRIAL } from '../components/motion/MotionPrimitives';

interface LoginPageProps {
  onNavigate: (view: string, params?: any) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setUnverifiedEmail(null);
    try {
      await login(email, password);
      onNavigate('dashboard');
    } catch (err: any) {
      if (err.message && err.message.toLowerCase().includes('not verified')) {
        setUnverifiedEmail(email);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] relative flex items-center justify-center px-4 py-12 overflow-hidden">
      <BlueprintBackdrop />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: EASE_INDUSTRIAL }}
        className="max-w-md w-full space-y-6 glass-panel p-8 rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] relative z-10"
      >
        {/* Header Branding */}
        <div className="text-center space-y-2.5">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center mx-auto text-amber-400 shadow-lg shadow-amber-500/10">
            <Cog className="w-7 h-7 gear-spin" />
          </div>
          <h2 className="font-display text-2xl font-black text-white">
            Sign In to IVPS Mechatronics
          </h2>
          <p className="text-xs text-slate-400">
            Access protected broker contacts, machinery RFQs, and real-time inventory.
          </p>
        </div>

        {/* Google Sign-In */}
        <div className="space-y-3">
          <GoogleSignInButton
            onSuccess={() => onNavigate('dashboard')}
            buttonText="Continue with Google"
          />
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
              or sign in with password
            </span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>
        </div>

        {/* Unverified Account Alert */}
        {unverifiedEmail && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
              <KeyRound className="w-4 h-4" />
              <span>Email Verification Required</span>
            </div>
            <p className="text-xs text-slate-300">
              Your account is registered but pending 6-digit OTP verification.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('register', { email: unverifiedEmail })}
              className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <span>Enter 6-Digit OTP Code</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Work Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 pl-9 text-xs text-white focus:outline-none transition"
              />
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 pl-9 text-xs text-white focus:outline-none transition"
              />
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={submitting || isLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{submitting ? 'Authenticating...' : 'Sign In to Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </form>

        <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <span>
            Industrial accounts are protected with encrypted JWT sessions and tokenized broker contact authorization.
          </span>
        </div>

        <div className="text-center text-xs text-slate-400 pt-2 border-t border-slate-800/80">
          Don't have a verified account?{' '}
          <button
            onClick={() => onNavigate('register')}
            className="text-amber-400 font-bold hover:underline"
          >
            Register as Buyer or Broker
          </button>
        </div>
      </motion.div>
    </div>
  );
};
