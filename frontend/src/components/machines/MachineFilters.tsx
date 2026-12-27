import React from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { FilterParams } from '../../types';

interface MachineFiltersProps {
  filters: FilterParams;
  categories: string[];
  onChange: (newFilters: FilterParams) => void;
  onClear: () => void;
  className?: string;
}

const CONDITIONS = ['Brand New', 'Excellent', 'Very Good', 'Good', 'Fair', 'Needs Maintenance'];

export const MachineFilters: React.FC<MachineFiltersProps> = ({
  filters,
  categories,
  onChange,
  onClear,
  className = ''
}) => {
  const handleChange = (key: keyof FilterParams, value: any) => {
    onChange({
      ...filters,
      [key]: value === '' ? undefined : value,
      page: 1
    });
  };

  const activeCount = [
    filters.q,
    filters.category,
    filters.manufacturer,
    filters.condition,
    filters.min_price,
    filters.max_price,
    filters.min_year,
    filters.max_year,
    filters.max_hours,
    filters.location
  ].filter(Boolean).length;

  return (
    <div className={`glass-panel rounded-2xl p-5 space-y-5 sticky top-24 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
            <Filter className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h3 className="font-display font-bold text-white text-sm">Refine Machinery</h3>
            {activeCount > 0 && (
              <span className="text-[10px] font-mono text-amber-400">{activeCount} active filters</span>
            )}
          </div>
        </div>
        {activeCount > 0 && (
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={onClear}
            className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 font-semibold transition px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </motion.button>
        )}
      </div>

      {/* Search Input */}
      <div>
        <label className="block text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Keyword Search
        </label>
        <div className="relative">
          <input
            type="text"
            placeholder="Model, spec, OEM brand..."
            value={filters.q || ''}
            onChange={(e) => handleChange('q', e.target.value)}
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 pl-9 text-xs text-slate-100 placeholder-slate-500 focus:outline-none transition"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Listing Type Toggle */}
      <div>
        <label className="block text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Segment
        </label>
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-950/90 rounded-xl border border-slate-800 text-xs">
          {[
            { val: undefined, label: 'All', activeBg: 'bg-amber-500 text-slate-950' },
            { val: 'new', label: 'New', activeBg: 'bg-emerald-400 text-slate-950' },
            { val: 'second_hand', label: 'Used', activeBg: 'bg-amber-500 text-slate-950' }
          ].map((opt) => {
            const isActive = filters.listing_type === opt.val;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleChange('listing_type', opt.val)}
                className={`py-1.5 rounded-lg font-bold transition ${
                  isActive ? `${opt.activeBg} shadow` : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Dropdown */}
      <div>
        <label className="block text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Category
        </label>
        <select
          value={filters.category || ''}
          onChange={(e) => handleChange('category', e.target.value)}
          className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none transition"
        >
          <option value="">All Categories ({categories.length})</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Condition Pills */}
      <div>
        <label className="block text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Condition Grade
        </label>
        <div className="flex flex-wrap gap-1.5">
          {CONDITIONS.map((cond) => {
            const isSelected = filters.condition === cond;
            return (
              <motion.button
                key={cond}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => handleChange('condition', isSelected ? undefined : cond)}
                className={`px-2.5 py-1 text-[11px] rounded-lg border font-semibold transition ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm shadow-amber-500/30'
                    : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {cond}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Price Range (₹ INR)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min ₹"
            value={filters.min_price || ''}
            onChange={(e) => handleChange('min_price', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none font-mono"
          />
          <input
            type="number"
            placeholder="Max ₹"
            value={filters.max_price || ''}
            onChange={(e) => handleChange('max_price', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none font-mono"
          />
        </div>
      </div>

      {/* Year Range */}
      <div>
        <label className="block text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Manufacturing Year
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="From"
            value={filters.min_year || ''}
            onChange={(e) => handleChange('min_year', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none font-mono"
          />
          <input
            type="number"
            placeholder="To"
            value={filters.max_year || ''}
            onChange={(e) => handleChange('max_year', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none font-mono"
          />
        </div>
      </div>

      {/* Max Hours & Location */}
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Max Usage Hours
          </label>
          <input
            type="number"
            placeholder="e.g. 5000 hrs"
            value={filters.max_hours || ''}
            onChange={(e) => handleChange('max_hours', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none font-mono"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Location / State
          </label>
          <input
            type="text"
            placeholder="Pune, Gujarat, Bengaluru..."
            value={filters.location || ''}
            onChange={(e) => handleChange('location', e.target.value)}
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
};
