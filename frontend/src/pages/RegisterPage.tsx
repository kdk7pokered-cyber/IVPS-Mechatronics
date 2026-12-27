import React, { useState, useEffect } from 'react';
import {
  Cog, Lock, Mail, Phone, ArrowRight, ShieldCheck, KeyRound,
  RefreshCw, CheckCircle2, Eye, EyeOff
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { OAuthButtons } from '../components/auth/OAuthButtons';
import { OtpDigitPad } from '../components/auth/OtpDigitPad';
import { BlueprintBackdrop, EASE_INDUSTRIAL, MagneticButton } from '../components/motion/MotionPrimitives';

interface RegisterPageProps {
  onNavigate: (view: string) => void;
  initialEmail?: string;
}

function getPasswordStrength(pwd: string): { score: number; label: string; color: string } {
  if (!pwd) return { score: 0, label: '', color: 'bg-slate-800' };
  let score = 0;
  if (pwd.length >= 6) score++;
  if (pwd.length >= 10) score++;
  if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Strong', color: 'bg-cyan-400' };
  return { score: 4, label: 'Industrial Grade', color: 'bg-emerald-400' };
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigate, initialEmail = '' }) => {
  const { register, verifyOtp, resendOtp, isLoading } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [company, setCompany] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');
  const [role, setRole] = useState<'buyer' | 'broker'>('buyer');
  const [submitting, setSubmitting] = useState(false);

  const [step, setStep] = useState<'form' | 'verify'>(initialEmail ? 'verify' : 'form');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [devOtp, setDevOtp] = useState<string | undefined>(undefined);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);

  const strength = getPasswordStrength(password);

  useEffect(() => {
    let timer: any;
    if (step === 'verify' && countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      showToast('Passwords do not match. Please re-enter your password.', 'error');
      return;
    }
    if (password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    if (!phone || phone.trim().length < 8) {
      showToast('Please provide a valid mobile number.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({
        name,
        email,
        phone,
        password,
        confirm_password: confirmPassword,
        role,
        company: company.trim() || undefined,
        business_description: businessDescription.trim() || undefined
      });

      if (res.dev_otp) {
        setDevOtp(res.dev_otp);
      }
      setStep('verify');
      setCountdown(60);
    } catch {
      // toast handled in context
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(false);
    if (otp.length !== 6) {
      setOtpError(true);
      showToast('Please enter the complete 6-digit verification code.', 'error');
      return;
    }

    setVerifying(true);
    try {
      await verifyOtp(email, otp);
      onNavigate(role === 'broker' ? 'dashboard' : 'landing');
    } catch {
      setOtpError(true);
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending) return;
    setResending(true);
    try {
      const res = await resendOtp(email);
      if (res.dev_otp) {
        setDevOtp(res.dev_otp);
      }
      setCountdown(60);
    } catch {
      // toast handled in context
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-[86vh] relative flex items-center justify-center px-4 py-12 overflow-hidden">
      <BlueprintBackdrop />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: EASE_INDUSTRIAL }}
        className="max-w-lg w-full titanium-panel p-7 sm:p-8 rounded-3xl relative z-10 overflow-hidden"
      >
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

        <AnimatePresence mode="wait">
          {step === 'form' ? (
            <motion.div
              key="form-step"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              className="space-y-5"
            >
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center mx-auto text-amber-400">
                  <Cog className="w-7 h-7 gear-spin" />
                </div>
                <h2 className="font-display text-2xl font-black text-white">Create Commercial Account</h2>
                <p className="text-xs text-slate-400">
                  Join IVPS Mechatronics — India's B2B Heavy Machinery Exchange
                </p>
              </div>

              {/* Animated Role Selector */}
              <div className="space-y-2">
                <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  Select Your Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      id: 'buyer' as const,
                      title: 'Industrial Buyer',
                      desc: 'Procure machines, unlock broker contacts & send RFQs.',
                      activeRing: 'border-blue-400 bg-blue-500/15'
                    },
                    {
                      id: 'broker' as const,
                      title: 'Certified Broker',
                      desc: 'List machines for sale, receive buyer leads & manage RFQs.',
                      activeRing: 'border-amber-400 bg-amber-500/15'
                    }
                  ].map((r) => {
                    const active = role === r.id;
                    return (
                      <motion.button
                        key={r.id}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setRole(r.id)}
                        className={`relative p-3.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                          active
                            ? r.activeRing
                            : 'bg-slate-950/90 text-slate-400 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="registerRoleHighlight"
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                            className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                          />
                        )}
                        <span className="font-display font-black text-sm text-white">{r.title}</span>
                        <span className="text-[11px] text-slate-400 mt-1 leading-snug">{r.desc}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <OAuthButtons
                role={role}
                onSuccess={(resolvedRole) =>
                  onNavigate((resolvedRole || role) === 'broker' ? 'dashboard' : 'landing')
                }
                showDividers
              />

              <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kulkarni"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Company / Organization {role === 'broker' ? '*' : '(Optional)'}
                  </label>
                  <input
                    type="text"
                    required={role === 'broker'}
                    placeholder={role === 'broker' ? 'e.g. Apex Industrial Machinery Brokerage' : 'e.g. Kulkarni Automotive Pvt Ltd'}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Work Email *
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        placeholder="name@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 pl-9 text-white focus:outline-none"
                      />
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Mobile Number *
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        placeholder="+91 98200 12345"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 pl-9 text-white focus:outline-none font-mono"
                      />
                      <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    </div>
                  </div>
                </div>

                {role === 'broker' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                  >
                    <label className="block font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Machinery Specialization
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Describe your machinery brokerage specialization..."
                      value={businessDescription}
                      onChange={(e) => setBusinessDescription(e.target.value)}
                      className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2 text-white focus:outline-none"
                    />
                  </motion.div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Min 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 pl-9 pr-9 text-white focus:outline-none"
                      />
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-300"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Repeat password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={`w-full bg-slate-950/90 border rounded-xl px-3.5 py-2.5 pl-9 text-white focus:outline-none ${
                          confirmPassword && confirmPassword !== password
                            ? 'border-rose-500'
                            : confirmPassword && confirmPassword === password
                            ? 'border-emerald-500/60'
                            : 'border-slate-800 focus:border-amber-500'
                        }`}
                      />
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    </div>
                  </div>
                </div>

                {/* Live Password Strength Meter */}
                {password && (
                  <div className="space-y-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((lvl) => (
                        <div
                          key={lvl}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            strength.score >= lvl ? strength.color : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>Password Strength: <strong className="text-white">{strength.label}</strong></span>
                      {confirmPassword && (
                        <span className={confirmPassword === password ? 'text-emerald-400' : 'text-rose-400'}>
                          {confirmPassword === password ? '✓ Passwords match' : 'Passwords do not match'}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-slate-950/85 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <span>
                    A 6-digit verification code will be issued to confirm your email identity before activation.
                  </span>
                </div>

                <MagneticButton
                  type="submit"
                  disabled={submitting || isLoading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  <span>{submitting ? 'Generating Verification OTP...' : 'Continue to Email Verification'}</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </form>

              <div className="text-center text-xs text-slate-400 pt-2 border-t border-slate-800/80">
                Already have a verified account?{' '}
                <button
                  onClick={() => onNavigate('login')}
                  className="text-amber-400 font-bold hover:underline"
                >
                  Sign In
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="otp-step"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              className="space-y-6"
            >
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center mx-auto text-amber-400 shadow-lg shadow-amber-500/10">
                  <KeyRound className="w-8 h-8" />
                </div>
                <h2 className="font-display text-2xl font-black text-white">Verify Your Email Address</h2>
                <p className="text-xs text-slate-400">
                  Enter the 6-digit verification code sent to:
                </p>
                <div className="inline-block px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-amber-300 font-mono text-xs font-bold">
                  {email}
                </div>
              </div>

              {devOtp && (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between">
                  <div>
                    <span className="font-mono font-bold uppercase tracking-wider block text-[10px] text-amber-400">
                      Verification Code (Dev / Evaluation)
                    </span>
                    <span className="font-mono text-base font-black tracking-widest text-white">{devOtp}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpError(false);
                      setOtp(devOtp);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition"
                  >
                    Auto-Fill
                  </button>
                </div>
              )}

              <form onSubmit={handleOtpSubmit} className="space-y-6">
                <OtpDigitPad
                  value={otp}
                  onChange={(v) => {
                    setOtpError(false);
                    setOtp(v);
                  }}
                  hasError={otpError}
                />

                <MagneticButton
                  type="submit"
                  disabled={verifying || otp.length !== 6}
                  className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 transition flex items-center justify-center gap-2 disabled:opacity-40"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{verifying ? 'Verifying Code...' : 'Verify & Activate Account'}</span>
                </MagneticButton>
              </form>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="text-slate-400 hover:text-white transition"
                >
                  ← Back to Edit Details
                </button>

                <button
                  type="button"
                  disabled={countdown > 0 || resending}
                  onClick={handleResend}
                  className="text-amber-400 font-bold hover:underline disabled:text-slate-600 disabled:no-underline flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                  <span>
                    {countdown > 0 ? `Resend Code in ${countdown}s` : 'Resend Code Now'}
                  </span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
