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
import { EASE_INDUSTRIAL, MagneticButton } from '../components/motion/MotionPrimitives';

interface RegisterPageProps {
  onNavigate: (view: string) => void;
  initialEmail?: string;
}

function getPasswordStrength(pwd: string): { score: number; label: string; color: string } {
  if (!pwd) return { score: 0, label: '', color: 'bg-slate-200' };
  let score = 0;
  if (pwd.length >= 6) score++;
  if (pwd.length >= 10) score++;
  if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Strong', color: 'bg-sky-500' };
  return { score: 4, label: 'Industrial Grade', color: 'bg-emerald-600' };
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
    <div className="min-h-[86vh] relative flex items-center justify-center px-4 py-12 bg-[#F3F6FA] blueprint-grid-light">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="max-w-lg w-full surface-card p-7 sm:p-8 rounded-3xl relative z-10 overflow-hidden"
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0B1528] via-[#1D4ED8] to-[#0EA5E9]" />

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
                <div className="w-14 h-14 rounded-2xl bg-[#0B1528] border border-[#1E3356] flex items-center justify-center mx-auto text-sky-400 shadow-md">
                  <Cog className="w-7 h-7 gear-spin" />
                </div>
                <h2 className="font-display text-2xl font-black text-[#0F172A]">Create Commercial Account</h2>
                <p className="text-xs text-slate-600">
                  Join IVPS Mechatronics — India's B2B Heavy Machinery Exchange
                </p>
              </div>

              {/* Role Selector */}
              <div className="space-y-2">
                <label className="block text-[11px] font-mono font-bold text-slate-600 uppercase tracking-wider">
                  Select Your Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      id: 'buyer' as const,
                      title: 'Industrial Buyer',
                      desc: 'Procure machines, unlock broker contacts & send RFQs.',
                      activeRing: 'border-[#1D4ED8] bg-blue-50 ring-1 ring-blue-500/20'
                    },
                    {
                      id: 'broker' as const,
                      title: 'Certified Broker',
                      desc: 'List machines for sale, receive buyer leads & manage RFQs.',
                      activeRing: 'border-[#0284C7] bg-sky-50 ring-1 ring-sky-500/20'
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
                            : 'bg-[#F8FAFC] text-slate-600 border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="registerRoleHighlight"
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                            className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-emerald-600"
                          />
                        )}
                        <span className="font-display font-black text-sm text-[#0F172A]">{r.title}</span>
                        <span className="text-[11px] text-slate-600 mt-1 leading-snug">{r.desc}</span>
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
                  <label className="block font-mono font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kulkarni"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full input-field rounded-xl px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label className="block font-mono font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Company / Organization {role === 'broker' ? '*' : '(Optional)'}
                  </label>
                  <input
                    type="text"
                    required={role === 'broker'}
                    placeholder={role === 'broker' ? 'e.g. Apex Industrial Machinery Brokerage' : 'e.g. Kulkarni Automotive Pvt Ltd'}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full input-field rounded-xl px-3.5 py-2.5"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Work Email *
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        placeholder="name@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full input-field rounded-xl px-3.5 py-2.5 pl-9"
                      />
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Mobile Number *
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        placeholder="+91 98200 12345"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full input-field rounded-xl px-3.5 py-2.5 pl-9 font-mono"
                      />
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>
                </div>

                {role === 'broker' && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                    <label className="block font-mono font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Machinery Specialization
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Describe your machinery brokerage specialization..."
                      value={businessDescription}
                      onChange={(e) => setBusinessDescription(e.target.value)}
                      className="w-full input-field rounded-xl px-3.5 py-2"
                    />
                  </motion.div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Min 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full input-field rounded-xl px-3.5 py-2.5 pl-9 pr-9"
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Repeat password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={`w-full rounded-xl px-3.5 py-2.5 pl-9 border bg-[#F8FAFC] text-[#0F172A] focus:outline-none focus:bg-white ${
                          confirmPassword && confirmPassword !== password
                            ? 'border-rose-500'
                            : confirmPassword && confirmPassword === password
                            ? 'border-emerald-500'
                            : 'border-[#D5DEE9] focus:border-[#1D4ED8]'
                        }`}
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    </div>
                  </div>
                </div>

                {password && (
                  <div className="space-y-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((lvl) => (
                        <div
                          key={lvl}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            strength.score >= lvl ? strength.color : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-600">
                      <span>
                        Password Strength: <strong className="text-[#0F172A]">{strength.label}</strong>
                      </span>
                      {confirmPassword && (
                        <span className={confirmPassword === password ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                          {confirmPassword === password ? '✓ Passwords match' : 'Passwords do not match'}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1D4ED8] flex-shrink-0 mt-0.5" />
                  <span>
                    A 6-digit verification code will be issued to confirm your email identity before activation.
                  </span>
                </div>

                <MagneticButton
                  type="submit"
                  disabled={submitting || isLoading}
                  className="w-full py-3 rounded-xl btn-primary font-bold text-xs shadow-md transition flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  <span>{submitting ? 'Generating Verification OTP...' : 'Continue to Email Verification'}</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </form>

              <div className="text-center text-xs text-slate-600 pt-2 border-t border-slate-200">
                Already have a verified account?{' '}
                <button
                  onClick={() => onNavigate('login')}
                  className="text-[#1D4ED8] font-bold hover:underline"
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
                <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto text-[#1D4ED8]">
                  <KeyRound className="w-8 h-8" />
                </div>
                <h2 className="font-display text-2xl font-black text-[#0F172A]">Verify Your Email Address</h2>
                <p className="text-xs text-slate-600">Enter the 6-digit verification code sent to:</p>
                <div className="inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1D4ED8] font-mono text-xs font-bold">
                  {email}
                </div>
              </div>

              {devOtp && (
                <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-xs flex items-center justify-between">
                  <div>
                    <span className="font-mono font-bold uppercase tracking-wider block text-[10px] text-[#1D4ED8]">
                      Verification Code (Dev / Evaluation)
                    </span>
                    <span className="font-mono text-base font-black tracking-widest text-[#0F172A]">{devOtp}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpError(false);
                      setOtp(devOtp);
                    }}
                    className="px-3 py-1.5 rounded-lg btn-primary text-xs font-bold transition"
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
                  className="w-full py-3.5 rounded-xl btn-primary font-bold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-40"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{verifying ? 'Verifying Code...' : 'Verify & Activate Account'}</span>
                </MagneticButton>
              </form>

              <div className="flex items-center justify-between text-xs text-slate-600 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="text-slate-600 hover:text-[#0F172A] transition"
                >
                  ← Back to Edit Details
                </button>

                <button
                  type="button"
                  disabled={countdown > 0 || resending}
                  onClick={handleResend}
                  className="text-[#1D4ED8] font-bold hover:underline disabled:text-slate-400 disabled:no-underline flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                  <span>{countdown > 0 ? `Resend Code in ${countdown}s` : 'Resend Code Now'}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
