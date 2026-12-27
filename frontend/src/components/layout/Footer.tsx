import React from 'react';
import { Cog, ShieldCheck, Mail, Phone, MapPin, Lock, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface FooterProps {
  onNavigate: (view: string, id?: number, filterState?: any) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="relative bg-[#05080e] border-t border-slate-800/80 text-slate-400 text-sm mt-24 pb-24 lg:pb-10 overflow-hidden">
      {/* Subtle Top Luminous Accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
      <div className="absolute inset-0 blueprint-grid opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center relative">
                <Cog className="w-6 h-6 text-amber-400 gear-spin" />
              </div>
              <div>
                <div className="font-display text-xl font-black tracking-wider text-white">
                  IVPS MECHATRONICS
                </div>
                <div className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-semibold">
                  Industrial Heavy Machinery Exchange
                </div>
              </div>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-md">
              IVPS Mechatronics is India’s specialized B2B marketplace engineered for high-precision industrial machinery, heavy manufacturing equipment, CNC systems, and construction machinery. Connecting verified OEMs, certified brokers, and industrial facilities nationwide.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Broker Network
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 font-semibold">
                <Lock className="w-3.5 h-3.5" />
                Encrypted Contact Escrow
              </span>
            </div>
          </div>

          {/* Col 2: Marketplace */}
          <div>
            <h4 className="font-display text-white text-xs font-bold uppercase tracking-wider mb-4 border-l-2 border-amber-500 pl-2.5">
              Marketplace
            </h4>
            <ul className="space-y-2.5 text-xs">
              {[
                { label: 'New Industrial Machines', view: 'new-machines' },
                { label: 'Second-Hand Machines', view: 'used-machines' },
                { label: 'Compare Machinery', view: 'compare' },
                { label: 'List Your Machine', view: 'sell', highlight: true }
              ].map((link) => (
                <li key={link.view}>
                  <motion.button
                    whileHover={{ x: 3 }}
                    onClick={() => onNavigate(link.view)}
                    className={`flex items-center gap-1 transition ${
                      link.highlight
                        ? 'text-amber-400 hover:text-amber-300 font-bold'
                        : 'hover:text-amber-400'
                    }`}
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </motion.button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Industrial Categories */}
          <div>
            <h4 className="font-display text-white text-xs font-bold uppercase tracking-wider mb-4 border-l-2 border-amber-500 pl-2.5">
              Key Categories
            </h4>
            <ul className="space-y-2.5 text-xs">
              {[
                { label: 'CNC Machining Centers', cat: 'CNC Machines' },
                { label: 'Heavy Duty Lathes', cat: 'Lathe Machines' },
                { label: 'Hydraulic Presses', cat: 'Hydraulic Machines' },
                { label: 'Construction Excavators', cat: 'Construction Equipment' },
                { label: 'Screw Compressors', cat: 'Industrial Compressors' },
                { label: 'Silent Diesel Generators', cat: 'Generators' }
              ].map((c) => (
                <li key={c.cat}>
                  <button
                    onClick={() => onNavigate('new-machines', undefined, { category: c.cat })}
                    className="hover:text-amber-400 transition text-left"
                  >
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Corporate Office & Support */}
          <div>
            <h4 className="font-display text-white text-xs font-bold uppercase tracking-wider mb-4 border-l-2 border-amber-500 pl-2.5">
              Corporate Desk
            </h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>IVPS Mechatronics Towers, Bhosari MIDC, Pune, MH 411026</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-mono">+91 20 4589 7700</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>contact@ivpsmechatronics.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/80 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} IVPS Mechatronics Private Limited. All rights reserved.</p>
          <div className="flex items-center gap-5 font-mono text-[11px]">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Platform Online • INR (₹)
            </span>
            <span className="text-slate-600">|</span>
            <span className="hover:text-slate-300 cursor-pointer transition">Privacy Policy</span>
            <span className="hover:text-slate-300 cursor-pointer transition">Contact Access Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
