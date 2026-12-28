import React, { useState, useEffect } from 'react';
import { Heart, Trash2, Scale, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../services/api';
import { MachineCardData } from '../types';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { useAuth } from '../context/AuthContext';
import { Reveal } from '../components/motion/MotionPrimitives';

interface WishlistPageProps {
  onNavigate: (view: string, id?: number) => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ onNavigate }) => {
  const [machines, setMachines] = useState<MachineCardData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toggleWishlist } = useWishlist();
  const { addToCompare, isCompared } = useCompare();
  const { user } = useAuth();

  const fetchWishlist = async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const data = await api.getWishlist();
      setMachines(data);
    } catch (err) {
      console.error('Error fetching wishlist:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [user]);

  const handleRemove = async (id: number) => {
    await toggleWishlist(id);
    setMachines((prev) => prev.filter((m) => m.id !== id));
  };

  if (!user) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Reveal>
        <div className="border-b border-slate-200 pb-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-rose-600 mb-1">
            <Heart className="w-4 h-4 fill-current" />
            Buyer Wishlist
          </div>
          <h1 className="font-display text-3xl font-black text-[#0F172A]">
            Saved Industrial Machines ({machines.length})
          </h1>
        </div>
      </Reveal>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 rounded-2xl border border-slate-200 shimmer-surface" />
          ))}
        </div>
      ) : machines.length === 0 ? (
        <div className="text-center py-20 surface-card rounded-3xl p-8 space-y-4">
          <p className="text-slate-600 text-sm">No machines saved to your wishlist yet.</p>
          <button
            onClick={() => onNavigate('products')}
            className="px-6 py-2.5 rounded-xl btn-primary font-bold text-xs"
          >
            Explore Machinery Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {machines.map((m) => (
              <motion.div
                key={m.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -4 }}
                className="industrial-card rounded-2xl overflow-hidden flex flex-col justify-between bg-white"
              >
                <div>
                  <div className="relative h-48 bg-slate-900">
                    <img
                      src={m.primary_image || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80'}
                      alt={m.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#0B1528]/90 text-sky-300 border border-white/15">
                        {m.category}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemove(m.id)}
                      className="absolute top-3 right-3 p-2 rounded-xl bg-white/95 text-rose-600 hover:bg-rose-600 hover:text-white transition shadow-sm"
                      title="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="text-xs font-mono text-slate-500">
                      {m.manufacturer} • {m.year}
                    </div>
                    <h3
                      onClick={() => onNavigate('machine-detail', m.id)}
                      className="font-display font-bold text-[#0F172A] text-base hover:text-[#1D4ED8] cursor-pointer line-clamp-1"
                    >
                      {m.title}
                    </h3>
                    <div className="font-mono text-lg font-black text-[#1D4ED8]">
                      ₹{m.price.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => addToCompare(m)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                      isCompared(m.id)
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>{isCompared(m.id) ? 'In Compare' : 'Compare'}</span>
                  </button>
                  <button
                    onClick={() => onNavigate('machine-detail', m.id)}
                    className="py-2.5 px-3 rounded-xl bg-[#0B1528] hover:bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center gap-1 transition"
                  >
                    <span>Inspect</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
