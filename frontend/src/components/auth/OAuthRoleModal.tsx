import React, { useState } from 'react';
import { CheckCircle2, Building, Phone, ArrowRight, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export interface PendingOAuthUser {
  provider: 'google' | 'yahoo';
  provider_user_id: string;
  onboarding_token: string;
  email: string;
  name: string;
  picture?: string;
}

interface OAuthRoleModalProps {
  pendingUser: PendingOAuthUser;
  defaultRole?: 'buyer' | 'broker';
  inline?: boolean;
  onClose?: () => void;
  onSuccess: (role: string) => void;
}

export const OAuthRoleModal: React.FC<OAuthRoleModalProps> = ({
  pendingUser,
  defaultRole = 'buyer',
  inline = false,
  onClose,
  onSuccess
}) => {
  const { completeOAuthRegistration } = useAuth();
  const { showToast } = useToast();

  const [selectedRole, setSelectedRole] = useState<'buyer' | 'broker'>(defaultRole);
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [businessDesc, setBusinessDesc] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingUser.onboarding_token) {
      showToast('OAuth onboarding session expired. Please sign in again.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await completeOAuthRegistration({
        onboarding_token: pendingUser.onboarding_token,
        provider: pendingUser.provider,
        provider_user_id: pendingUser.provider_user_id,
        email: pendingUser.email,
        name: pendingUser.name,
        role: selectedRole,
        phone: phone.trim() || undefined,
        company: company.trim() || undefined,
        business_description: businessDesc.trim() || undefined,
        profile_image: pendingUser.picture || undefined
      });
      onSuccess(res.user?.role || selectedRole);
    } catch (err: any) {
      showToast(err.message || 'Could not complete registration', 'error');
    } finally {
      setLoading(false);
    }
  };

  const cardContent = (
    <div className="max-w-md w-full glass-panel rounded-3xl shadow-2xl overflow-hidden relative text-white mx-auto">
      <div className="flex items-center justify-between p-6 border-b border-slate-800/80 bg-slate-950/60">
        <div className="flex items-center gap-3 min-w-0">
          {pendingUser.picture ? (
            <img
              src={pendingUser.picture}
              alt={pendingUser.name}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover border border-emerald-500/40 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black flex items-center justify-center shrink-0">
              {pendingUser.name.charAt(0)}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold text-white leading-tight truncate">
              {pendingUser.name}
            </h3>
            <p className="text-xs text-slate-400 truncate">Complete {pendingUser.provider === 'google' ? 'Google' : 'Yahoo'} Account Setup</p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={() => !loading && onClose()}
            disabled={loading}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition disabled:opacity-50"
            aria-label="Cancel registration"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>{pendingUser.provider === 'google' ? 'Google Verified Email' : 'Yahoo Verified Email'}</span>
          </div>
          <div className="font-mono text-xs text-white font-bold break-all">{pendingUser.email}</div>
        </div>

        <div className="space-y-2">
          <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
            Select Your Marketplace Role *
          </label>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setSelectedRole('buyer')}
              className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                selectedRole === 'buyer'
                  ? 'bg-blue-500/20 text-blue-300 border-blue-500 ring-1 ring-blue-500/50'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
              }`}
            >
              <span className="font-black text-xs text-white">Industrial Buyer</span>
              <span className="text-[10px] text-slate-400 mt-2">
                Procure machines, unlock contacts & request quotes.
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole('broker')}
              className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                selectedRole === 'broker'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500 ring-1 ring-amber-500/50'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
              }`}
            >
              <span className="font-black text-xs text-white">Certified Broker</span>
              <span className="text-[10px] text-slate-400 mt-2">
                List machines, receive buyer leads & manage RFQs.
              </span>
            </button>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <div>
            <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
              Mobile Number {selectedRole === 'broker' ? '*' : '(Optional)'}
            </label>
            <div className="relative">
              <input
                type="tel"
                required={selectedRole === 'broker'}
                placeholder="+91 98200 12345"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2 pl-9 text-xs text-white focus:outline-none font-mono"
              />
              <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
              Company Name {selectedRole === 'broker' ? '*' : '(Optional)'}
            </label>
            <div className="relative">
              <input
                type="text"
                required={selectedRole === 'broker'}
                placeholder={selectedRole === 'broker' ? 'e.g. Apex Brokerage' : 'e.g. Acme Tools'}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2 pl-9 text-xs text-white focus:outline-none"
              />
              <Building className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            </div>
          </div>

          {selectedRole === 'broker' && (
            <div>
              <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1">
                Machinery Specialization
              </label>
              <textarea
                rows={2}
                placeholder="e.g. CNC VMC Centers, Injection Molding..."
                value={businessDesc}
                onChange={(e) => setBusinessDesc(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-2.5 text-xs text-white focus:outline-none"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <span>{loading ? 'Activating Account...' : 'Complete Registration'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );

  if (inline) {
    return cardContent;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#03050a]/85 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        className="w-full max-w-md"
      >
        {cardContent}
      </motion.div>
    </motion.div>
  );
};
