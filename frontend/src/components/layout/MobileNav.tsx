import React from 'react';
import { Home, Sparkles, PlusCircle, Heart, LayoutDashboard } from 'lucide-react';
import { motion } from 'framer-motion';
import { useWishlist } from '../../context/WishlistContext';

interface MobileNavProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

interface NavTabProps {
  view: string;
  currentView: string;
  onNavigate: (view: string) => void;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}

const NavTab: React.FC<NavTabProps> = ({ view, currentView, onNavigate, icon, label, badge }) => {
  const active = currentView === view;
  return (
    <button
      onClick={() => onNavigate(view)}
      className={`relative flex flex-col items-center gap-1 py-1.5 px-3 rounded-xl transition ${
        active ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
      }`}
    >
      {active && (
        <motion.span
          layoutId="mobileNavIndicator"
          className="absolute -top-1 w-6 h-0.5 rounded-full bg-amber-400"
        />
      )}
      {icon}
      <span className="text-[10px] font-semibold">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="absolute top-0.5 right-2 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
          {badge}
        </span>
      )}
    </button>
  );
};

export const MobileNav: React.FC<MobileNavProps> = ({ currentView, onNavigate }) => {
  const { wishlistIds } = useWishlist();

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#06090f]/95 backdrop-blur-xl border-t border-slate-800/90 flex items-center justify-around py-2 px-1 shadow-[0_-10px_30px_rgba(0,0,0,0.6)]">
      <NavTab view="landing" currentView={currentView} onNavigate={onNavigate} icon={<Home className="w-5 h-5" />} label="Home" />
      <NavTab view="new-machines" currentView={currentView} onNavigate={onNavigate} icon={<Sparkles className="w-5 h-5" />} label="New" />

      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => onNavigate('sell')}
        className="flex flex-col items-center -mt-6 bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-400 text-slate-950 p-3 rounded-2xl shadow-xl shadow-amber-500/30 border border-amber-300/40"
      >
        <PlusCircle className="w-6 h-6" />
        <span className="text-[9px] font-black text-slate-950 mt-0.5">SELL</span>
      </motion.button>

      <NavTab
        view="wishlist"
        currentView={currentView}
        onNavigate={onNavigate}
        icon={<Heart className="w-5 h-5" />}
        label="Saved"
        badge={wishlistIds.length}
      />
      <NavTab view="dashboard" currentView={currentView} onNavigate={onNavigate} icon={<LayoutDashboard className="w-5 h-5" />} label="Portal" />
    </div>
  );
};
