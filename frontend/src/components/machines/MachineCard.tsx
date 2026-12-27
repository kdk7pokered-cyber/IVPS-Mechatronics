import React from 'react';
import {
  Heart, Scale, MapPin, Calendar, Clock, ArrowUpRight, ShieldCheck, Lock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { MachineCardData } from '../../types';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';

interface MachineCardProps {
  machine: MachineCardData;
  onSelect: (id: number) => void;
}

export const MachineCard: React.FC<MachineCardProps> = ({ machine, onSelect }) => {
  const { isSaved, toggleWishlist } = useWishlist();
  const { isCompared, addToCompare } = useCompare();

  const saved = isSaved(machine.id);
  const compared = isCompared(machine.id);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const getConditionColor = (cond: string) => {
    switch (cond) {
      case 'Brand New':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Excellent':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
      case 'Very Good':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'Good':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      default:
        return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
    }
  };

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="group industrial-card rounded-2xl overflow-hidden flex flex-col relative"
    >
      {/* Top subtle metallic highlight */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20" />

      {/* Image Container */}
      <div
        onClick={() => onSelect(machine.id)}
        className="relative h-52 w-full overflow-hidden bg-slate-950 cursor-pointer"
      >
        <img
          src={
            machine.primary_image ||
            'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'
          }
          alt={machine.title}
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080d18] via-slate-950/25 to-transparent opacity-90" />

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {machine.listing_type === 'new' ? (
            <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20">
              NEW
            </span>
          ) : (
            <span
              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border backdrop-blur-md ${getConditionColor(
                machine.condition
              )}`}
            >
              {machine.condition}
            </span>
          )}

          {machine.is_featured && (
            <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20">
              Featured
            </span>
          )}
        </div>

        {/* Wishlist & Compare Quick Actions */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={(e) => {
              e.stopPropagation();
              addToCompare(machine);
            }}
            title={compared ? 'Remove from compare' : 'Add to compare'}
            className={`p-2 rounded-xl backdrop-blur-md border transition ${
              compared
                ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/30'
                : 'bg-slate-950/75 text-slate-300 border-white/10 hover:text-white hover:border-amber-400/50'
            }`}
          >
            <Scale className="w-4 h-4" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(machine.id);
            }}
            title={saved ? 'Remove from wishlist' : 'Save machine'}
            className={`p-2 rounded-xl backdrop-blur-md border transition ${
              saved
                ? 'bg-rose-500 text-white border-rose-300 shadow-lg shadow-rose-500/30'
                : 'bg-slate-950/75 text-slate-300 border-white/10 hover:text-rose-400 hover:border-rose-400/50'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
          </motion.button>
        </div>

        {/* Category & Location Footer on Image */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-slate-300 z-10">
          <span className="px-2.5 py-0.5 rounded-md bg-slate-950/85 border border-white/10 backdrop-blur-md text-amber-300 font-semibold truncate max-w-[155px]">
            {machine.category}
          </span>
          <span className="flex items-center gap-1 text-slate-300 bg-slate-950/75 px-2 py-0.5 rounded-md backdrop-blur-sm">
            <MapPin className="w-3 h-3 text-amber-400" />
            {machine.city}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Broker attribution badge */}
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-slate-500">Broker:</span>
              <span className="text-slate-200 font-semibold truncate">{machine.broker_name}</span>
              {machine.broker_verified && (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-[10px] text-amber-300 font-mono font-semibold flex-shrink-0">
              <Lock className="w-2.5 h-2.5" />
              <span>₹{machine.contact_unlock_fee || 99}</span>
            </div>
          </div>

          {/* Machine Title */}
          <h3
            onClick={() => onSelect(machine.id)}
            className="font-display text-base font-bold text-white group-hover:text-amber-300 transition-colors cursor-pointer line-clamp-2 leading-snug"
          >
            {machine.title}
          </h3>

          {/* Key Specs Row */}
          <div className="grid grid-cols-2 gap-2 mt-3.5 py-2.5 border-y border-slate-800/80 text-xs text-slate-400 font-mono">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-400/80" />
              <span>
                Yr <strong className="text-slate-100">{machine.year}</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400/80" />
              <span>
                {machine.listing_type === 'new' ? (
                  <strong className="text-emerald-400">0 hrs (New)</strong>
                ) : (
                  <>
                    <strong className="text-slate-100">{machine.usage_hours.toLocaleString()}</strong> hrs
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-4 pt-1 flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <span>Asking Price</span>
              {machine.negotiable && (
                <span className="text-[10px] text-amber-400 font-semibold">• Neg.</span>
              )}
            </div>
            <div className="font-mono text-lg font-extrabold text-amber-400 tracking-tight">
              {formatPrice(machine.price)}
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(machine.id)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800/90 group-hover:bg-amber-500 group-hover:text-slate-950 text-slate-100 text-xs font-bold transition-colors border border-slate-700/80 group-hover:border-amber-400"
          >
            <span>Inspect</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
