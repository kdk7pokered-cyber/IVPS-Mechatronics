import React, { useState } from 'react';
import {
  X, ShieldCheck, Lock, Unlock, CreditCard, CheckCircle2,
  AlertCircle, MessageCircle, Phone, ArrowRight
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../../services/api';
import { UnlockedBrokerContact } from '../../types';
import { useToast } from '../../context/ToastContext';

interface UnlockPaymentModalProps {
  machineId: number;
  machineTitle: string;
  brokerName: string;
  brokerCompany?: string;
  unlockFee: number;
  isOpen: boolean;
  onClose: () => void;
  onUnlocked: (contact: UnlockedBrokerContact) => void;
}

export const UnlockPaymentModal: React.FC<UnlockPaymentModalProps> = ({
  machineId,
  machineTitle,
  brokerName,
  brokerCompany = 'Certified Machinery Brokerage',
  unlockFee = 99.0,
  isOpen,
  onClose,
  onUnlocked
}) => {
  const [step, setStep] = useState<'checkout' | 'processing' | 'success' | 'failed' | 'cancelled'>('checkout');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'credit_card' | 'netbanking'>('upi');
  const [simulationChoice, setSimulationChoice] = useState<'success' | 'failed' | 'cancelled'>('success');
  const [transactionId, setTransactionId] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [unlockedContact, setUnlockedContact] = useState<UnlockedBrokerContact | null>(null);
  const { showToast } = useToast();

  const handleInitiateAndPay = async () => {
    setStep('processing');
    try {
      const initRes = await api.initiateUnlock(machineId, paymentMethod);
      setTransactionId(initRes.transaction_id);

      await new Promise((resolve) => setTimeout(resolve, 1100));

      const verifyRes = await api.verifyUnlock(initRes.payment_id, simulationChoice);

      if (verifyRes.success && verifyRes.contact) {
        setStep('success');
        setUnlockedContact(verifyRes.contact);
        onUnlocked(verifyRes.contact);
        showToast('✓ Broker contact unlocked successfully!', 'success');
      } else if (verifyRes.status === 'cancelled') {
        setStep('cancelled');
        setErrorMessage(verifyRes.message || 'Transaction was cancelled.');
        showToast('Payment cancelled', 'info');
      } else {
        setStep('failed');
        setErrorMessage(verifyRes.message || 'Payment declined by bank authority.');
        showToast('Payment failed: ' + (verifyRes.message || 'Declined'), 'error');
      }
    } catch (err: any) {
      setStep('failed');
      setErrorMessage(err.message || 'Could not complete contact unlock transaction.');
      showToast(err.message || 'Transaction error', 'error');
    }
  };

  const handleReset = () => {
    setStep('checkout');
    setErrorMessage('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#03050a]/85 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="glass-panel rounded-3xl max-w-lg w-full overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.85)] relative"
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80 bg-slate-950/60">
              <div className="flex items-center gap-2 text-amber-400 font-display font-bold text-sm">
                <ShieldCheck className="w-5 h-5" />
                <span>IVPS Contact Escrow</span>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <AnimatePresence mode="wait">
              {step === 'checkout' && (
                <motion.div
                  key="checkout"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  className="p-6 space-y-5"
                >
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-bold mb-2">
                      <Lock className="w-3 h-3" />
                      Verified Broker Contact Protection
                    </div>
                    <h2 className="font-display text-xl font-black text-white">
                      Unlock Broker Contact Details
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Pay the contact access fee to reveal direct mobile, WhatsApp, email, and plant inspection address.
                    </p>
                  </div>

                  {/* Target Machine & Broker Summary */}
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs space-y-2">
                    <div>
                      <span className="text-slate-500 text-[10px] font-mono uppercase block">
                        Machine Listing
                      </span>
                      <div className="text-sm font-bold text-white line-clamp-1 mt-0.5">{machineTitle}</div>
                    </div>
                    <div className="flex items-center justify-between text-slate-300 pt-2 border-t border-slate-800/80">
                      <span>
                        Broker: <strong className="text-amber-400">{brokerName}</strong>
                      </span>
                      <span className="text-slate-400 truncate max-w-[180px]">{brokerCompany}</span>
                    </div>
                  </div>

                  {/* Pricing Summary */}
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent border border-amber-500/30">
                    <div>
                      <div className="text-[11px] font-mono uppercase text-slate-400">Contact Access Fee</div>
                      <div className="font-mono text-2xl font-black text-amber-400">
                        ₹{unlockFee.toFixed(0)}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        One-time payment • INR (₹)
                      </div>
                    </div>
                    <div className="text-right text-[11px] text-slate-400">
                      <div className="text-emerald-400 font-bold flex items-center justify-end gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Instant Unlock
                      </div>
                      <div className="text-slate-400 mt-0.5">Permanent listing access</div>
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Select Payment Method
                    </label>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {[
                        { id: 'upi' as const, label: 'UPI / QR', icon: <MessageCircle className="w-5 h-5" /> },
                        { id: 'credit_card' as const, label: 'Card', icon: <CreditCard className="w-5 h-5" /> },
                        { id: 'netbanking' as const, label: 'NetBanking', icon: <ShieldCheck className="w-5 h-5" /> }
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition ${
                            paymentMethod === m.id
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold ring-1 ring-amber-500/40'
                              : 'bg-slate-950/90 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {m.icon}
                          <span>{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Gateway Simulation Controls */}
                  <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/80 text-xs">
                    <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Gateway Simulation Outcome
                    </div>
                    <div className="flex gap-2">
                      {[
                        { id: 'success' as const, label: 'Test Success', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500' },
                        { id: 'failed' as const, label: 'Test Decline', cls: 'bg-rose-500/20 text-rose-300 border-rose-500' },
                        { id: 'cancelled' as const, label: 'Test Cancel', cls: 'bg-amber-500/20 text-amber-300 border-amber-500' }
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSimulationChoice(opt.id)}
                          className={`flex-1 py-1.5 rounded-lg border text-xs font-bold transition ${
                            simulationChoice === opt.id
                              ? opt.cls
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleInitiateAndPay}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 transition flex items-center justify-center gap-2 group"
                  >
                    <span>Pay ₹{unlockFee.toFixed(0)} & Get Broker Contact</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </motion.button>
                </motion.div>
              )}

              {step === 'processing' && (
                <motion.div
                  key="processing"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-10 text-center space-y-5"
                >
                  <div className="relative w-24 h-24 mx-auto">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-0 rounded-full border-4 border-slate-800 border-t-amber-400"
                    />
                    <motion.div
                      animate={{ rotate: -360 }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-2 rounded-full border-2 border-slate-800 border-b-cyan-400"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Lock className="w-6 h-6 text-amber-400" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Authorizing Contact Access...
                  </h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    Verifying ₹{unlockFee.toFixed(0)} settlement and decrypting broker contact credentials.
                  </p>
                  <div className="text-[11px] text-amber-400 font-mono">
                    STATUS: GATEWAY_HANDSHAKE_PENDING
                  </div>
                </motion.div>
              )}

              {step === 'success' && unlockedContact && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-6 space-y-5"
                >
                  <div className="text-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                      className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center mb-3 shadow-lg shadow-emerald-500/20"
                    >
                      <Unlock className="w-8 h-8" />
                    </motion.div>
                    <h3 className="font-display text-xl font-black text-white">
                      ✓ Broker Contact Unlocked
                    </h3>
                    <p className="text-xs text-emerald-400 font-mono mt-1">
                      TXN: {transactionId || 'IVPS-TX-VERIFIED'}
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-950/90 border border-emerald-500/30 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <div>
                        <div className="font-display text-base font-black text-white">
                          {unlockedContact.broker_name}
                        </div>
                        <div className="text-xs text-slate-400">
                          {unlockedContact.company || 'Certified Industrial Broker'}
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                        Verified Broker
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {unlockedContact.phone && (
                        <a
                          href={`tel:${unlockedContact.phone}`}
                          className="py-3 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black transition flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20"
                        >
                          <Phone className="w-4 h-4" />
                          <span>Call Broker</span>
                        </a>
                      )}

                      {(unlockedContact.whatsapp || unlockedContact.phone) && (
                        <a
                          href={`https://wa.me/${(unlockedContact.whatsapp || unlockedContact.phone || '').replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black transition flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>WhatsApp Broker</span>
                        </a>
                      )}
                    </div>

                    <div className="space-y-2 text-xs pt-1">
                      {unlockedContact.phone && (
                        <div className="flex items-center justify-between py-1.5 border-b border-slate-900">
                          <span className="text-slate-400">Mobile:</span>
                          <span className="text-white font-mono font-bold">{unlockedContact.phone}</span>
                        </div>
                      )}

                      {unlockedContact.email && (
                        <div className="flex items-center justify-between py-1.5 border-b border-slate-900">
                          <span className="text-slate-400">Email:</span>
                          <a href={`mailto:${unlockedContact.email}`} className="text-white hover:text-amber-400 font-mono">
                            {unlockedContact.email}
                          </a>
                        </div>
                      )}

                      <div className="flex items-start justify-between py-1.5 gap-3">
                        <span className="text-slate-400 shrink-0">Plant Address:</span>
                        <span className="text-slate-200 text-right">
                          {unlockedContact.address ? `${unlockedContact.address}, ` : ''}
                          {unlockedContact.city}, {unlockedContact.state}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={onClose}
                    className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition"
                  >
                    Done & Return to Listing
                  </button>
                </motion.div>
              )}

              {(step === 'failed' || step === 'cancelled') && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-8 text-center space-y-4"
                >
                  <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 mx-auto flex items-center justify-center">
                    <AlertCircle className="w-7 h-7" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {step === 'failed' ? 'Payment Authorization Failed' : 'Transaction Cancelled'}
                  </h3>
                  <p className="text-xs text-rose-300 max-w-xs mx-auto">
                    {errorMessage || 'The transaction was declined or cancelled.'}
                  </p>
                  <div className="pt-2 flex gap-3">
                    <button
                      onClick={onClose}
                      className="flex-1 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white text-xs font-semibold"
                    >
                      Close
                    </button>
                    <button
                      onClick={handleReset}
                      className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition"
                    >
                      Try Again
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
