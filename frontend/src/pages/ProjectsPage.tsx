import React, { useState, useEffect } from 'react';
import { FolderKanban, MapPin, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../services/api';
import { MachineCardData } from '../types';
import { BlueprintBackdrop, StaggerGrid, StaggerItem } from '../components/motion/MotionPrimitives';

interface ProjectsPageProps {
  onNavigate: (view: string, id?: number) => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ onNavigate }) => {
  const [machines, setMachines] = useState<MachineCardData[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'new' | 'second_hand'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .listMachines({ page_size: 12, sort_by: 'newest' })
      .then((res) => setMachines(res.items))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    filterType === 'all' ? machines : machines.filter((m) => m.listing_type === filterType);

  return (
    <div className="space-y-12 pb-10">
      <section className="relative pt-14 pb-16 border-b border-[#1E3356] industrial-gradient-hero overflow-hidden">
        <BlueprintBackdrop />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-mono font-bold uppercase tracking-wider">
              <FolderKanban className="w-3.5 h-3.5" />
              Equipment Portfolio & Active Deployments
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-black text-white leading-tight">
              Verified Machinery Portfolio
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Inspect active CNC cells, hydraulic forming lines, robotic welding stations, and heavy earthmoving assets currently ready for commissioning across India.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {[
              { id: 'all' as const, label: 'All Deployments' },
              { id: 'new' as const, label: 'Factory New' },
              { id: 'second_hand' as const, label: 'Inspected Pre-Owned' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setFilterType(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                  filterType === t.id
                    ? 'bg-[#2563EB] text-white border-sky-400/50'
                    : 'bg-[#13223D] text-slate-200 border-[#23375A] hover:border-sky-400/40'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 rounded-2xl border border-slate-200 shimmer-surface" />
            ))}
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((m) => (
              <StaggerItem key={m.id}>
                <motion.div
                  whileHover={{ y: -5 }}
                  className="industrial-card rounded-2xl overflow-hidden flex flex-col h-full"
                >
                  <div
                    onClick={() => onNavigate('machine-detail', m.id)}
                    className="relative h-48 bg-slate-900 cursor-pointer overflow-hidden"
                  >
                    <img
                      src={m.primary_image || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'}
                      alt={m.title}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/85 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <span className="px-2.5 py-0.5 rounded bg-[#0B1528]/90 border border-white/15 text-[10px] font-mono font-bold text-sky-300">
                        {m.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          m.listing_type === 'new'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-sky-50 text-sky-800 border border-sky-200'
                        }`}
                      >
                        {m.listing_type === 'new' ? 'OEM NEW' : m.condition}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4 bg-white">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                        <span>{m.manufacturer}</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#1D4ED8]" />
                          {m.city}, {m.state}
                        </span>
                      </div>
                      <h2
                        onClick={() => onNavigate('machine-detail', m.id)}
                        className="font-display text-base font-bold text-[#0F172A] hover:text-[#1D4ED8] cursor-pointer transition line-clamp-2"
                      >
                        {m.title}
                      </h2>
                      <div className="flex items-center gap-2 text-xs text-slate-600 pt-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Broker: {m.broker_company || m.broker_name}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                      <div className="font-mono text-base font-black text-[#1D4ED8]">
                        ₹{m.price.toLocaleString('en-IN')}
                      </div>
                      <button
                        onClick={() => onNavigate('machine-detail', m.id)}
                        className="px-3.5 py-2 rounded-xl bg-[#0B1528] hover:bg-[#1D4ED8] text-white text-xs font-bold transition flex items-center gap-1"
                      >
                        <span>Inspect Unit</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </section>
    </div>
  );
};
