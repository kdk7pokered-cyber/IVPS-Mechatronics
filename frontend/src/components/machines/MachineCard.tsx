import React from 'react';
import {
  Heart, Scale, MapPin, Calendar, Clock, ArrowUpRight, ShieldCheck, Lock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { MachineCardData } from '../../types';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { SpotlightTiltCard } from '../motion/MotionPrimitives';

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
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Excellent':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Very Good':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Good':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      default:
        return 'bg-amber-50 text-amber-800 border-amber-300';
    }
  };

  return (
    <SpotlightTiltCard
      tiltMax={4}
      className="industrial-card rounded-2xl overflow-hidden flex flex-col h-full"
    >
      {/* Top hairline luminous accent */}
      <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#1D4ED8] via-[#0EA5E9] to-[#38BDF8] opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20" />

      {/* Image Container */}
      <div
        onClick={() => onSelect(machine.id)}
        className="relative h-52 w-full overflow-hidden bg-slate-900 cursor-pointer"
      >
        <img
          src={
            machine.primary_image ||
            'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'
          }
          alt={machine.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/85 via-[#060D1A]/15 to-transparent" />

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-20">
          {machine.listing_type === 'new' ? (
            <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg bg-emerald-600 text-white shadow-sm">
              NEW
            </span>
          ) : (
            <span
              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border backdrop-blur-md shadow-sm ${getConditionColor(
                machine.condition
              )}`}
            >
              {machine.condition}
            </span>
          )}

          {machine.is_featured && (
            <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg bg-[#0B1528]/90 text-sky-300 border border-sky-400/35 shadow-sm">
              Featured
            </span>
          )}
        </div>

        {/* Wishlist & Compare Quick Actions */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-20">
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={(e) => {
              e.stopPropagation();
              addToCompare(machine);
            }}
            title={compared ? 'Remove from compare' : 'Add to compare'}
            className={`p-2 rounded-xl backdrop-blur-md border transition shadow-sm ${
              compared
                ? 'bg-[#1D4ED8] text-white border-sky-300'
                : 'bg-[#0B1528]/75 text-slate-100 border-white/15 hover:bg-[#1D4ED8] hover:border-sky-300'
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
            className={`p-2 rounded-xl backdrop-blur-md border transition shadow-sm ${
              saved
                ? 'bg-rose-600 text-white border-rose-300'
                : 'bg-[#0B1528]/75 text-slate-100 border-white/15 hover:bg-rose-600 hover:border-rose-300'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
          </motion.button>
        </div>

        {/* Category & Location Footer on Image */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-white z-20">
          <span className="px-2.5 py-0.5 rounded-md bg-[#0B1528]/85 border border-white/15 backdrop-blur-md text-sky-300 font-semibold truncate max-w-[155px]">
            {machine.category}
          </span>
          <span className="flex items-center gap-1 text-slate-100 bg-[#0B1528]/80 px-2 py-0.5 rounded-md backdrop-blur-sm">
            <MapPin className="w-3 h-3 text-sky-400" />
            {machine.city}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between relative z-20 bg-white">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <div className="flex items-center gap-1.5 truncate">
              <span>Broker:</span>
              <span className="text-slate-800 font-semibold truncate">{machine.broker_name}</span>
              {machine.broker_verified && (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-[10px] text-blue-700 font-mono font-semibold flex-shrink-0">
              <Lock className="w-2.5 h-2.5" />
              <span>₹{machine.contact_unlock_fee || 99}</span>
            </div>
          </div>

          <h3
            onClick={() => onSelect(machine.id)}
            className="font-display text-base font-bold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors cursor-pointer line-clamp-2 leading-snug"
          >
            {machine.title}
          </h3>

          <div className="grid grid-cols-2 gap-2 mt-3.5 py-2.5 border-y border-slate-200 text-xs text-slate-600 font-mono">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>
                Yr <strong className="text-slate-900">{machine.year}</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-600" />
              <span>
                {machine.listing_type === 'new' ? (
                  <strong className="text-emerald-700">0 hrs (New)</strong>
                ) : (
                  <>
                    <strong className="text-slate-900">{machine.usage_hours.toLocaleString()}</strong> hrs
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-1 flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] text-slate-500 flex items-center gap-1">
              <span>Asking Price</span>
              {machine.negotiable && (
                <span className="text-[10px] text-sky-700 font-semibold">• Neg.</span>
              )}
            </div>
            <div className="font-mono text-lg font-extrabold text-[#1D4ED8] tracking-tight">
              {formatPrice(machine.price)}
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => onSelect(machine.id)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0B1528] group-hover:bg-[#1D4ED8] text-white text-xs font-bold transition-colors shadow-sm"
          >
            <span>Inspect</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </motion.button>
        </div>
      </div>
    </SpotlightTiltCard>
  );
};
