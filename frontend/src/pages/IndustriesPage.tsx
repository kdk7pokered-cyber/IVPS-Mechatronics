import React from 'react';
import {
  Cpu, Truck, Flame, Zap, Activity, Wheat, Factory, ArrowRight, CheckCircle2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { BlueprintBackdrop, Reveal, StaggerGrid, StaggerItem } from '../components/motion/MotionPrimitives';

interface IndustriesPageProps {
  onNavigate: (view: string, id?: number, filterState?: any) => void;
}

const INDUSTRIES = [
  {
    name: 'Aerospace & Precision CNC Machining',
    categoryFilter: 'CNC Machines',
    icon: <Cpu className="w-6 h-6 text-sky-300" />,
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80',
    description: 'High-speed 3-axis, 5-axis universal milling centers and 9-axis multi-tasking turning systems engineered for tight-tolerance aerospace, defense, and medical tooling.',
    equipment: ['Haas VF-2 VMC', 'Mazak Integrex i-200H ST', 'DMG Mori DMU 50 5-Axis']
  },
  {
    name: 'Automotive & Tier-1 Component Plants',
    categoryFilter: 'Lathe Machines',
    icon: <Factory className="w-6 h-6 text-sky-300" />,
    image: 'https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?auto=format&fit=crop&w=900&q=80',
    description: 'Box-guideway sub-spindle turning centers, robotic MIG/MAG welding cells, and radial drilling units built for continuous high-volume production lines.',
    equipment: ['Doosan Puma 2600SY II', 'Lincoln Robotic Welding Cell', 'Radial Drilling Systems']
  },
  {
    name: 'Sheet Metal & Fiber Laser Fabrication',
    categoryFilter: 'Manufacturing Equipment',
    icon: <Flame className="w-6 h-6 text-sky-300" />,
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80',
    description: 'High-wattage fiber laser cutting systems with dual exchange shuttle tables for rapid mild steel, stainless steel, and alloy fabrication.',
    equipment: ['Bodor 6kW Fiber Laser', 'Automated Welding Cells']
  },
  {
    name: 'Hydraulic Forming & Heavy Stamping',
    categoryFilter: 'Hydraulic Machines',
    icon: <Activity className="w-6 h-6 text-emerald-300" />,
    image: 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=900&q=80',
    description: '4-pillar deep drawing hydraulic presses with proportional valve controls and die cushions for stainless steel forming and industrial stamping.',
    equipment: ['200-Ton Deep Drawing Press', 'Siemens S7 PLC Controlled Presses']
  },
  {
    name: 'Infrastructure & Earthmoving',
    categoryFilter: 'Construction Equipment',
    icon: <Truck className="w-6 h-6 text-sky-300" />,
    image: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=900&q=80',
    description: 'Crawler hydraulic excavators and heavy fleet machinery with verified undercarriage life and dealer service records for highway and mining contractors.',
    equipment: ['Caterpillar 320D L Excavator', 'Sany SY215C Track Excavator']
  },
  {
    name: 'Industrial Utilities & Power Backup',
    categoryFilter: 'Generators',
    icon: <Zap className="w-6 h-6 text-sky-300" />,
    image: 'https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&w=900&q=80',
    description: 'Acoustic silent diesel generator sets and variable speed drive (VSD) rotary screw air compressors for uninterrupted factory plant operations.',
    equipment: ['Kirloskar 250 kVA Silent DG', 'Atlas Copco GA 37+ VSD Compressor']
  },
  {
    name: 'Agricultural & Allied Mechanization',
    categoryFilter: 'Agricultural Machinery',
    icon: <Wheat className="w-6 h-6 text-emerald-300" />,
    image: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=900&q=80',
    description: 'High-torque 4WD commercial tractors and utility attachments engineered for large-scale agribusiness and industrial material handling.',
    equipment: ['John Deere 5075E 4WD', 'Heavy Front-Loader Utility Systems']
  }
];

export const IndustriesPage: React.FC<IndustriesPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-14 pb-10">
      <section className="relative pt-14 pb-16 border-b border-[#1E3356] industrial-gradient-hero overflow-hidden">
        <BlueprintBackdrop />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-5">
          <div className="max-w-4xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-mono font-bold uppercase tracking-wider">
              <Factory className="w-3.5 h-3.5" />
              Industries We Serve
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-black text-white leading-tight">
              Powering Core Manufacturing & Infrastructure Verticals
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              IVPS Mechatronics serves industrial estates, tier-1 automotive suppliers, precision job shops, fabrication units, and infrastructure contractors across India.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INDUSTRIES.map((ind) => (
            <StaggerItem key={ind.name}>
              <motion.div
                whileHover={{ y: -5 }}
                className="industrial-card rounded-2xl overflow-hidden flex flex-col h-full"
              >
                <div className="relative h-44 bg-slate-900 overflow-hidden">
                  <img
                    src={ind.image}
                    alt={ind.name}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/85 via-[#060D1A]/20 to-transparent" />
                  <div className="absolute bottom-3 left-4 flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#0B1528]/90 border border-sky-400/35 flex items-center justify-center">
                      {ind.icon}
                    </div>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4 bg-white">
                  <div className="space-y-2.5">
                    <h2 className="font-display text-lg font-bold text-[#0F172A] leading-snug">
                      {ind.name}
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed">{ind.description}</p>

                    <div className="pt-2 space-y-1.5">
                      {ind.equipment.map((eq) => (
                        <div key={eq} className="flex items-center gap-2 text-[11px] text-slate-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{eq}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => onNavigate('products', undefined, { category: ind.categoryFilter })}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#0B1528] hover:bg-[#1D4ED8] text-white text-xs font-bold transition flex items-center justify-center gap-2"
                  >
                    <span>Explore {ind.categoryFilter}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="surface-dark-panel rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h3 className="font-display text-xl font-black text-white">
                Need Custom Plant Equipment Sourcing?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Connect with our Pune corporate desk for multi-machine line procurement across any industrial cluster.
              </p>
            </div>
            <button
              onClick={() => onNavigate('contact')}
              className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs transition shrink-0"
            >
              Contact Procurement Desk
            </button>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
