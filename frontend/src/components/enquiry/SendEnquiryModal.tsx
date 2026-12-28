import React, { useState } from 'react';
import { X, Send, CheckCircle2, MessageSquare } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface SendEnquiryModalProps {
  machineId: number;
  machineTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

export const SendEnquiryModal: React.FC<SendEnquiryModalProps> = ({
  machineId,
  machineTitle,
  isOpen,
  onClose
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [requirement, setRequirement] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [preferredContact, setPreferredContact] = useState('Email');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to send an enquiry', 'info');
      return;
    }
    if (!message.trim()) {
      showToast('Please write your enquiry message', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.sendEnquiry({
        machine_id: machineId,
        name,
        email,
        phone,
        message,
        requirement,
        quantity,
        preferred_contact_method: preferredContact
      });
      setIsSuccess(true);
      showToast('Enquiry sent to the certified broker!', 'success');
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 2100);
    } catch (err: any) {
      showToast(err.message || 'Error submitting enquiry', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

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
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="surface-card rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative"
          >
            <div className="flex items-center justify-between px-6 py-4 bg-[#0B1528] border-b border-[#1E3356]">
              <div className="flex items-center gap-2 text-white font-display font-bold text-sm">
                <MessageSquare className="w-5 h-5 text-sky-400" />
                <span>Direct Commercial RFQ / Enquiry</span>
              </div>
              <button
                onClick={onClose}
                className="text-slate-300 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-10 text-center space-y-3"
              >
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center border border-emerald-200">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#0F172A]">Enquiry Dispatched!</h3>
                <p className="text-xs text-slate-600 max-w-xs mx-auto">
                  Your quotation request has been delivered directly to the broker's verified dashboard.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="text-xs text-slate-600 bg-blue-50/70 p-3.5 rounded-xl border border-blue-200">
                  Enquiring for: <strong className="text-[#1D4ED8]">{machineTitle}</strong>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-600 uppercase mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full input-field rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-600 uppercase mb-1">
                      Work Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full input-field rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-600 uppercase mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98200 00000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full input-field rounded-xl px-3 py-2 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-600 uppercase mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full input-field rounded-xl px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-600 uppercase mb-1">
                    Technical Requirement (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Need 4th-axis probing, dispatch to Pune plant"
                    value={requirement}
                    onChange={(e) => setRequirement(e.target.value)}
                    className="w-full input-field rounded-xl px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-600 uppercase mb-1">
                    Message / RFQ Details
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Ask about inspection schedule, tooling accessories, shipping or quotation terms..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full input-field rounded-xl p-3 text-xs resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-600 uppercase mb-1">
                    Preferred Response Method
                  </label>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    {['Email', 'Phone', 'WhatsApp'].map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPreferredContact(method)}
                        className={`py-2 rounded-xl border font-semibold text-center transition ${
                          preferredContact === method
                            ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                            : 'bg-[#F8FAFC] text-slate-600 border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-xl btn-primary font-bold text-xs shadow-md transition flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Sending Request...' : 'Submit Commercial Enquiry'}</span>
                </motion.button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
