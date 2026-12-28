import React, { useState, useEffect } from 'react';
import {
  X, ShieldCheck, Lock, Unlock, CreditCard, CheckCircle2,
  AlertCircle, MessageCircle, Phone, ArrowRight, Landmark, Smartphone
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../../services/api';
import { PaymentConfigResponse, UnlockedBrokerContact } from '../../types';
import { useAuth } from '../../context/AuthContext';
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

type CheckoutMethod = 'google_pay' | 'upi' | 'card' | 'netbanking';

const GPayIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.26 21.36 7.33 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.16 0 9.97 0 12s.46 3.84 1.26 5.42l4.02-3.15z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
    />
  </svg>
);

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
  const { user } = useAuth();
  const { showToast } = useToast();

  const [step, setStep] = useState<'checkout' | 'processing' | 'success' | 'failed' | 'cancelled'>('checkout');
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfigResponse | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(false);

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [selectedMethod, setSelectedMethod] = useState<CheckoutMethod>('google_pay');

  const [transactionId, setTransactionId] = useState<string>('');
  const [settlementStatus, setSettlementStatus] = useState<string>('captured');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [unlockedContact, setUnlockedContact] = useState<UnlockedBrokerContact | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStep('checkout');
    setErrorMessage('');
    if (user) {
      setCustomerName(user.name || '');
      setCustomerEmail(user.email || '');
      setCustomerPhone(user.phone || '');
    }

    setLoadingConfig(true);
    api
      .getPaymentConfig()
      .then((cfg) => setPaymentConfig(cfg))
      .catch(() => setPaymentConfig(null))
      .finally(() => setLoadingConfig(false));
  }, [isOpen, user]);

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentConfig?.configured || !paymentConfig.key_id) {
      showToast('Razorpay merchant credentials are not configured yet.', 'error');
      return;
    }

    const RazorpayConstructor = (window as any).Razorpay;
    if (!RazorpayConstructor) {
      showToast('Razorpay Checkout SDK could not load. Please check your connection and try again.', 'error');
      return;
    }

    setStep('processing');
    try {
      const apiMethod = selectedMethod === 'google_pay' ? 'upi' : selectedMethod;
      const initRes = await api.initiateUnlock(machineId, apiMethod, {
        name: customerName.trim(),
        email: customerEmail.trim(),
        phone: customerPhone.trim()
      });

      if (initRes.already_unlocked) {
        showToast('You have already unlocked this broker contact.', 'info');
        onClose();
        return;
      }

      if (!initRes.order_id || !initRes.key_id) {
        throw new Error('Server did not return a valid Razorpay order.');
      }

      setTransactionId(initRes.order_id);

      // Build Razorpay Checkout options prioritizing Google Pay / UPI when selected
      const checkoutOptions: Record<string, any> = {
        key: initRes.key_id,
        amount: initRes.amount_paise,
        currency: initRes.currency || 'INR',
        name: 'IVPS Mechatronics',
        description: `Broker Contact Access • ${machineTitle.slice(0, 60)}`,
        order_id: initRes.order_id,
        prefill: {
          name: initRes.customer_name || customerName.trim(),
          email: initRes.customer_email || customerEmail.trim(),
          contact: initRes.customer_phone || customerPhone.trim()
        },
        notes: {
          machine_id: String(machineId),
          payment_record_id: String(initRes.payment_id),
          preferred_app: selectedMethod === 'google_pay' ? 'google_pay' : selectedMethod
        },
        theme: {
          color: '#1D4ED8'
        },
        modal: {
          ondismiss: () => {
            setStep('cancelled');
            setErrorMessage('Payment window was closed before completion. No charge was verified.');
            showToast('Payment cancelled', 'info');
          }
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setStep('processing');
          try {
            const verifyRes = await api.verifyUnlock({
              payment_id: initRes.payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            if (verifyRes.success && verifyRes.contact) {
              setTransactionId(verifyRes.gateway_payment_id || response.razorpay_payment_id);
              setSettlementStatus(verifyRes.settlement_status || 'captured');
              setUnlockedContact(verifyRes.contact);
              setStep('success');
              onUnlocked(verifyRes.contact);
              showToast('Payment verified & broker contact unlocked!', 'success');
            } else {
              setStep('failed');
              setErrorMessage(verifyRes.message || 'Server could not verify payment signature.');
              showToast(verifyRes.message || 'Payment verification failed', 'error');
            }
          } catch (err: any) {
            setStep('failed');
            setErrorMessage(err.message || 'Payment verification failed on the server.');
            showToast(err.message || 'Payment verification error', 'error');
          }
        }
      };

      if (selectedMethod === 'google_pay') {
        checkoutOptions.config = {
          display: {
            blocks: {
              gpay_upi: {
                name: 'Pay with Google Pay / UPI',
                instruments: [
                  {
                    method: 'upi',
                    flows: ['intent', 'qr', 'collect'],
                    apps: ['google_pay']
                  },
                  {
                    method: 'upi',
                    flows: ['qr', 'collect', 'intent']
                  }
                ]
              }
            },
            sequence: ['block.gpay_upi'],
            preferences: {
              show_default_blocks: true
            }
          }
        };
      } else if (selectedMethod === 'upi') {
        checkoutOptions.config = {
          display: {
            sequence: ['block.upi'],
            preferences: { show_default_blocks: true }
          }
        };
      }

      const rzp = new RazorpayConstructor(checkoutOptions);

      rzp.on('payment.failed', (failure: any) => {
        const desc =
          failure?.error?.description ||
          failure?.error?.reason ||
          'Payment failed at your bank or UPI provider.';
        setStep('failed');
        setErrorMessage(desc);
        showToast(desc, 'error');
      });

      rzp.open();
    } catch (err: any) {
      setStep('failed');
      setErrorMessage(err.message || 'Unable to start Razorpay checkout.');
      showToast(err.message || 'Checkout initialization error', 'error');
    }
  };

  const handleReset = () => {
    setStep('checkout');
    setErrorMessage('');
  };

  const gatewayReady = Boolean(paymentConfig?.configured && paymentConfig?.key_id);
  const ctaLabel = loadingConfig
    ? 'Checking Payment Gateway...'
    : !gatewayReady
    ? 'Razorpay Setup Required'
    : selectedMethod === 'google_pay'
    ? `Pay ₹${unlockFee.toFixed(0)} with Google Pay (UPI)`
    : selectedMethod === 'upi'
    ? `Pay ₹${unlockFee.toFixed(0)} via UPI / QR`
    : selectedMethod === 'card'
    ? `Pay ₹${unlockFee.toFixed(0)} via Card`
    : `Pay ₹${unlockFee.toFixed(0)} via NetBanking`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060D1A]/75 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="surface-card rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative"
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#0B1528] border-b border-[#1E3356]">
              <div className="flex items-center gap-2 text-sky-300 font-display font-bold text-sm">
                <ShieldCheck className="w-5 h-5" />
                <span>IVPS Razorpay Secure Checkout</span>
                {paymentConfig?.mode === 'test' && (
                  <span className="ml-1 px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-mono uppercase">
                    Test Mode
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="text-slate-300 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition"
                aria-label="Close checkout"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <AnimatePresence mode="wait">
              {step === 'checkout' && (
                <motion.form
                  key="checkout"
                  onSubmit={handlePayNow}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  className="p-6 space-y-4 max-h-[82vh] overflow-y-auto"
                >
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-bold mb-2">
                      <Lock className="w-3 h-3" />
                      Verified Broker Contact Access
                    </div>
                    <h2 className="font-display text-xl font-black text-[#0F172A]">
                      Pay ₹{unlockFee.toFixed(0)} to Unlock Broker Contact
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Completing payment reveals direct mobile, WhatsApp, email, and plant inspection address permanently for this listing.
                    </p>
                  </div>

                  {/* Gateway Not Configured Honest Notice */}
                  {!loadingConfig && !gatewayReady && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block">Razorpay Merchant Credentials Required</strong>
                        <span className="text-[11px]">
                          Google Pay / UPI via Razorpay requires <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> configured on Vercel with UPI enabled on your merchant account. No simulated payment is permitted.
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Target Machine & Pricing */}
                  <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-xs space-y-2.5">
                    <div>
                      <span className="text-slate-500 text-[10px] font-mono uppercase block">
                        Machine Listing
                      </span>
                      <div className="text-sm font-bold text-[#0F172A] line-clamp-1 mt-0.5">{machineTitle}</div>
                      <div className="text-slate-500 mt-0.5">
                        Broker: <strong className="text-[#1D4ED8]">{brokerName}</strong> • {brokerCompany}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2.5 border-t border-slate-200">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-slate-500 block">Payable Amount</span>
                        <span className="font-mono text-2xl font-black text-[#1D4ED8]">₹{unlockFee.toFixed(2)}</span>
                      </div>
                      <div className="text-right text-[11px]">
                        <span className="text-emerald-700 font-bold flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Server-Verified
                        </span>
                        <span className="text-slate-500 block">INR • One-time access</span>
                      </div>
                    </div>
                  </div>

                  {/* Prominent Google Pay (GPay) Option */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono font-bold text-slate-600 uppercase tracking-wider">
                      Select Payment Method (via Razorpay)
                    </label>

                    <button
                      type="button"
                      onClick={() => setSelectedMethod('google_pay')}
                      className={`w-full p-3.5 rounded-2xl border flex items-center justify-between transition text-left ${
                        selectedMethod === 'google_pay'
                          ? 'bg-blue-50/80 border-[#1D4ED8] ring-2 ring-blue-500/20'
                          : 'bg-white border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm shrink-0">
                          <GPayIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display font-bold text-sm text-[#0F172A]">Google Pay (GPay)</span>
                            <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase">
                              Recommended UPI
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500">
                            UPI Intent, QR Code, or GPay UPI ID inside Razorpay Checkout
                          </span>
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selectedMethod === 'google_pay'
                            ? 'border-[#1D4ED8] bg-[#1D4ED8]'
                            : 'border-slate-300'
                        }`}
                      >
                        {selectedMethod === 'google_pay' && (
                          <span className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </div>
                    </button>

                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {[
                        { id: 'upi' as const, label: 'Other UPI', icon: <Smartphone className="w-4 h-4" /> },
                        { id: 'card' as const, label: 'Card', icon: <CreditCard className="w-4 h-4" /> },
                        { id: 'netbanking' as const, label: 'NetBanking', icon: <Landmark className="w-4 h-4" /> }
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSelectedMethod(m.id)}
                          className={`py-2.5 px-2 rounded-xl border flex flex-col items-center gap-1 transition ${
                            selectedMethod === m.id
                              ? 'bg-blue-50 border-[#1D4ED8] text-[#1D4ED8] font-bold'
                              : 'bg-[#F8FAFC] border-slate-200 text-slate-600 hover:border-blue-300'
                          }`}
                        >
                          {m.icon}
                          <span>{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Customer Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    <div>
                      <label className="block font-mono text-[10px] font-bold text-slate-600 uppercase mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full input-field rounded-xl px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] font-bold text-slate-600 uppercase mb-1">
                        Mobile (UPI / Receipt) *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98200 12345"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full input-field rounded-xl px-3 py-2 font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-mono text-[10px] font-bold text-slate-600 uppercase mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full input-field rounded-xl px-3 py-2"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    <strong>Note:</strong> Google Pay (UPI payment) is separate from Google Sign-In. Availability of GPay app intent depends on your device and merchant UPI enablement in Razorpay. Verified payments settle to the registered IVPS Mechatronics bank account as per Razorpay’s settlement cycle.
                  </p>

                  <motion.button
                    whileHover={gatewayReady ? { scale: 1.01 } : undefined}
                    whileTap={gatewayReady ? { scale: 0.98 } : undefined}
                    type="submit"
                    disabled={loadingConfig || !gatewayReady}
                    className="w-full py-3.5 px-4 rounded-xl btn-primary font-bold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {selectedMethod === 'google_pay' && gatewayReady && (
                      <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center">
                        <GPayIcon className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <span>{ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </motion.form>
              )}

              {step === 'processing' && (
                <motion.div
                  key="processing"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-10 text-center space-y-5"
                >
                  <div className="relative w-20 h-20 mx-auto">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-0 rounded-full border-4 border-slate-200 border-t-[#1D4ED8]"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Lock className="w-6 h-6 text-[#1D4ED8]" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    Verifying Payment with Razorpay...
                  </h3>
                  <p className="text-xs text-slate-600 max-w-xs mx-auto">
                    Confirming payment signature and captured status directly with Razorpay servers before unlocking contact details.
                  </p>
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
                    <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 mx-auto flex items-center justify-center mb-3">
                      <Unlock className="w-8 h-8" />
                    </div>
                    <h3 className="font-display text-xl font-black text-[#0F172A]">
                      Payment Verified & Unlocked
                    </h3>
                    <p className="text-xs text-emerald-700 font-mono font-semibold mt-1">
                      Payment ID: {transactionId}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 capitalize">
                      Settlement Status: <strong>{settlementStatus}</strong>
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-emerald-200 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                      <div>
                        <div className="font-display text-base font-black text-[#0F172A]">
                          {unlockedContact.broker_name}
                        </div>
                        <div className="text-xs text-slate-600">
                          {unlockedContact.company || 'Certified Industrial Broker'}
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                        Verified Broker
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {unlockedContact.phone && (
                        <a
                          href={`tel:${unlockedContact.phone}`}
                          className="py-3 px-3 rounded-xl btn-primary text-xs font-bold transition flex items-center justify-center gap-1.5"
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
                          className="py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>

                    <div className="space-y-2 text-xs pt-1">
                      {unlockedContact.phone && (
                        <div className="flex items-center justify-between py-1.5 border-b border-slate-200">
                          <span className="text-slate-500">Mobile:</span>
                          <span className="text-[#0F172A] font-mono font-bold">{unlockedContact.phone}</span>
                        </div>
                      )}
                      {unlockedContact.email && (
                        <div className="flex items-center justify-between py-1.5 border-b border-slate-200">
                          <span className="text-slate-500">Email:</span>
                          <a href={`mailto:${unlockedContact.email}`} className="text-[#1D4ED8] hover:underline font-mono">
                            {unlockedContact.email}
                          </a>
                        </div>
                      )}
                      <div className="flex items-start justify-between py-1.5 gap-3">
                        <span className="text-slate-500 shrink-0">Plant Address:</span>
                        <span className="text-slate-800 text-right">
                          {unlockedContact.address ? `${unlockedContact.address}, ` : ''}
                          {unlockedContact.city}, {unlockedContact.state}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={onClose}
                    className="w-full py-3 rounded-xl bg-[#0B1528] hover:bg-[#13223D] text-white font-bold text-xs transition"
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
                  <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 mx-auto flex items-center justify-center">
                    <AlertCircle className="w-7 h-7" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    {step === 'failed' ? 'Payment Verification Failed' : 'Payment Cancelled'}
                  </h3>
                  <p className="text-xs text-rose-700 max-w-xs mx-auto">
                    {errorMessage || 'The payment was not completed.'}
                  </p>
                  <div className="pt-2 flex gap-3">
                    <button
                      onClick={onClose}
                      className="flex-1 py-2.5 rounded-xl btn-secondary text-xs font-semibold"
                    >
                      Close
                    </button>
                    <button
                      onClick={handleReset}
                      className="flex-1 py-2.5 rounded-xl btn-primary text-xs font-bold transition"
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
