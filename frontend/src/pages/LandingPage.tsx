import React, { useState, useEffect } from 'react';
import {
  Search, ShieldCheck, Cog, Wrench,
  Cpu, Disc, Layers, Anchor, Activity, Flame, Truck, Wheat, Wind,
  Zap, Box, Settings, Sparkles, ChevronRight, Lock, ArrowRight,
  Radio, CheckCircle2, Gauge
} from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../services/api';
import { MachineCardData, CategorySummary } from '../types';
import { MachineCard } from '../components/machines/MachineCard';
import {
  AnimatedCounter,
  BlueprintBackdrop,
  EASE_INDUSTRIAL,
  Reveal,
  StaggerGrid,
  StaggerItem
} from '../components/motion/MotionPrimitives';

interface LandingPageProps {
  onNavigate: (view: string, id?: number, filterState?: any) => void;
}

const MARQUEE_ITEMS = [
  'CNC Machining Centers',
  '5-Axis Milling Systems',
  'Hydraulic Deep Drawing Presses',
  'Crawler Excavators',
  'VSD Screw Compressors',
  'Silent Diesel Generators',
  'Robotic Welding Cells',
  'Fiber Laser Cutters',
  'Encrypted Broker Contact Escrow'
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
    onNavigate('new-machines', undefined, {
      q: searchQuery,
      listing_type: selectedType || undefined,
      category: selectedCat || undefined
    });
  };

  const totalAvailableCount = categories.reduce((acc, c) => acc + (c.count || 0), 0) || 12;

  const getCategoryIcon = (iconName: string) => {
    const cls = 'w-6 h-6 text-amber-400 group-hover:scale-110 transition-transform duration-300';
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

        {/* Subtle animated scan beam */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-amber-500/[0.04] to-transparent scan-beam" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy & Actions */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_INDUSTRIAL }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-amber-500/35 text-amber-300 text-xs font-bold tracking-wide uppercase shadow-lg shadow-amber-500/10"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>India's Premier Heavy Machinery B2B Exchange</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: EASE_INDUSTRIAL }}
                className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.06]"
              >
                Find the Right Machine.{' '}
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-500 to-cyan-300">
                  Build the Future.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.16, ease: EASE_INDUSTRIAL }}
                className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0"
              >
                Discover, compare, and connect directly with certified machinery brokers, OEM dealers, and heavy equipment specialists on{' '}
                <strong className="text-white">IVPS Mechatronics</strong>.
              </motion.p>

              {/* Hero Quick Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24, ease: EASE_INDUSTRIAL }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1"
              >
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigate('new-machines')}
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-xl shadow-amber-500/25 transition flex items-center gap-2"
                >
                  <span>Browse New Machines</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigate('used-machines')}
                  className="px-6 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-white font-bold text-xs sm:text-sm shadow-lg transition"
                >
                  Browse Second-Hand
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigate('sell')}
                  className="px-5 py-3.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-amber-500/40 text-amber-400 font-bold text-xs sm:text-sm transition"
                >
                  Sell Your Machine
                </motion.button>
              </motion.div>
            </div>

            {/* Right Animated Industrial Telemetry HUD */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18, ease: EASE_INDUSTRIAL }}
              className="lg:col-span-5"
            >
              <div className="relative glass-panel rounded-3xl p-6 overflow-hidden shadow-[0_24px_70px_-15px_rgba(0,0,0,0.8)]">
                {/* Corner Blueprint Brackets */}
                <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-amber-500/50 rounded-tl" />
                <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-amber-500/50 rounded-tr" />
                <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-cyan-500/40 rounded-bl" />
                <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-cyan-500/40 rounded-br" />

                <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      Exchange Telemetry
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 font-mono text-[10px] font-bold text-amber-300">
                    INR (₹) LIVE
                  </span>
                </div>

                {/* Interlocking Animated Precision Gears & Metrics */}
                <div className="py-5 grid grid-cols-2 gap-4 items-center">
                  <div className="relative h-32 flex items-center justify-center bg-slate-950/70 rounded-2xl border border-slate-800/80 overflow-hidden">
                    <div className="absolute inset-0 blueprint-grid-fine opacity-70" />
                    <Cog className="w-16 h-16 text-amber-400/90 gear-spin -mr-3" />
                    <Settings className="w-11 h-11 text-cyan-400/80 gear-spin-reverse -ml-2 mt-7" />
                    <span className="absolute bottom-2 left-2.5 font-mono text-[9px] text-slate-400 uppercase">
                      ISO-9001 SPEC
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80">
                      <div className="text-[10px] font-mono text-slate-400 uppercase">Active Listings</div>
                      <div className="font-mono text-2xl font-black text-white mt-0.5">
                        <AnimatedCounter value={totalAvailableCount} suffix="+" />
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80">
                      <div className="text-[10px] font-mono text-slate-400 uppercase">Contact Escrow</div>
                      <div className="font-mono text-lg font-black text-amber-400 mt-0.5 flex items-center gap-1.5">
                        <Lock className="w-4 h-4" />
                        <span>From ₹99</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Mini Feed */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>VERIFIED INDUSTRIAL FEED</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> OTP + OAuth2
                    </span>
                  </div>
                  {(recentMachines.slice(0, 2)).map((rm) => (
                    <motion.div
                      key={rm.id}
                      whileHover={{ x: 4 }}
                      onClick={() => onNavigate('machine-detail', rm.id)}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-950/75 hover:bg-slate-900 border border-slate-800/80 hover:border-amber-500/40 cursor-pointer transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={rm.primary_image || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=120&q=80'}
                          alt={rm.title}
                          className="w-9 h-9 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{rm.title}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {rm.city} • {rm.year}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-extrabold text-amber-400 shrink-0">
                        ₹{(rm.price / 100000).toFixed(1)}L
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Prominent Floating Search Dock */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: EASE_INDUSTRIAL }}
            className="mt-12 glass-panel p-4 sm:p-6 rounded-3xl shadow-2xl"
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
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  className="px-8 py-3.5 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm rounded-2xl shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>Search Equipment</span>
                </motion.button>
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
                  onClick={() => onNavigate('new-machines', undefined, { min_year: 2020 })}
                  className="bg-slate-950/90 border border-slate-800 hover:border-amber-500/40 rounded-xl px-3 py-2.5 text-slate-300 hover:text-amber-300 text-left transition font-medium"
                >
                  Year: 2020 & Newer →
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('new-machines', undefined, { location: 'Pune' })}
                  className="bg-slate-950/90 border border-slate-800 hover:border-amber-500/40 rounded-xl px-3 py-2.5 text-slate-300 hover:text-amber-300 text-left transition font-medium"
                >
                  Hub: Pune & Maharashtra →
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </section>

      {/* MARKET PULSE MARQUEE */}
      <div className="!mt-0 border-b border-slate-800/80 bg-[#080d17] py-3.5 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 text-xs font-mono text-slate-400 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span className="hover:text-amber-300 transition-colors">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. MAIN CATEGORIES GRID (14 Categories) */}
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
              onClick={() => onNavigate('new-machines')}
              className="mt-4 md:mt-0 text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 group"
            >
              <span>View All Machinery</span>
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
                <motion.div
                  whileHover={{ y: -5, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onNavigate('new-machines', undefined, { category: cat.name })}
                  className="group industrial-card rounded-2xl p-4 cursor-pointer flex flex-col items-center text-center justify-between h-full"
                >
                  <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 group-hover:border-amber-500/50 flex items-center justify-center mb-3 transition">
                    {getCategoryIcon(cat.icon)}
                  </div>
                  <h3 className="text-xs font-bold text-slate-200 group-hover:text-amber-300 transition leading-tight line-clamp-2">
                    {cat.name}
                  </h3>
                  <div className="mt-2.5 text-[10px] font-mono font-semibold text-slate-400 px-2.5 py-0.5 rounded-full bg-slate-950 border border-slate-800 group-hover:border-amber-500/30">
                    {cat.count} Units
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </section>

      {/* 3. FEATURED NEW MACHINES */}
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

      {/* 4. FEATURED SECOND-HAND MACHINES */}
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

      {/* 5. HOW IT WORKS (4-Step Animated Pipeline) */}
      <section className="relative bg-[#090e1a] border-y border-slate-800/80 py-20 overflow-hidden">
        <div className="absolute inset-0 blueprint-grid opacity-40 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-14">
              <div className="text-amber-400 font-mono font-bold text-xs uppercase tracking-widest mb-2">
                // Transparent Commerce Pipeline
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-white">
                How IVPS Mechatronics Works
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-2">
                A structured 4-step workflow ensuring machine integrity, privacy protection, and direct verified dealer connections.
              </p>
            </div>
          </Reveal>

          <div className="relative">
            {/* Animated connecting line on desktop */}
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.9, ease: EASE_INDUSTRIAL }}
              className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-px bg-gradient-to-r from-amber-500/20 via-amber-400/70 to-cyan-400/40 origin-left"
            />

            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  num: '01',
                  title: 'Search Inventory',
                  desc: 'Locate exact machine models, capacities, and build years across nationwide OEM and dealer catalogs.'
                },
                {
                  num: '02',
                  title: 'Compare Specs',
                  desc: 'Benchmark spindle power, axis travels, working hours, condition grades, and asking prices side-by-side.'
                },
                {
                  num: '03',
                  title: 'Unlock Contact',
                  desc: 'Authorize the nominal contact access fee to verify buyer intent and prevent broker spam.'
                },
                {
                  num: '04',
                  title: 'Connect Directly',
                  desc: 'Access direct mobile number, WhatsApp link, and plant address for inspections and commercial closing.'
                }
              ].map((step) => (
                <StaggerItem key={step.num}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="glass-panel p-6 rounded-2xl relative space-y-3 h-full"
                  >
                    <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono font-black flex items-center justify-center text-sm shadow-lg shadow-amber-500/10">
                      {step.num}
                    </div>
                    <h3 className="font-display font-bold text-white text-base">{step.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* 6. TRUST FEATURES & RECENTLY LISTED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <Reveal direction="right" className="space-y-6">
            <div className="text-amber-400 font-mono font-bold text-xs uppercase tracking-widest">
              // Industrial Grade Security & Trust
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
                  desc: 'Every broker completes email OTP or Google OpenID verification and business validation.'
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
                <motion.div
                  key={feat.title}
                  whileHover={{ x: 4 }}
                  className="flex items-start gap-3.5 p-3 rounded-2xl hover:bg-white/[0.02] transition"
                >
                  <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 mt-0.5 shrink-0">
                    {feat.icon}
                  </div>
                  <div>
                    <h4 className="font-display text-sm font-bold text-white">{feat.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{feat.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </Reveal>

          <Reveal direction="left">
            <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5 relative overflow-hidden">
              <div className="absolute -right-12 -bottom-12 w-52 h-52 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                <h3 className="font-display text-lg font-bold text-white">
                  Recently Listed Machinery
                </h3>
                <span className="text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                  LIVE CATALOG
                </span>
              </div>

              <div className="space-y-3.5">
                {recentMachines.slice(0, 3).map((rm) => (
                  <motion.div
                    key={rm.id}
                    whileHover={{ x: 5 }}
                    onClick={() => onNavigate('machine-detail', rm.id)}
                    className="flex items-center gap-4 p-3 rounded-2xl bg-slate-950/70 hover:bg-slate-950 border border-slate-800/80 hover:border-amber-500/40 cursor-pointer transition group"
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
                  </motion.div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. BOTTOM BROKER CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative rounded-3xl bg-gradient-to-r from-[#0e1525] via-[#101829] to-amber-950/40 border border-amber-500/30 p-8 sm:p-12 overflow-hidden shadow-2xl">
            <div className="absolute inset-0 blueprint-grid opacity-40 pointer-events-none" />
            <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden md:flex items-center justify-center opacity-20 pointer-events-none">
              <Cog className="w-56 h-56 text-amber-400 gear-spin" />
            </div>

            <div className="relative z-10 max-w-2xl space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-wider border border-amber-500/30">
                For Certified Machinery Brokers
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-white leading-tight">
                Ready to List & Monetize Industrial Machinery?
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                Publish equipment on IVPS Mechatronics today. Connect with enterprise procurement teams, tier-1 machine shops, and manufacturing plants across India.
              </p>
              <div className="pt-2">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigate('sell')}
                  className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/30 transition inline-flex items-center gap-2"
                >
                  <span>List a Machine Now</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
