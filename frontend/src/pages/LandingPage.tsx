import React, { useState, useEffect } from 'react';
import {
  Search, ShieldCheck, Cog, Wrench,
  Cpu, Disc, Layers, Anchor, Activity, Flame, Truck, Wheat, Wind,
  Zap, Box, Settings, Sparkles, ChevronRight, Lock, Unlock, ArrowRight,
  Radio, Gauge, Phone, MessageCircle, Factory, Building2
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../services/api';
import { MachineCardData, CategorySummary } from '../types';
import { MachineCard } from '../components/machines/MachineCard';
import {
  AnimatedCounter,
  BlueprintBackdrop,
  EASE_INDUSTRIAL,
  MagneticButton,
  Reveal,
  SpotlightTiltCard,
  StaggerGrid,
  StaggerItem
} from '../components/motion/MotionPrimitives';

interface LandingPageProps {
  onNavigate: (view: string, id?: number, filterState?: any) => void;
}

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Search Inventory',
    desc: 'Filter verified OEM and pre-owned machines by tonnage, spindle RPM, operating hours, and location across India.',
    previewTitle: 'Precision Catalog Filtering',
    previewDetail: 'Real-time search across 14 industrial categories with verified specifications and ₹ INR pricing.'
  },
  {
    num: '02',
    title: 'Compare Specs',
    desc: 'Benchmark up to 4 machines side-by-side on power ratings, usage hours, condition grades, and asking price.',
    previewTitle: 'Side-by-Side Technical Matrix',
    previewDetail: 'Spot specification differences immediately before scheduling physical plant inspections.'
  },
  {
    num: '03',
    title: 'Unlock Contact',
    desc: 'Authorize the nominal ₹99 contact access fee to verify buyer intent and decrypt direct broker lines.',
    previewTitle: 'Interactive Escrow Preview',
    previewDetail: 'Private mobile numbers and WhatsApp lines stay masked until authorization.'
  },
  {
    num: '04',
    title: 'Connect Directly',
    desc: 'Call or WhatsApp the certified broker directly and inspect the machine at the listed MIDC/industrial plant.',
    previewTitle: 'Direct Plant Inspection',
    previewDetail: 'One-click Call Broker, WhatsApp, and verified workshop address with zero middlemen.'
  }
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [featuredNew, setFeaturedNew] = useState<MachineCardData[]>([]);
  const [featuredUsed, setFeaturedUsed] = useState<MachineCardData[]>([]);
  const [recentMachines, setRecentMachines] = useState<MachineCardData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedCat, setSelectedCat] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const [activeSpotlightIdx, setActiveSpotlightIdx] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState(2);
  const [demoUnlocked, setDemoUnlocked] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [catsRes, newRes, usedRes, recentRes] = await Promise.all([
          api.getCategoriesSummary(),
          api.listMachines({ listing_type: 'new', page_size: 4 }),
          api.listMachines({ listing_type: 'second_hand', page_size: 4 }),
          api.listMachines({ sort_by: 'newest', page_size: 4 })
        ]);
        setCategories(catsRes);
        setFeaturedNew(newRes.items);
        setFeaturedUsed(usedRes.items);
        setRecentMachines(recentRes.items);
      } catch (err) {
        console.error('Error fetching landing page data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('products', undefined, {
      q: searchQuery,
      listing_type: selectedType || undefined,
      category: selectedCat || undefined
    });
  };

  const totalAvailableCount = categories.reduce((acc, c) => acc + (c.count || 0), 0) || 12;
  const heroShowcaseMachines = recentMachines.length > 0 ? recentMachines.slice(0, 4) : [];
  const activeMachine = heroShowcaseMachines[activeSpotlightIdx] || null;

  const getCategoryIcon = (iconName: string) => {
    const cls = 'w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform duration-300';
    switch (iconName) {
      case 'Cpu': return <Cpu className={cls} />;
      case 'Disc': return <Disc className={cls} />;
      case 'Layers': return <Layers className={cls} />;
      case 'Anchor': return <Anchor className={cls} />;
      case 'Activity': return <Activity className={cls} />;
      case 'Flame': return <Flame className={cls} />;
      case 'Truck': return <Truck className={cls} />;
      case 'Wheat': return <Wheat className={cls} />;
      case 'Wind': return <Wind className={cls} />;
      case 'Zap': return <Zap className={cls} />;
      case 'Box': return <Box className={cls} />;
      case 'Cog': return <Cog className={cls} />;
      default: return <Settings className={cls} />;
    }
  };

  return (
    <div className="space-y-24 pb-12">
      {/* 1. HERO SECTION */}
      <section className="relative pt-10 pb-20 lg:pt-14 lg:pb-24 overflow-hidden industrial-gradient-hero border-b border-slate-800/80">
        <BlueprintBackdrop />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-amber-500/35 text-amber-300 text-xs font-bold tracking-wide uppercase"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>IVPS Mechatronics • Bhosari MIDC, Pune</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: EASE_INDUSTRIAL }}
                className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.06]"
              >
                Find the Right Machine.{' '}
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-500 to-amber-200">
                  Build the Future.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16, ease: EASE_INDUSTRIAL }}
                className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0"
              >
                India’s B2B industrial machinery marketplace connecting manufacturing plants with verified OEM dealers, certified brokers, and standardized technical dossiers.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22, ease: EASE_INDUSTRIAL }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1"
              >
                <MagneticButton
                  onClick={() => onNavigate('products')}
                  className="px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl shadow-amber-500/20 transition flex items-center gap-2"
                >
                  <span>Explore Products</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
                <MagneticButton
                  onClick={() => onNavigate('services')}
                  className="px-6 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-white font-bold text-xs sm:text-sm transition"
                >
                  Our Services
                </MagneticButton>
                <MagneticButton
                  onClick={() => onNavigate('contact')}
                  className="px-5 py-3.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-amber-500/40 text-amber-400 font-bold text-xs sm:text-sm transition"
                >
                  Contact Us
                </MagneticButton>
              </motion.div>
            </div>

            {/* Right Interactive Live Machinery Inspector */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: EASE_INDUSTRIAL }}
              className="lg:col-span-5"
            >
              <SpotlightTiltCard tiltMax={3} className="titanium-panel rounded-3xl p-5 sm:p-6 overflow-hidden">
                <div className="flex items-center justify-between pb-3.5 border-b border-slate-800/80 relative z-20">
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      Interactive Unit Inspector
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 font-mono text-[10px] font-bold text-amber-300">
                    <AnimatedCounter value={totalAvailableCount} suffix=" UNITS" />
                  </span>
                </div>

                {heroShowcaseMachines.length > 0 && (
                  <div className="flex items-center gap-1.5 py-3 overflow-x-auto relative z-20">
                    {heroShowcaseMachines.map((m, idx) => {
                      const active = idx === activeSpotlightIdx;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setActiveSpotlightIdx(idx)}
                          className={`relative px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-bold whitespace-nowrap transition ${
                            active ? 'text-slate-950' : 'text-slate-400 hover:text-white bg-slate-950/70 border border-slate-800'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="heroUnitTab"
                              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                              className="absolute inset-0 rounded-lg bg-amber-400"
                            />
                          )}
                          <span className="relative z-10">{m.manufacturer.split(' ')[0]}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="relative z-20">
                  <AnimatePresence mode="wait">
                    {activeMachine ? (
                      <motion.div
                        key={activeMachine.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-4"
                      >
                        <div className="relative h-40 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800/80">
                          <img
                            src={activeMachine.primary_image || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'}
                            alt={activeMachine.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                          <div className="absolute top-2.5 left-2.5">
                            <span className="px-2 py-0.5 rounded bg-slate-950/85 border border-white/10 font-mono text-[10px] text-amber-300 font-bold">
                              {activeMachine.category}
                            </span>
                          </div>
                          <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">{activeMachine.title}</div>
                              <div className="text-[10px] font-mono text-slate-300">
                                {activeMachine.city}, {activeMachine.state} • {activeMachine.year}
                              </div>
                            </div>
                            <span className="font-mono text-sm font-black text-amber-400 shrink-0">
                              ₹{(activeMachine.price / 100000).toFixed(1)}L
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1.5">
                            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                              <span>CONDITION</span>
                              <span className="text-emerald-400 font-bold">{activeMachine.condition}</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{
                                  width:
                                    activeMachine.condition === 'Brand New'
                                      ? '100%'
                                      : activeMachine.condition === 'Excellent'
                                      ? '90%'
                                      : '78%'
                                }}
                                transition={{ duration: 0.6, ease: EASE_INDUSTRIAL }}
                                className="h-full bg-emerald-400 rounded-full"
                              />
                            </div>
                          </div>

                          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1.5">
                            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                              <span>ESCROW FEE</span>
                              <span className="text-amber-400 font-bold">₹{activeMachine.contact_unlock_fee || 99}</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: '85%' }}
                                transition={{ duration: 0.6, ease: EASE_INDUSTRIAL }}
                                className="h-full bg-amber-400 rounded-full"
                              />
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onNavigate('machine-detail', activeMachine.id)}
                          className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-amber-500 hover:text-slate-950 border border-slate-700 hover:border-amber-400 text-xs font-bold text-white transition flex items-center justify-center gap-1.5"
                        >
                          <span>Inspect Full Technical Dossier</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </motion.div>
                    ) : (
                      <div className="h-56 flex items-center justify-center">
                        <Cog className="w-12 h-12 text-amber-400 gear-spin" />
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </SpotlightTiltCard>
            </motion.div>
          </div>

          {/* Search Dock */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28, ease: EASE_INDUSTRIAL }}
            className="mt-12 titanium-panel p-4 sm:p-6 rounded-3xl"
          >
            <form onSubmit={handleHeroSearch} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-amber-400/80 absolute left-4 top-3.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search machines, models, OEMs (e.g. Haas VF-2, Mazak, Cat 320D, Atlas Copco)..."
                    className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-white placeholder-slate-500 focus:outline-none transition"
                  />
                </div>
                <MagneticButton
                  type="submit"
                  className="px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm rounded-2xl shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>Search Equipment</span>
                </MagneticButton>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-xs">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-300 focus:outline-none focus:border-amber-500"
                >
                  <option value="">All Segments (New & Used)</option>
                  <option value="new">New Machines</option>
                  <option value="second_hand">Second-Hand</option>
                </select>

                <select
                  value={selectedCat}
                  onChange={(e) => setSelectedCat(e.target.value)}
                  className="bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-300 focus:outline-none focus:border-amber-500"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.count})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => onNavigate('products', undefined, { min_year: 2020 })}
                  className="bg-slate-950/90 border border-slate-800 hover:border-amber-500/40 rounded-xl px-3 py-2.5 text-slate-300 hover:text-amber-300 text-left transition font-medium"
                >
                  Year: 2020 & Newer →
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('products', undefined, { location: 'Pune' })}
                  className="bg-slate-950/90 border border-slate-800 hover:border-amber-500/40 rounded-xl px-3 py-2.5 text-slate-300 hover:text-amber-300 text-left transition font-medium"
                >
                  Hub: Pune & Maharashtra →
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </section>

      {/* 2. COMPANY INTRODUCTION & SERVICES OVERVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="titanium-panel rounded-3xl p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
                <Building2 className="w-4 h-4" />
                <span>About IVPS Mechatronics</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-white leading-tight">
                Precision Industrial Sourcing & Protected Broker Commerce
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Headquartered in Bhosari MIDC, Pune, IVPS Mechatronics streamlines heavy machinery procurement across India—combining standardized engineering specifications, verified dealer portfolios, and encrypted broker contact protection.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  onClick={() => onNavigate('about')}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition"
                >
                  About Company →
                </button>
                <button
                  onClick={() => onNavigate('industries')}
                  className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/40 text-slate-200 text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Factory className="w-3.5 h-3.5 text-amber-400" />
                  <span>Industries We Serve</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                { label: 'Industrial Categories', val: '14' },
                { label: 'Contact Escrow', val: '₹99+' },
                { label: 'Verified Roles', val: '3-Tier' },
                { label: 'Currency Standard', val: '₹ INR' }
              ].map((kpi) => (
                <div key={kpi.label} className="p-4 rounded-2xl bg-slate-950/85 border border-slate-800/80">
                  <div className="font-mono text-xl font-black text-amber-400">{kpi.val}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{kpi.label}</div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3. CATEGORIES GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
            <div>
              <div className="text-amber-400 font-mono font-bold text-xs uppercase tracking-widest mb-1.5">
                // Industrial Classifications
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-white">
                Explore Machinery by Category
              </h2>
            </div>
            <button
              onClick={() => onNavigate('products')}
              className="mt-4 md:mt-0 text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 group"
            >
              <span>View All Products</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </Reveal>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
            {Array.from({ length: 14 }).map((_, i) => (
              <div key={i} className="h-32 rounded-2xl bg-slate-900/80 border border-slate-800 shimmer-surface" />
            ))}
          </div>
        ) : (
          <StaggerGrid
            staggerDelay={0.03}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4"
          >
            {categories.map((cat) => (
              <StaggerItem key={cat.name}>
                <SpotlightTiltCard
                  tiltMax={6}
                  onClick={() => onNavigate('products', undefined, { category: cat.name })}
                  className="industrial-card rounded-2xl p-4 cursor-pointer flex flex-col items-center text-center justify-between h-full"
                >
                  <div className="w-11 h-11 rounded-xl bg-slate-950 border border-slate-800 group-hover:border-amber-500/50 flex items-center justify-center mb-3 transition relative z-20">
                    {getCategoryIcon(cat.icon)}
                  </div>
                  <h3 className="text-xs font-bold text-slate-200 group-hover:text-amber-300 transition leading-tight line-clamp-2 relative z-20">
                    {cat.name}
                  </h3>
                  <div className="mt-2.5 text-[10px] font-mono font-semibold text-slate-400 px-2.5 py-0.5 rounded-full bg-slate-950 border border-slate-800 relative z-20">
                    {cat.count} Units
                  </div>
                </SpotlightTiltCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </section>

      {/* 4. FEATURED NEW MACHINES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="text-emerald-400 font-mono font-bold text-xs uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Direct from OEMs & Authorized Dealers
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-white">
                Featured New Machines
              </h2>
            </div>
            <button
              onClick={() => onNavigate('new-machines')}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 group"
            >
              <span>Browse All New</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </Reveal>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="h-88 rounded-2xl bg-slate-900 border border-slate-800 shimmer-surface" />
            ))}
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredNew.map((m) => (
              <StaggerItem key={m.id}>
                <MachineCard machine={m} onSelect={(id) => onNavigate('machine-detail', id)} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </section>

      {/* 5. FEATURED SECOND-HAND MACHINES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="text-amber-400 font-mono font-bold text-xs uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                Inspected Pre-Owned Equipment
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-white">
                Featured Second-Hand Machines
              </h2>
            </div>
            <button
              onClick={() => onNavigate('used-machines')}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 group"
            >
              <span>Browse All Used</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </Reveal>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="h-88 rounded-2xl bg-slate-900 border border-slate-800 shimmer-surface" />
            ))}
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredUsed.map((m) => (
              <StaggerItem key={m.id}>
                <MachineCard machine={m} onSelect={(id) => onNavigate('machine-detail', id)} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </section>

      {/* 6. INTERACTIVE 4-STEP WORKFLOW SIMULATOR */}
      <section className="relative bg-[#080d18] border-y border-slate-800/80 py-20 overflow-hidden">
        <div className="absolute inset-0 blueprint-grid opacity-40 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto">
              <div className="text-amber-400 font-mono font-bold text-xs uppercase tracking-widest mb-2">
                // Interactive Commerce Pipeline
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-white">
                How IVPS Mechatronics Works
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-2">
                Select any step below to see how encrypted contact protection works.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORKFLOW_STEPS.map((step, idx) => {
              const active = idx === activeStepIdx;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStepIdx(idx)}
                  className={`relative text-left p-6 rounded-2xl border transition ${
                    active
                      ? 'bg-slate-900/95 border-amber-500/60 shadow-xl shadow-amber-500/10'
                      : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeWorkflowStep"
                      className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-amber-400"
                    />
                  )}
                  <div
                    className={`w-10 h-10 rounded-xl font-mono font-black flex items-center justify-center text-sm mb-3 ${
                      active
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-amber-500/10 border border-amber-500/30 text-amber-300'
                    }`}
                  >
                    {step.num}
                  </div>
                  <h3 className="font-display font-bold text-white text-base">{step.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1.5">{step.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="titanium-panel rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2">
              <div className="text-[11px] font-mono text-amber-400 uppercase font-bold">
                Step {WORKFLOW_STEPS[activeStepIdx].num} Spotlight
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-black text-white">
                {WORKFLOW_STEPS[activeStepIdx].previewTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {WORKFLOW_STEPS[activeStepIdx].previewDetail}
              </p>
            </div>

            <div className="lg:col-span-5 bg-slate-950/90 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">
                  Escrow Simulation
                </span>
                <button
                  type="button"
                  onClick={() => setDemoUnlocked(!demoUnlocked)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition ${
                    demoUnlocked
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {demoUnlocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                  <span>{demoUnlocked ? 'Click to Lock' : 'Click to Preview Unlock'}</span>
                </button>
              </div>

              <AnimatePresence mode="wait">
                {!demoUnlocked ? (
                  <motion.div
                    key="demo-locked"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-2.5 pt-1"
                  >
                    <div className="text-xs text-slate-300">
                      Broker: <strong className="text-white">Precision Machine Tools Pvt. Ltd.</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-slate-500 flex items-center justify-between">
                      <span>+91 ••••• ••552</span>
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setDemoUnlocked(true)}
                      className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition"
                    >
                      Simulate ₹99 Contact Unlock
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="demo-unlocked"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-2.5 pt-1"
                  >
                    <div className="text-xs text-emerald-400 font-bold">✓ Verified Broker Unlocked</div>
                    <div className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 font-mono text-xs text-white">
                      +91 98201 44552 • Bhosari MIDC, Pune
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <span className="py-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center justify-center gap-1">
                        <Phone className="w-3.5 h-3.5" /> Call
                      </span>
                      <span className="py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1">
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE US + RECENT PORTFOLIO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <Reveal direction="right" className="space-y-6">
            <div className="text-amber-400 font-mono font-bold text-xs uppercase tracking-widest">
              // Why Choose IVPS Mechatronics
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white leading-tight">
              Engineered Exclusively for Heavy Machinery Commerce
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Unlike generic listing boards, IVPS Mechatronics is tailored for high capital expenditure, standardized technical specifications, and strict identity verification.
            </p>

            <div className="space-y-4 pt-2">
              {[
                {
                  icon: <ShieldCheck className="w-5 h-5" />,
                  title: 'Verified Industrial Brokers',
                  desc: 'Every broker completes email OTP or Google/Yahoo OpenID verification and business validation.'
                },
                {
                  icon: <Lock className="w-5 h-5" />,
                  title: 'Encrypted Contact Protection',
                  desc: 'Broker phone numbers and WhatsApp lines remain strictly masked on the backend until payment authorization.'
                },
                {
                  icon: <Gauge className="w-5 h-5" />,
                  title: 'Standardized Technical Dossiers',
                  desc: 'Dynamic engineering parameters: spindle speeds, hydraulic tonnages, axis travels, and motor ratings.'
                }
              ].map((feat) => (
                <div key={feat.title} className="flex items-start gap-3.5 p-3 rounded-2xl hover:bg-white/[0.025] transition">
                  <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 mt-0.5 shrink-0">
                    {feat.icon}
                  </div>
                  <div>
                    <h4 className="font-display text-sm font-bold text-white">{feat.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal direction="left">
            <div className="titanium-panel rounded-3xl p-6 sm:p-8 space-y-5 relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                <h3 className="font-display text-lg font-bold text-white">Project & Equipment Portfolio</h3>
                <button
                  onClick={() => onNavigate('projects')}
                  className="text-[11px] font-mono text-amber-400 hover:underline"
                >
                  View Portfolio →
                </button>
              </div>

              <div className="space-y-3.5">
                {recentMachines.slice(0, 3).map((rm) => (
                  <div
                    key={rm.id}
                    onClick={() => onNavigate('machine-detail', rm.id)}
                    className="flex items-center gap-4 p-3 rounded-2xl bg-slate-950/75 hover:bg-slate-950 border border-slate-800/80 hover:border-amber-500/40 cursor-pointer transition group"
                  >
                    <img
                      src={rm.primary_image || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=200&q=80'}
                      alt={rm.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-white group-hover:text-amber-300 transition truncate">
                        {rm.title}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {rm.year} • {rm.category}
                      </div>
                      <div className="font-mono text-xs font-black text-amber-400 mt-1">
                        ₹{rm.price.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. BOTTOM ENQUIRY & BROKER CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative rounded-3xl bg-gradient-to-r from-[#0e1525] via-[#101829] to-amber-950/35 border border-amber-500/30 p-8 sm:p-12 overflow-hidden shadow-2xl">
            <div className="absolute inset-0 blueprint-grid opacity-35 pointer-events-none" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-wider border border-amber-500/30">
                  Direct Industrial Support
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-black text-white leading-tight">
                  Ready to Procure or List Industrial Machinery?
                </h2>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Publish verified machinery on IVPS Mechatronics or reach our Pune corporate desk for multi-machine sourcing requirements.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <MagneticButton
                  onClick={() => onNavigate('sell')}
                  className="px-7 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/25 transition inline-flex items-center gap-2"
                >
                  <span>List a Machine</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
                <button
                  onClick={() => onNavigate('contact')}
                  className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold text-sm transition"
                >
                  Contact Us
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
