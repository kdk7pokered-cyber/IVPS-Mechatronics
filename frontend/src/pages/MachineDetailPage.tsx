import React, { useState, useEffect } from 'react';
import {
  Heart, Scale, MapPin, ShieldCheck, Lock, Unlock,
  CheckCircle2, ChevronLeft, ChevronRight, Phone, Mail, MessageSquare,
  ZoomIn, Eye, MessageCircle, Copy, Check, Maximize2, X
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../services/api';
import { MachineDetailData, UnlockedBrokerContact } from '../types';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';
import { UnlockPaymentModal } from '../components/payment/UnlockPaymentModal';
import { SendEnquiryModal } from '../components/enquiry/SendEnquiryModal';
import { MagneticButton, Reveal } from '../components/motion/MotionPrimitives';

interface MachineDetailPageProps {
  machineId: number;
  onNavigate: (view: string, id?: number) => void;
}

export const MachineDetailPage: React.FC<MachineDetailPageProps> = ({ machineId, onNavigate }) => {
  const [machine, setMachine] = useState<MachineDetailData | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const { user } = useAuth();
  const { isSaved, toggleWishlist } = useWishlist();
  const { isCompared, addToCompare } = useCompare();
  const { showToast } = useToast();

  useEffect(() => {
    const fetchDetail = async () => {
      setIsLoading(true);
      try {
        const data = await api.getMachineDetail(machineId);
        setMachine(data);
      } catch (err) {
        console.error('Error loading machine detail:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetail();
  }, [machineId]);

  const handleCopy = (label: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedField(label);
    showToast(`${label} copied to clipboard`, 'success');
    setTimeout(() => setCopiedField(null), 1800);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="relative w-14 h-14 mx-auto">
          <div className="absolute inset-0 rounded-full border-4 border-slate-800" />
          <div className="absolute inset-0 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
        </div>
        <p className="font-mono text-slate-400 text-xs">Loading machine technical dossier...</p>
      </div>
    );
  }

  if (!machine) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">Machine Profile Not Found</h2>
        <p className="text-xs text-slate-400">The listing may have been sold or removed by the broker.</p>
        <button
          onClick={() => onNavigate('new-machines')}
          className="px-5 py-2.5 bg-amber-500 text-slate-950 rounded-xl text-xs font-bold"
        >
          Return to Marketplace
        </button>
      </div>
    );
  }

  const saved = isSaved(machine.id);
  const compared = isCompared(machine.id);

  const handleUnlockedSuccess = (contact: UnlockedBrokerContact) => {
    setMachine((prev) => (prev ? { ...prev, is_contact_unlocked: true, unlocked_contact: contact } : null));
    setUnlockModalOpen(false);
  };

  const images =
    machine.images.length > 0
      ? machine.images
      : ['https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80'];

  const unlockFee = machine.contact_unlock_fee || 99;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <button
        onClick={() => onNavigate(machine.listing_type === 'new' ? 'new-machines' : 'used-machines')}
        className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-400 font-semibold transition group"
      >
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>Back to {machine.listing_type === 'new' ? 'New Machines' : 'Second-Hand Machines'}</span>
      </button>

      {/* Top Header */}
      <Reveal>
        <div className="titanium-panel rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-bold text-xs uppercase tracking-wide border border-amber-500/30">
                {machine.category}
              </span>
              {machine.listing_type === 'new' ? (
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-400 text-slate-950 font-black text-xs uppercase">
                  NEW MACHINE
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-500/30">
                  Grade: {machine.condition}
                </span>
              )}
              <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                {machine.views_count} views
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight">
              {machine.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
              <span>OEM: <strong className="text-white">{machine.manufacturer}</strong></span>
              <span className="text-slate-700">•</span>
              <span>Model: <strong className="text-white font-mono">{machine.model}</strong></span>
              <span className="text-slate-700">•</span>
              <span>Year: <strong className="text-white font-mono">{machine.year}</strong></span>
              <span className="text-slate-700">•</span>
              <span className="flex items-center gap-1 text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                {machine.city}, {machine.state}, {machine.country}
              </span>
            </div>
          </div>

          <div className="lg:text-right space-y-3 flex-shrink-0">
            <div>
              <div className="text-xs text-slate-400">
                Asking Price{' '}
                {machine.negotiable && <span className="text-amber-400 font-semibold">(Negotiable)</span>}
              </div>
              <div className="font-mono text-3xl font-black text-amber-400">
                ₹{machine.price.toLocaleString('en-IN')}
              </div>
            </div>

            <div className="flex items-center lg:justify-end gap-2">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => toggleWishlist(machine.id)}
                className={`p-2.5 rounded-xl border transition ${
                  saved
                    ? 'bg-rose-500 text-white border-rose-400'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                }`}
                title={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              >
                <Heart className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} />
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => addToCompare(machine as any)}
                className={`p-2.5 rounded-xl border transition ${
                  compared
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                }`}
                title="Add to compare matrix"
              >
                <Scale className="w-5 h-5" />
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => setEnquiryModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs transition"
              >
                <MessageSquare className="w-4 h-4 text-amber-400" />
                Send Enquiry
              </motion.button>
            </div>
          </div>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Interactive Gallery + Lightbox Trigger */}
          <div className="titanium-panel rounded-3xl p-4 sm:p-6 space-y-4">
            <div className="relative h-80 sm:h-96 w-full rounded-2xl overflow-hidden bg-slate-950">
              <AnimatePresence mode="wait">
                <motion.img
                  key={images[activeImageIndex]}
                  initial={{ opacity: 0.3, scale: 1.02 }}
                  animate={{ opacity: 1, scale: isZoomed ? 1.25 : 1 }}
                  exit={{ opacity: 0.3 }}
                  transition={{ duration: 0.3 }}
                  src={images[activeImageIndex]}
                  alt={`${machine.title} - View ${activeImageIndex + 1}`}
                  className={`w-full h-full object-cover ${
                    isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                  }`}
                  onClick={() => setIsZoomed(!isZoomed)}
                />
              </AnimatePresence>

              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                <button
                  onClick={() => setIsZoomed(!isZoomed)}
                  className="p-2.5 rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-800 text-slate-300 hover:text-white transition"
                  title="Toggle Zoom"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setLightboxOpen(true)}
                  className="p-2.5 rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-800 text-slate-300 hover:text-amber-400 transition"
                  title="Open Fullscreen Lightbox"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setActiveImageIndex(idx);
                      setIsZoomed(false);
                    }}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition ${
                      activeImageIndex === idx
                        ? 'border-amber-500 shadow-md shadow-amber-500/20'
                        : 'border-slate-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Technical Specifications */}
          <Reveal>
            <div className="titanium-panel rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-800/80">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <h2 className="font-display text-xl font-bold text-white">Technical Specifications</h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <tbody>
                    <tr className="border-b border-slate-800/80">
                      <th className="py-3 px-4 font-semibold text-slate-400 w-1/3 bg-slate-950/50">
                        Marketplace Category
                      </th>
                      <td className="py-3 px-4 text-white font-medium capitalize">
                        {machine.listing_type.replace('_', ' ')}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-800/80">
                      <th className="py-3 px-4 font-semibold text-slate-400 bg-slate-950/50">Condition</th>
                      <td className="py-3 px-4 text-white font-medium">{machine.condition}</td>
                    </tr>
                    <tr className="border-b border-slate-800/80">
                      <th className="py-3 px-4 font-semibold text-slate-400 bg-slate-950/50">Operating Usage</th>
                      <td className="py-3 px-4 text-white font-mono font-medium">
                        {machine.listing_type === 'new'
                          ? '0 Hours (Brand New)'
                          : `${machine.usage_hours.toLocaleString()} Hours`}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-800/80">
                      <th className="py-3 px-4 font-semibold text-slate-400 bg-slate-950/50">Availability</th>
                      <td className="py-3 px-4 text-emerald-400 font-semibold">{machine.availability}</td>
                    </tr>

                    {Object.entries(machine.specifications || {}).map(([key, value]) => (
                      <tr key={key} className="border-b border-slate-800/80 hover:bg-white/[0.02] transition">
                        <th className="py-3 px-4 font-semibold text-slate-400 bg-slate-950/50">{key}</th>
                        <td className="py-3 px-4 text-amber-300 font-mono font-medium">{String(value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>

          {/* Biography */}
          <Reveal>
            <div className="titanium-panel rounded-3xl p-6 sm:p-8 space-y-6">
              <h2 className="font-display text-xl font-bold text-white border-b border-slate-800/80 pb-4">
                Machine Biography & Technical Overview
              </h2>

              <div className="space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <p>{machine.description}</p>

                {machine.history && (
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-amber-400">
                      Operating History & Past Applications
                    </h4>
                    <p className="text-xs text-slate-300">{machine.history}</p>
                  </div>
                )}

                {machine.service_history && (
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-amber-400">
                      Maintenance Logs & Inspections
                    </h4>
                    <p className="text-xs text-slate-300">{machine.service_history}</p>
                  </div>
                )}

                {machine.included_accessories && (
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-amber-400">
                      Included Tooling & Accessories
                    </h4>
                    <p className="text-xs text-slate-300">{machine.included_accessories}</p>
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right Column: Protected Broker Contact */}
        <div className="space-y-6">
          <div className="titanium-panel border-2 border-slate-800/90 rounded-3xl p-6 space-y-6 relative overflow-hidden sticky top-24">
            <div className="flex items-center justify-between">
              <div className="text-xs font-mono font-black text-slate-300 uppercase tracking-wider">
                Broker Contact
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${
                  machine.is_contact_unlocked
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}
              >
                {machine.is_contact_unlocked ? '✓ Unlocked' : '🔒 Locked'}
              </span>
            </div>

            <AnimatePresence mode="wait">
              {machine.is_contact_unlocked && machine.unlocked_contact ? (
                <motion.div
                  key="unlocked"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-400 text-xs font-black">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>✓ Broker Contact Unlocked</span>
                    </div>
                    <div className="font-display text-lg font-black text-white">
                      {machine.unlocked_contact.broker_name}
                    </div>
                    <div className="text-xs text-slate-300 font-medium">
                      {machine.unlocked_contact.company || 'Certified Machinery Broker'}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {machine.unlocked_contact.phone && (
                      <a
                        href={`tel:${machine.unlocked_contact.phone}`}
                        className="py-3 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20"
                      >
                        <Phone className="w-4 h-4" />
                        <span>Call Broker</span>
                      </a>
                    )}

                    {(machine.unlocked_contact.whatsapp || machine.unlocked_contact.phone) && (
                      <a
                        href={`https://wa.me/${(machine.unlocked_contact.whatsapp || machine.unlocked_contact.phone || '').replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="py-3 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>WhatsApp Broker</span>
                      </a>
                    )}
                  </div>

                  <div className="space-y-2.5 text-xs pt-2 border-t border-slate-800">
                    {machine.unlocked_contact.phone && (
                      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/90 border border-slate-800">
                        <span className="text-slate-400 flex items-center gap-2">
                          <Phone className="w-4 h-4 text-amber-400" /> Phone:
                        </span>
                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${machine.unlocked_contact.phone}`}
                            className="font-mono font-bold text-white hover:text-amber-400"
                          >
                            {machine.unlocked_contact.phone}
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy('Phone', machine.unlocked_contact!.phone!)}
                            className="text-slate-500 hover:text-amber-400 transition"
                            title="Copy phone number"
                          >
                            {copiedField === 'Phone' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {machine.unlocked_contact.email && (
                      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/90 border border-slate-800">
                        <span className="text-slate-400 flex items-center gap-2">
                          <Mail className="w-4 h-4 text-amber-400" /> Email:
                        </span>
                        <div className="flex items-center gap-2">
                          <a
                            href={`mailto:${machine.unlocked_contact.email}`}
                            className="font-mono text-white hover:text-amber-400 truncate max-w-[140px]"
                          >
                            {machine.unlocked_contact.email}
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy('Email', machine.unlocked_contact!.email!)}
                            className="text-slate-500 hover:text-amber-400 transition"
                            title="Copy email"
                          >
                            {copiedField === 'Email' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 text-slate-300">
                      <span className="text-slate-500 block text-[10px] font-mono uppercase font-bold mb-1">
                        Inspection Plant Address
                      </span>
                      <span>
                        {machine.unlocked_contact.address ? `${machine.unlocked_contact.address}, ` : ''}
                        {machine.unlocked_contact.city}, {machine.unlocked_contact.state}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="locked" className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                      <Lock className="w-4 h-4" />
                      <span>Contact Locked</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Pay the contact access fee to get the broker's contact details.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-bold">Contact Unlock Fee:</span>
                    <span className="font-mono text-xl font-black text-amber-400">
                      ₹{unlockFee.toFixed(0)}
                    </span>
                  </div>

                  <MagneticButton
                    onClick={() => {
                      if (!user) {
                        onNavigate('login');
                      } else {
                        setUnlockModalOpen(true);
                      }
                    }}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs shadow-xl shadow-amber-500/20 transition flex items-center justify-center gap-2 group"
                  >
                    <Unlock className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    <span>Pay ₹{unlockFee.toFixed(0)} & Get Broker Contact</span>
                  </MagneticButton>

                  <p className="text-[11px] text-slate-500 text-center">
                    Private cell numbers and WhatsApp links remain strictly confidential until access authorization.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="pt-4 border-t border-slate-800/80 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 font-black flex items-center justify-center text-base">
                  {machine.broker_name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-1.5">
                    <span>{machine.broker_name}</span>
                    {machine.broker_verified && <ShieldCheck className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <div className="text-xs text-slate-400">
                    {machine.broker_company || 'Certified Industrial Broker'}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setEnquiryModalOpen(true)}
                className="w-full py-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/40 text-slate-200 hover:text-white font-bold text-xs transition flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-amber-400" />
                <span>Send Quotation Request (RFQ)</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute top-5 right-5 p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white hover:text-amber-400 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full flex items-center justify-center gap-4"
            >
              {images.length > 1 && (
                <button
                  onClick={() => setActiveImageIndex((i) => (i - 1 + images.length) % images.length)}
                  className="p-3 rounded-full bg-slate-900/90 border border-slate-700 text-white hover:border-amber-400 transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <motion.img
                key={images[activeImageIndex]}
                initial={{ opacity: 0.4, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                src={images[activeImageIndex]}
                alt={machine.title}
                className="max-h-[82vh] rounded-2xl object-contain shadow-2xl border border-slate-800"
              />

              {images.length > 1 && (
                <button
                  onClick={() => setActiveImageIndex((i) => (i + 1) % images.length)}
                  className="p-3 rounded-full bg-slate-900/90 border border-slate-700 text-white hover:border-amber-400 transition"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <UnlockPaymentModal
        machineId={machine.id}
        machineTitle={machine.title}
        brokerName={machine.broker_name}
        brokerCompany={machine.broker_company}
        unlockFee={unlockFee}
        isOpen={unlockModalOpen}
        onClose={() => setUnlockModalOpen(false)}
        onUnlocked={handleUnlockedSuccess}
      />

      <SendEnquiryModal
        machineId={machine.id}
        machineTitle={machine.title}
        isOpen={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
      />
    </div>
  );
};
