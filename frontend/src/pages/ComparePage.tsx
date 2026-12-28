import React, { useState } from 'react';
import { Scale, Trash2, ArrowRight, Plus, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCompare } from '../context/CompareContext';
import { Reveal } from '../components/motion/MotionPrimitives';

interface ComparePageProps {
  onNavigate: (view: string, id?: number) => void;
}

export const ComparePage: React.FC<ComparePageProps> = ({ onNavigate }) => {
  const { compareList, removeFromCompare, clearCompare } = useCompare();
  const [highlightDiff, setHighlightDiff] = useState(true);

  if (compareList.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-5">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-20 h-20 rounded-3xl surface-card text-[#1D4ED8] mx-auto flex items-center justify-center"
        >
          <Scale className="w-9 h-9" />
        </motion.div>
        <h2 className="font-display text-2xl sm:text-3xl font-black text-[#0F172A]">
          Your Comparison Matrix is Empty
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
          Add up to 4 heavy machines from our New or Second-Hand marketplaces to inspect technical parameters, condition ratings, and prices side-by-side.
        </p>
        <div className="pt-2">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onNavigate('products')}
            className="px-6 py-3 rounded-xl btn-primary font-bold text-xs shadow-md transition"
          >
            Explore Machinery Catalog
          </motion.button>
        </div>
      </div>
    );
  }

  const maxPrice = Math.max(...compareList.map((m) => m.price), 1);
  const minPrice = Math.min(...compareList.map((m) => m.price));
  const hasDiff = (vals: (string | number)[]) => new Set(vals).size > 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Reveal>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#1D4ED8] mb-1">
              <Scale className="w-4 h-4" />
              Machine Comparison Matrix
            </div>
            <h1 className="font-display text-3xl font-black text-[#0F172A]">
              Compare Selected Equipment ({compareList.length}/4)
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setHighlightDiff(!highlightDiff)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition ${
                highlightDiff
                  ? 'bg-blue-50 border-[#1D4ED8] text-[#1D4ED8]'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Highlight Differences</span>
            </button>

            {compareList.length < 4 && (
              <button
                onClick={() => onNavigate('products')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl btn-secondary text-xs font-bold transition"
              >
                <Plus className="w-4 h-4 text-[#1D4ED8]" />
                Add More
              </button>
            )}
            <button
              onClick={clearCompare}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-semibold text-rose-700 transition"
            >
              <Trash2 className="w-4 h-4" />
              Clear Matrix
            </button>
          </div>
        </div>
      </Reveal>

      <div className="overflow-x-auto surface-card rounded-3xl p-4 sm:p-6">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr>
              <th className="p-4 w-48 text-slate-600 font-mono font-bold uppercase tracking-wider bg-[#F3F6FA] rounded-tl-2xl border-b border-slate-200">
                Parameter
              </th>
              <AnimatePresence>
                {compareList.map((m) => (
                  <motion.th
                    key={m.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="p-4 min-w-[240px] align-top bg-[#F8FAFC] border-b border-slate-200"
                  >
                    <div className="space-y-3">
                      <div className="relative h-36 rounded-xl overflow-hidden bg-slate-900">
                        <img
                          src={m.primary_image || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80'}
                          alt={m.title}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => removeFromCompare(m.id)}
                          className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/95 text-rose-600 hover:bg-rose-600 hover:text-white transition shadow-sm"
                          title="Remove from comparison"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div>
                        <div className="text-[10px] font-mono text-[#0284C7] font-bold uppercase">{m.category}</div>
                        <h3 className="font-display font-bold text-[#0F172A] text-sm line-clamp-1">{m.title}</h3>
                      </div>

                      <button
                        onClick={() => onNavigate('machine-detail', m.id)}
                        className="w-full py-2 rounded-xl bg-[#0B1528] hover:bg-[#1D4ED8] text-white text-xs font-bold transition flex items-center justify-center gap-1"
                      >
                        <span>View Profile</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.th>
                ))}
              </AnimatePresence>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            <tr className={highlightDiff && hasDiff(compareList.map((m) => m.price)) ? 'bg-blue-50/50' : ''}>
              <th className="p-4 font-bold text-slate-600 bg-[#F3F6FA]/70">Asking Price</th>
              {compareList.map((m) => {
                const isBest = compareList.length > 1 && m.price === minPrice;
                const pct = Math.max(18, Math.round((m.price / maxPrice) * 100));
                return (
                  <td key={m.id} className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-[#1D4ED8] text-sm">
                        ₹{m.price.toLocaleString('en-IN')}
                      </span>
                      {isBest && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-bold">
                          Lowest
                        </span>
                      )}
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 mt-2 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.5 }}
                        className="h-full bg-gradient-to-r from-[#1D4ED8] to-[#38BDF8] rounded-full"
                      />
                    </div>
                  </td>
                );
              })}
            </tr>

            <tr className={highlightDiff && hasDiff(compareList.map((m) => m.listing_type)) ? 'bg-blue-50/50' : ''}>
              <th className="p-4 font-bold text-slate-600 bg-[#F3F6FA]/70">Market Segment</th>
              {compareList.map((m) => (
                <td key={m.id} className="p-4 font-semibold text-[#0F172A]">
                  {m.listing_type === 'new' ? (
                    <span className="px-2.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">New Machine</span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded bg-sky-50 border border-sky-200 text-sky-800 font-bold">Second-Hand</span>
                  )}
                </td>
              ))}
            </tr>

            <tr className={highlightDiff && hasDiff(compareList.map((m) => m.manufacturer)) ? 'bg-blue-50/50' : ''}>
              <th className="p-4 font-bold text-slate-600 bg-[#F3F6FA]/70">Manufacturer</th>
              {compareList.map((m) => (
                <td key={m.id} className="p-4 font-medium text-[#0F172A]">{m.manufacturer}</td>
              ))}
            </tr>

            <tr>
              <th className="p-4 font-bold text-slate-600 bg-[#F3F6FA]/70">Model</th>
              {compareList.map((m) => (
                <td key={m.id} className="p-4 font-mono font-medium text-[#0F172A]">{m.model}</td>
              ))}
            </tr>

            <tr className={highlightDiff && hasDiff(compareList.map((m) => m.year)) ? 'bg-blue-50/50' : ''}>
              <th className="p-4 font-bold text-slate-600 bg-[#F3F6FA]/70">Manufacturing Year</th>
              {compareList.map((m) => (
                <td key={m.id} className="p-4 font-mono font-medium text-[#0F172A]">{m.year}</td>
              ))}
            </tr>

            <tr className={highlightDiff && hasDiff(compareList.map((m) => m.condition)) ? 'bg-blue-50/50' : ''}>
              <th className="p-4 font-bold text-slate-600 bg-[#F3F6FA]/70">Condition Rating</th>
              {compareList.map((m) => (
                <td key={m.id} className="p-4 font-medium text-[#0F172A]">{m.condition}</td>
              ))}
            </tr>

            <tr className={highlightDiff && hasDiff(compareList.map((m) => m.usage_hours)) ? 'bg-blue-50/50' : ''}>
              <th className="p-4 font-bold text-slate-600 bg-[#F3F6FA]/70">Operating Usage</th>
              {compareList.map((m) => (
                <td key={m.id} className="p-4 font-mono font-medium text-[#0F172A]">
                  {m.listing_type === 'new' ? (
                    <span className="text-emerald-700 font-semibold">0 Hours (Brand New)</span>
                  ) : (
                    <span>{m.usage_hours.toLocaleString()} Hours</span>
                  )}
                </td>
              ))}
            </tr>

            <tr>
              <th className="p-4 font-bold text-slate-600 bg-[#F3F6FA]/70">Location</th>
              {compareList.map((m) => (
                <td key={m.id} className="p-4 font-medium text-[#0F172A]">{m.city}, {m.state}</td>
              ))}
            </tr>

            <tr>
              <th className="p-4 font-bold text-slate-600 bg-[#F3F6FA]/70">Certified Broker</th>
              {compareList.map((m) => (
                <td key={m.id} className="p-4 font-medium text-[#0F172A]">
                  {m.broker_name} {m.broker_company ? `(${m.broker_company})` : ''}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
