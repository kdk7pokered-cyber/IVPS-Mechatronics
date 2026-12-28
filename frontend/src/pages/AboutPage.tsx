import React from 'react';
import {
  ShieldCheck, Lock, Gauge, Building2, CheckCircle2, ArrowRight,
  MapPin, Phone, Mail, Users, Cpu
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  AnimatedCounter, BlueprintBackdrop, MagneticButton, Reveal, StaggerGrid, StaggerItem
} from '../components/motion/MotionPrimitives';

interface AboutPageProps {
  onNavigate: (view: string, id?: number, filterState?: any) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="pb-4">
      {/* Header Banner — Deep Midnight Navy */}
      <section className="relative pt-14 pb-20 border-b border-[#1E3356] industrial-gradient-hero overflow-hidden">
        <BlueprintBackdrop />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-5">
          <div className="max-w-4xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-mono font-bold uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5" />
              About IVPS Mechatronics Pvt. Ltd.
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-black text-white leading-tight">
              Engineering Trust in India’s Heavy Machinery Commerce
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              IVPS Mechatronics is India’s specialized B2B industrial marketplace built for buying, selling, benchmarking, and sourcing high-precision CNC systems, manufacturing equipment, hydraulic machinery, power utilities, and heavy earthmoving fleets.
            </p>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Machinery Categories', val: 14, suffix: '' },
            { label: 'Verified Roles Enforced', val: 3, suffix: ' Tier' },
            { label: 'Escrow Contact Access', val: 99, prefix: '₹' },
            { label: 'National Coverage', val: 100, suffix: '% INR' }
          ].map((stat) => (
            <div key={stat.label} className="surface-card rounded-2xl p-5 sm:p-6 space-y-1">
              <div className="text-xs font-mono text-slate-500 uppercase font-semibold">{stat.label}</div>
              <div className="font-mono text-2xl sm:text-3xl font-black text-[#1D4ED8]">
                <AnimatedCounter value={stat.val} prefix={stat.prefix} suffix={stat.suffix} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Company Overview & Governance — Clean White Band */}
      <section className="bg-white border-y border-slate-200 mt-14 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <Reveal className="lg:col-span-7 space-y-6">
            <div className="text-xs font-mono font-bold text-[#1D4ED8] uppercase tracking-widest">
              // Corporate Architecture
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#0F172A]">
              Built for Capital Expenditure Clarity & Privacy
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Industrial machinery procurement requires accurate machine histories, verified operating hours, standardized technical specifications, and protection against spam or unverified intermediaries. IVPS Mechatronics bridges OEM dealers, certified machinery brokers, and industrial plant buyers inside a structured, transparent platform.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                {
                  icon: <Lock className="w-5 h-5 text-[#1D4ED8]" />,
                  title: 'Encrypted Broker Privacy',
                  desc: 'Direct broker mobile numbers, WhatsApp lines, and inspection addresses remain masked on the backend until payment authorization.'
                },
                {
                  icon: <ShieldCheck className="w-5 h-5 text-emerald-600" />,
                  title: 'Verified Identity Onboarding',
                  desc: 'All buyers and brokers verify via 6-digit Email OTP or Google OpenID Connect identity claims.'
                },
                {
                  icon: <Gauge className="w-5 h-5 text-[#0284C7]" />,
                  title: 'Standardized Technical Dossiers',
                  desc: 'Compare spindle speeds, axis travels, motor kW, tonnages, and documented service logs side-by-side.'
                },
                {
                  icon: <Users className="w-5 h-5 text-[#1D4ED8]" />,
                  title: 'Strict 3-Role Governance',
                  desc: 'Clear separation between Industrial Buyers, Certified Brokers, and Platform Operations Admins.'
                }
              ].map((item) => (
                <div key={item.title} className="p-5 rounded-2xl bg-[#F3F6FA] border border-[#D5DEE9] space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                    {item.icon}
                  </div>
                  <h3 className="font-display font-bold text-[#0F172A] text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="surface-dark-panel rounded-3xl p-6 sm:p-8 space-y-6 text-white">
              <div className="flex items-center gap-3 border-b border-slate-700/70 pb-4">
                <div className="w-11 h-11 rounded-xl bg-blue-600/20 border border-sky-400/35 flex items-center justify-center">
                  <Cpu className="w-6 h-6 text-sky-400" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-white">Corporate Headquarters</h3>
                  <p className="text-xs text-slate-300">IVPS Mechatronics Private Limited</p>
                </div>
              </div>

              <div className="space-y-4 text-xs text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block mb-0.5">Registered Industrial Desk</strong>
                    IVPS Mechatronics Towers, Industrial Zone, Bhosari MIDC, Pune, Maharashtra 411026, India
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block mb-0.5">Commercial & Support Line</strong>
                    <span className="font-mono">+91 20 4589 7700 / +91 98200 11223</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block mb-0.5">Official Email</strong>
                    <span className="font-mono">contact@ivpsmechatronics.com</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-700/70 space-y-2.5">
                <div className="text-[11px] font-mono font-bold text-slate-400 uppercase">
                  Verified Anchor Broker Partners
                </div>
                {[
                  'Precision Machine Tools Pvt. Ltd. (Pune, MH)',
                  'Apex Heavy Industrial Brokers (India Nationwide)'
                ].map((p) => (
                  <div key={p} className="flex items-center gap-2 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{p}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <MagneticButton
                  onClick={() => onNavigate('products')}
                  className="py-3 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs transition flex items-center justify-center gap-1.5"
                >
                  <span>Explore Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </MagneticButton>
                <button
                  onClick={() => onNavigate('contact')}
                  className="py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-[#0B1528] font-bold text-xs transition"
                >
                  Contact Team
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Role Architecture — Metallic Grey Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="text-xs font-mono font-bold text-[#1D4ED8] uppercase tracking-widest mb-2">
              // Marketplace Roles
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#0F172A]">
              Structured Around Real Industrial Workflows
            </h2>
          </div>
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              tag: 'BUYER',
              title: 'Industrial Buyers',
              desc: 'Procurement managers, plant heads, and manufacturing engineers exploring new & pre-owned machinery, comparing technical matrices, and unlocking verified broker lines.',
              accent: 'border-blue-200 text-[#1D4ED8] bg-blue-50'
            },
            {
              tag: 'BROKER',
              title: 'Certified Brokers & Dealers',
              desc: 'Authorized equipment brokers publishing detailed machine listings, dynamic engineering specifications, and photographs while keeping contact lines protected from scrapers.',
              accent: 'border-sky-200 text-[#0284C7] bg-sky-50'
            },
            {
              tag: 'ADMIN',
              title: 'Platform Operations',
              desc: 'Dedicated moderation and governance desk managing machine approvals, platform & per-machine contact unlock fees in ₹ INR, and audit ledgers.',
              accent: 'border-emerald-200 text-emerald-700 bg-emerald-50'
            }
          ].map((role) => (
            <StaggerItem key={role.tag}>
              <motion.div whileHover={{ y: -4 }} className="surface-card rounded-2xl p-6 space-y-3 h-full">
                <span className={`inline-block px-2.5 py-0.5 rounded-md border text-[10px] font-mono font-bold ${role.accent}`}>
                  {role.tag}
                </span>
                <h3 className="font-display text-lg font-bold text-[#0F172A]">{role.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{role.desc}</p>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>
    </div>
  );
};
