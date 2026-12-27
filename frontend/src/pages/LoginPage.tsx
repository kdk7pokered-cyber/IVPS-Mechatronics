import React, { useState } from 'react';
import {
  Cog, Lock, Mail, ArrowRight, ShieldCheck, KeyRound, Eye, EyeOff,
  ArrowLeft, Sparkles, CheckCircle2, RefreshCw
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { OAuthButtons } from '../components/auth/OAuthButtons';
import { OtpDigitPad } from '../components/auth/OtpDigitPad';
import { BlueprintBackdrop, EASE_INDUSTRIAL, MagneticButton } from '../components/motion/MotionPrimitives';

interface LoginPageProps {
  onNavigate: (view: string, params?: any) => void;
}

const DEMO_ACCOUNTS = [
  {
    label: 'Certified Broker',
    name: 'Sunil Patil',
    email: 'precision.machinery@dealer.com',
    pass: 'broker123',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30'
  },
  {
    label: 'Heavy Broker',
    name: 'Vikramaditya Rao',
    email: 'apex.brokers@machinery.com',
    pass: 'broker123',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
  },
  {
    label: 'Platform Admin',
    name: 'Rajesh Sharma',
    email: 'admin@ivpsmechatronics.com',
    pass: 'admin123',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30'
  }
];

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login, forgotPassword, resetPassword, isLoading } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [showDemoPicker, setShowDemoPicker] = useState(false);

  // Forgot / Reset Password State
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [devResetOtp, setDevResetOtp] = useState<string | undefined>(undefined);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [otpError, setOtpError] = useState(false);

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

  const handleDemoLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setSubmitting(true);
    try {
      await login(demoEmail, demoPass);
      onNavigate('dashboard');
    } catch {
      // toast handled in context
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setSubmitting(true);
    try {
      const res = await forgotPassword(resetEmail.trim());
      if (res.dev_otp) setDevResetOtp(res.dev_otp);
      setMode('reset');
    } catch {
      // toast handled in context
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(false);
    if (resetOtp.length !== 6) {
      setOtpError(true);
      showToast('Enter the complete 6-digit reset OTP.', 'error');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword({
        email: resetEmail.trim(),
        otp: resetOtp,
        new_password: newPassword,
        confirm_password: confirmNewPassword
      });
      onNavigate('dashboard');
    } catch {
      setOtpError(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[84vh] relative flex items-center justify-center px-4 py-12 overflow-hidden">
      <BlueprintBackdrop />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: EASE_INDUSTRIAL }}
        className="max-w-md w-full titanium-panel p-7 sm:p-8 rounded-3xl relative z-10 overflow-hidden"
      >
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

        <AnimatePresence mode="wait">
          {mode === 'login' && (
            <motion.div
              key="login-mode"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              className="space-y-5"
            >
              {/* Header */}
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center mx-auto text-amber-400 shadow-lg shadow-amber-500/10">
                  <Cog className="w-7 h-7 gear-spin" />
                </div>
                <h2 className="font-display text-2xl font-black text-white">
                  Sign In to IVPS Mechatronics
                </h2>
                <p className="text-xs text-slate-400">
                  Access protected broker contacts, RFQs, and real-time inventory.
                </p>
              </div>

              {/* Unified OAuth (Google & Yahoo) */}
              <OAuthButtons
                onSuccess={() => onNavigate('dashboard')}
                showDividers
              />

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
                    Your account is pending 6-digit OTP activation.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('register', { email: unverifiedEmail })}
                    className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <span>Verify 6-Digit OTP</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}

              {/* Form */}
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
                      className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 pl-9 text-xs text-white focus:outline-none transition"
                    />
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setResetEmail(email);
                        setMode('forgot');
                      }}
                      className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold transition"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 pl-9 pr-10 text-xs text-white focus:outline-none transition"
                    />
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <MagneticButton
                  type="submit"
                  disabled={submitting || isLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span>{submitting ? 'Authenticating...' : 'Sign In to Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </form>

              {/* Interactive Instant Evaluation Access Drawer */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowDemoPicker(!showDemoPicker)}
                  className="w-full py-2 px-3 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/35 text-[11px] font-mono text-slate-400 hover:text-amber-300 flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Instant Role Access (Evaluation)</span>
                  </span>
                  <span>{showDemoPicker ? '▲' : '▼'}</span>
                </button>

                <AnimatePresence>
                  {showDemoPicker && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-1 gap-2 pt-2.5">
                        {DEMO_ACCOUNTS.map((acc) => (
                          <button
                            key={acc.email}
                            type="button"
                            disabled={submitting}
                            onClick={() => handleDemoLogin(acc.email, acc.pass)}
                            className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-amber-500/40 flex items-center justify-between text-left transition group"
                          >
                            <div>
                              <div className="text-xs font-bold text-white group-hover:text-amber-300 transition">
                                {acc.name}
                              </div>
                              <div className="text-[10px] font-mono text-slate-500">{acc.email}</div>
                            </div>
                            <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${acc.badge}`}>
                              {acc.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800/80 text-[11px] text-slate-400 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <span>
                  Protected with encrypted JWT sessions, CSRF-safe OAuth state validation, and masked broker contacts.
                </span>
              </div>

              <div className="text-center text-xs text-slate-400 pt-2 border-t border-slate-800/80">
                New to IVPS Mechatronics?{' '}
                <button
                  onClick={() => onNavigate('register')}
                  className="text-amber-400 font-bold hover:underline"
                >
                  Create Buyer or Broker Account
                </button>
              </div>
            </motion.div>
          )}

          {mode === 'forgot' && (
            <motion.div
              key="forgot-mode"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              className="space-y-5"
            >
              <button
                type="button"
                onClick={() => setMode('login')}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-400 font-semibold transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </button>

              <div className="space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h2 className="font-display text-2xl font-black text-white">Reset Your Password</h2>
                <p className="text-xs text-slate-400">
                  Enter your registered work email to receive a 6-digit password reset OTP.
                </p>
              </div>

              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Registered Email
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      placeholder="name@company.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 pl-9 text-xs text-white focus:outline-none"
                    />
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  </div>
                </div>

                <MagneticButton
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span>{submitting ? 'Sending Reset OTP...' : 'Send 6-Digit Reset Code'}</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </form>
            </motion.div>
          )}

          {mode === 'reset' && (
            <motion.div
              key="reset-mode"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              className="space-y-5"
            >
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-400 font-semibold transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Change Email
              </button>

              <div className="text-center space-y-1.5">
                <h2 className="font-display text-2xl font-black text-white">Enter Reset Code</h2>
                <p className="text-xs text-slate-400">
                  Dispatched to <strong className="text-amber-300 font-mono">{resetEmail}</strong>
                </p>
              </div>

              {devResetOtp && (
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs flex items-center justify-between">
                  <div>
                    <span className="font-mono text-[10px] uppercase text-amber-400 block">
                      Reset OTP (Dev / Eval)
                    </span>
                    <span className="font-mono font-black text-base text-white tracking-widest">
                      {devResetOtp}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setResetOtp(devResetOtp)}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition"
                  >
                    Auto-Fill
                  </button>
                </div>
              )}

              <form onSubmit={handleResetSubmit} className="space-y-4">
                <OtpDigitPad
                  value={resetOtp}
                  onChange={(v) => {
                    setOtpError(false);
                    setResetOtp(v);
                  }}
                  hasError={otpError}
                />

                <div className="grid grid-cols-1 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase mb-1">
                      New Password *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Min 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase mb-1">
                      Confirm New Password *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Repeat new password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <MagneticButton
                  type="submit"
                  disabled={submitting || resetOtp.length !== 6}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{submitting ? 'Updating Password...' : 'Reset Password & Sign In'}</span>
                </MagneticButton>

                <button
                  type="button"
                  onClick={() => forgotPassword(resetEmail).then((r) => r.dev_otp && setDevResetOtp(r.dev_otp))}
                  className="w-full text-center text-[11px] text-amber-400 hover:underline flex items-center justify-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  Resend Reset Code
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
