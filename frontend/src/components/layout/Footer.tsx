import React from 'react';
import { Cog, ShieldCheck, Mail, Phone, MapPin, Lock, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface FooterProps {
  onNavigate: (view: string, id?: number, filterState?: any) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="relative bg-[#060D1A] border-t border-[#1E3356] text-slate-300 text-sm mt-16 pb-24 lg:pb-10 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent" />
      <div className="absolute inset-0 blueprint-grid opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-sky-400/35 flex items-center justify-center">
                <Cog className="w-5 h-5 text-sky-400 gear-spin" />
              </div>
              <div>
                <div className="font-display text-lg font-black tracking-wider text-white">
                  IVPS MECHATRONICS
                </div>
                <div className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-semibold">
                  Industrial Heavy Machinery Exchange
                </div>
              </div>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-md">
              IVPS Mechatronics is India’s specialized B2B platform engineered for high-precision industrial machinery, heavy manufacturing equipment, CNC systems, and construction machinery.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-300 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Broker Network
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/25 text-sky-300 font-semibold">
                <Lock className="w-3.5 h-3.5" />
                Encrypted Contact Escrow
              </span>
            </div>
          </div>

          {/* Col 2: Company & Pages */}
          <div>
            <h4 className="font-display text-white text-xs font-bold uppercase tracking-wider mb-4 border-l-2 border-[#2563EB] pl-2.5">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs">
              {[
                { label: 'Home', view: 'landing' },
                { label: 'About Us', view: 'about' },
                { label: 'Services', view: 'services' },
                { label: 'Industries We Serve', view: 'industries' },
                { label: 'Projects / Portfolio', view: 'projects' },
                { label: 'Contact Us', view: 'contact' }
              ].map((link) => (
                <li key={link.view}>
                  <motion.button
                    whileHover={{ x: 3 }}
                    onClick={() => onNavigate(link.view)}
                    className="flex items-center gap-1 text-slate-300 hover:text-sky-300 transition"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </motion.button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Marketplace */}
          <div>
            <h4 className="font-display text-white text-xs font-bold uppercase tracking-wider mb-4 border-l-2 border-[#2563EB] pl-2.5">
              Machinery
            </h4>
            <ul className="space-y-2.5 text-xs">
              {[
                { label: 'All Products', view: 'products' },
                { label: 'New OEM Machines', view: 'new-machines' },
                { label: 'Second-Hand Machines', view: 'used-machines' },
                { label: 'Compare Matrix', view: 'compare' },
                { label: 'List Your Machine', view: 'sell', highlight: true }
              ].map((link) => (
                <li key={link.view}>
                  <button
                    onClick={() => onNavigate(link.view)}
                    className={`transition text-left ${
                      link.highlight ? 'text-sky-300 font-bold hover:text-sky-200' : 'text-slate-300 hover:text-sky-300'
                    }`}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Corporate Office */}
          <div>
            <h4 className="font-display text-white text-xs font-bold uppercase tracking-wider mb-4 border-l-2 border-[#2563EB] pl-2.5">
              Corporate Desk
            </h4>
            <ul className="space-y-3 text-xs text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>IVPS Mechatronics Towers, Bhosari MIDC, Pune, MH 411026</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                <span className="font-mono">+91 20 4589 7700</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                <a href="mailto:contact@ivpsmechatronics.com" className="hover:text-sky-300 transition">
                  contact@ivpsmechatronics.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#1E3356] mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} IVPS Mechatronics Private Limited. All rights reserved.</p>
          <div className="flex items-center gap-5 font-mono text-[11px]">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Exchange • INR (₹)
            </span>
            <button onClick={() => onNavigate('contact')} className="hover:text-white transition">
              Corporate Desk
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
