import React, { useState } from 'react';
import {
  Wrench, Lock, Scale, MessageSquare, ShieldCheck,
  CheckCircle2, ArrowRight, Cog, FileCheck2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { BlueprintBackdrop, MagneticButton, Reveal, StaggerGrid, StaggerItem } from '../components/motion/MotionPrimitives';

interface ServicesPageProps {
  onNavigate: (view: string, id?: number, filterState?: any) => void;
}

const SERVICES = [
  {
    id: 'sourcing',
    icon: <Cog className="w-6 h-6 text-[#1D4ED8]" />,
    title: 'Industrial Machinery Sourcing',
    subtitle: 'New OEM & Certified Pre-Owned Catalogs',
    desc: 'Direct access to factory-new CNC machining centers, fiber lasers, hydraulic presses, rotary screw compressors, and heavy earthmoving equipment across India.',
    deliverables: [
      'Verified technical specifications & OEM documentation',
      'Operating hours & condition grade validation',
      'Location-indexed availability across industrial MIDCs'
    ]
  },
  {
    id: 'escrow',
    icon: <Lock className="w-6 h-6 text-emerald-600" />,
    title: 'Encrypted Contact Escrow',
    subtitle: 'Spam-Free Broker & Buyer Protection',
    desc: 'Broker mobile numbers, WhatsApp lines, and plant inspection addresses remain cryptographically protected on the backend until the buyer authorizes the contact unlock fee.',
    deliverables: [
      'Configurable ₹ INR unlock fee per listing or platform-wide',
      'Instant unlock reveal with Call & WhatsApp triggers',
      'Permanent buyer access ledger & audit receipts'
    ]
  },
  {
    id: 'benchmarking',
    icon: <Scale className="w-6 h-6 text-[#0284C7]" />,
    title: 'Technical Spec Benchmarking',
    subtitle: 'Up to 4-Machine Side-by-Side Matrix',
    desc: 'Evaluate machine capacities, spindle RPMs, axis travels, condition ratings, usage hours, and ₹ INR pricing in an interactive engineering matrix.',
    deliverables: [
      'Automated difference highlighting across specs',
      'Normalized INR price comparison bars',
      'Saved wishlist persistence across sessions'
    ]
  },
  {
    id: 'rfq',
    icon: <MessageSquare className="w-6 h-6 text-[#1D4ED8]" />,
    title: 'Direct Commercial RFQ Desk',
    subtitle: 'Structured Procurement & Inspection Requests',
    desc: 'Send targeted quotation requests with quantity requirements, tooling requests, and preferred response channel directly to verified machinery brokers.',
    deliverables: [
      'Real-time delivery to Broker RFQ Portal',
      'Quantity, tooling & schedule tracking',
      'Corporate procurement consultation via Pune desk'
    ]
  },
  {
    id: 'broker-portal',
    icon: <ShieldCheck className="w-6 h-6 text-emerald-600" />,
    title: 'Certified Broker Listing & Lead Hub',
    subtitle: 'Inventory Publishing & Qualified Leads',
    desc: 'Authorized dealers and brokers manage active listings, upload multi-angle photography, configure dynamic engineering specs, and track buyer unlock leads.',
    deliverables: [
      'Admin-moderated quality assurance before public listing',
      'Real-time view & unlock telemetry',
      'Verified broker attribution badges'
    ]
  },
  {
    id: 'inspection',
    icon: <FileCheck2 className="w-6 h-6 text-[#0284C7]" />,
    title: 'Plant Inspection & Commissioning Support',
    subtitle: 'Pre-Delivery & Service Log Transparency',
    desc: 'Listings capture service history logs, included accessories, spindle overhaul records, and plant inspection addresses for confident industrial acquisition.',
    deliverables: [
      'Documented maintenance & overhaul records',
      'Included tooling & accessory manifests',
      'Direct coordination with plant site engineers'
    ]
  }
];

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate }) => {
  const [selectedServiceId, setSelectedServiceId] = useState(SERVICES[0].id);
  const activeService = SERVICES.find((s) => s.id === selectedServiceId) || SERVICES[0];

  return (
    <div className="space-y-14 pb-10">
      <section className="relative pt-14 pb-16 border-b border-[#1E3356] industrial-gradient-hero overflow-hidden">
        <BlueprintBackdrop />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-5">
          <div className="max-w-4xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-mono font-bold uppercase tracking-wider">
              <Wrench className="w-3.5 h-3.5" />
              Platform & Engineering Services
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-black text-white leading-tight">
              End-to-End Infrastructure for Heavy Equipment Transactions
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              From technical dossier benchmarking to encrypted broker contact unlocks and commercial RFQ workflows, every service is engineered for industrial procurement speed and trust.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Service Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((svc) => {
            const active = svc.id === selectedServiceId;
            return (
              <StaggerItem key={svc.id}>
                <motion.div
                  whileHover={{ y: -4 }}
                  onClick={() => setSelectedServiceId(svc.id)}
                  className={`cursor-pointer rounded-2xl p-6 space-y-4 h-full border transition ${
                    active
                      ? 'bg-white border-[#1D4ED8] shadow-xl ring-1 ring-blue-500/20'
                      : 'bg-white border-[#D5DEE9] hover:border-blue-300 shadow-sm'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                    active ? 'bg-blue-50 border-blue-200' : 'bg-[#F3F6FA] border-slate-200'
                  }`}>
                    {svc.icon}
                  </div>
                  <div>
                    <div className="text-[11px] font-mono text-[#0284C7] font-semibold">{svc.subtitle}</div>
                    <h2 className="font-display text-lg font-bold text-[#0F172A] mt-0.5">{svc.title}</h2>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{svc.desc}</p>
                  <ul className="space-y-1.5 pt-2 border-t border-slate-200">
                    {svc.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        {/* Dark Navy Interactive Focus Bar */}
        <Reveal>
          <div className="surface-dark-panel rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="text-[11px] font-mono text-sky-300 uppercase font-bold">
                Selected Capability: {activeService.subtitle}
              </div>
              <h3 className="font-display text-2xl font-black text-white">{activeService.title}</h3>
              <p className="text-xs sm:text-sm text-slate-300">{activeService.desc}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <MagneticButton
                onClick={() => onNavigate('products')}
                className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs transition flex items-center gap-2"
              >
                <span>Browse Machinery</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
              <button
                onClick={() => onNavigate('contact')}
                className="px-5 py-3 rounded-xl bg-white hover:bg-slate-100 text-[#0B1528] font-bold text-xs transition"
              >
                Request Consultation
              </button>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
