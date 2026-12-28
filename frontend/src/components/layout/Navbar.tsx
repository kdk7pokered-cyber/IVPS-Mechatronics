import React, { useState, useEffect, useRef } from 'react';
import {
  Cog, ShieldCheck, Heart, Scale, PlusCircle,
  LogOut, LayoutDashboard, ChevronDown, Menu, X, Sparkles, Boxes, Wrench
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, id?: number, filterState?: any, tab?: string) => void;
}

interface NavButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  badge?: number;
  badgeColor?: string;
}

const NavButton: React.FC<NavButtonProps> = ({
  label,
  active,
  onClick,
  icon,
  badge,
  badgeColor = 'bg-[#2563EB] text-white'
}) => (
  <button
    onClick={onClick}
    className={`relative px-3 py-2 text-xs xl:text-sm font-semibold rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap ${
      active ? 'text-sky-300' : 'text-slate-200 hover:text-white hover:bg-white/[0.06]'
    }`}
  >
    {active && (
      <motion.span
        layoutId="activeNavPill"
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className="absolute inset-0 rounded-xl bg-blue-600/20 border border-sky-400/35"
      />
    )}
    <span className="relative z-10 flex items-center gap-1.5">
      {icon}
      <span>{label}</span>
    </span>
    {badge !== undefined && badge > 0 && (
      <span className={`relative z-10 ml-0.5 text-[10px] font-black px-1.5 py-0.5 min-w-[18px] text-center rounded-full leading-none ${badgeColor}`}>
        {badge}
      </span>
    )}
  </button>
);

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate }) => {
  const { user, logout } = useAuth();
  const { wishlistIds } = useWishlist();
  const { compareList } = useCompare();
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const productsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.profile_image]);

  const role = user?.role;
  const isProductsActive = ['products', 'new-machines', 'used-machines', 'compare', 'wishlist', 'machine-detail'].includes(currentView);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
      if (productsRef.current && !productsRef.current.contains(e.target as Node)) {
        setProductsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0B1528]/95 backdrop-blur-xl border-b border-[#1E3356] shadow-[0_12px_36px_-12px_rgba(6,13,26,0.55)]'
          : 'bg-[#0B1528] border-b border-[#1E3356]/80'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <div
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-3 cursor-pointer group select-none shrink-0"
          >
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] via-[#0EA5E9] to-[#1D4ED8] p-[1.5px] shadow-lg shadow-blue-600/25">
              <div className="w-full h-full bg-[#081020] rounded-[10px] flex items-center justify-center relative overflow-hidden">
                <Cog className="w-5 h-5 text-sky-400 group-hover:rotate-90 transition-transform duration-500" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xl font-extrabold tracking-wider text-white">
                  IVPS
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-sky-400/15 text-sky-300 font-bold border border-sky-400/35 tracking-wider">
                  MECHATRONICS
                </span>
              </div>
              <div className="text-[9px] tracking-[0.22em] font-mono font-semibold text-slate-400 uppercase -mt-0.5">
                INDUSTRIAL AUTOMATION & MACHINERY
              </div>
            </div>
          </div>

          {/* Primary 7-Page Corporate + Marketplace Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5">
            <NavButton label="Home" active={currentView === 'landing'} onClick={() => onNavigate('landing')} />
            <NavButton label="About" active={currentView === 'about'} onClick={() => onNavigate('about')} />

            {/* Products Dropdown */}
            <div className="relative" ref={productsRef}>
              <button
                onClick={() => setProductsMenuOpen(!productsMenuOpen)}
                className={`relative px-3 py-2 text-xs xl:text-sm font-semibold rounded-xl transition-colors flex items-center gap-1 whitespace-nowrap ${
                  isProductsActive ? 'text-sky-300' : 'text-slate-200 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {isProductsActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-blue-600/20 border border-sky-400/35"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1">
                  <span>Products</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${productsMenuOpen ? 'rotate-180' : ''}`} />
                </span>
              </button>

              <AnimatePresence>
                {productsMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 mt-2 w-60 surface-card rounded-2xl shadow-2xl py-2 z-50"
                  >
                    <button
                      onClick={() => {
                        setProductsMenuOpen(false);
                        onNavigate('products');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 flex items-center gap-2.5"
                    >
                      <Boxes className="w-4 h-4 text-blue-600" />
                      <span>All Machinery Catalog</span>
                    </button>
                    <button
                      onClick={() => {
                        setProductsMenuOpen(false);
                        onNavigate('new-machines');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 flex items-center gap-2.5"
                    >
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      <span>New OEM Machines</span>
                    </button>
                    <button
                      onClick={() => {
                        setProductsMenuOpen(false);
                        onNavigate('used-machines');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 flex items-center gap-2.5"
                    >
                      <Wrench className="w-4 h-4 text-sky-600" />
                      <span>Second-Hand Equipment</span>
                    </button>
                    <div className="my-1 border-t border-slate-200" />
                    <button
                      onClick={() => {
                        setProductsMenuOpen(false);
                        onNavigate('compare');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 flex items-center justify-between"
                    >
                      <span className="flex items-center gap-2.5">
                        <Scale className="w-4 h-4 text-blue-600" />
                        Compare Matrix
                      </span>
                      {compareList.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-black">
                          {compareList.length}
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setProductsMenuOpen(false);
                        onNavigate('wishlist');
                      }}
                      className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 flex items-center justify-between"
                    >
                      <span className="flex items-center gap-2.5">
                        <Heart className="w-4 h-4 text-rose-600" />
                        Saved Machines
                      </span>
                      {wishlistIds.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">
                          {wishlistIds.length}
                        </span>
                      )}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavButton label="Services" active={currentView === 'services'} onClick={() => onNavigate('services')} />
            <NavButton label="Industries" active={currentView === 'industries'} onClick={() => onNavigate('industries')} />
            <NavButton label="Projects" active={currentView === 'projects'} onClick={() => onNavigate('projects')} />
            <NavButton label="Contact" active={currentView === 'contact'} onClick={() => onNavigate('contact')} />
          </nav>

          {/* Right Header Actions */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {(!role || role === 'broker' || role === 'admin') && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate('sell')}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-md shadow-blue-900/30 transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>List Machine</span>
              </motion.button>
            )}

            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-[#13223D] border border-[#23375A] hover:border-sky-400/50 text-sm transition"
                >
                  {user.profile_image && !avatarFailed ? (
                    <img
                      src={user.profile_image}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="w-7 h-7 rounded-lg object-cover border border-sky-400/40"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-lg bg-blue-600/30 border border-sky-400/40 text-sky-200 font-black flex items-center justify-center text-xs">
                      {user.name.charAt(0)}
                    </div>
                  )}
                  <div className="text-left hidden xl:block">
                    <div className="text-xs font-bold text-white leading-tight max-w-[110px] truncate">
                      {user.name}
                    </div>
                    <div className="text-[10px] text-sky-300 font-mono capitalize">{role}</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                </button>

                <AnimatePresence>
                  {profileDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      className="absolute right-0 mt-2 w-72 surface-card rounded-2xl shadow-2xl py-2 z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center gap-3">
                        {user.profile_image && !avatarFailed ? (
                          <img
                            src={user.profile_image}
                            alt={user.name}
                            referrerPolicy="no-referrer"
                            onError={() => setAvatarFailed(true)}
                            className="w-10 h-10 rounded-full object-cover border border-blue-200 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-blue-100 border border-blue-200 text-blue-700 font-black flex items-center justify-center text-sm shrink-0">
                            {user.name.charAt(0)}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 uppercase">
                              {role}
                            </span>
                            {user.is_google_verified ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3" /> Google Verified
                              </span>
                            ) : user.is_verified ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3" /> Verified
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          onNavigate('dashboard');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 flex items-center gap-2.5"
                      >
                        <LayoutDashboard className="w-4 h-4 text-blue-600" />
                        <span>Open Portal Dashboard</span>
                      </button>

                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          logout();
                          onNavigate('landing');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 border-t border-slate-200"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onNavigate('login')}
                  className="px-3 py-2 text-xs font-semibold text-slate-200 hover:text-white rounded-xl hover:bg-white/[0.08] transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onNavigate('register')}
                  className="px-3.5 py-2 text-xs font-bold bg-[#13223D] hover:bg-[#1E3356] border border-[#2C4670] text-white rounded-xl transition"
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-200 hover:text-white bg-[#13223D] border border-[#23375A] rounded-xl"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-[#1E3356]"
            >
              <div className="py-4 space-y-1">
                {[
                  { view: 'landing', label: 'Home' },
                  { view: 'about', label: 'About Us' },
                  { view: 'products', label: 'All Products' },
                  { view: 'new-machines', label: 'New Machines' },
                  { view: 'used-machines', label: 'Second-Hand Machines' },
                  { view: 'services', label: 'Services' },
                  { view: 'industries', label: 'Industries We Serve' },
                  { view: 'projects', label: 'Projects / Portfolio' },
                  { view: 'contact', label: 'Contact Us' },
                  { view: 'compare', label: `Compare (${compareList.length})` },
                  { view: 'wishlist', label: `Saved (${wishlistIds.length})` }
                ].map((item) => (
                  <button
                    key={item.view}
                    onClick={() => {
                      onNavigate(item.view);
                      setMobileMenuOpen(false);
                    }}
                    className={`block w-full text-left px-3.5 py-2.5 text-sm font-medium rounded-xl transition ${
                      currentView === item.view
                        ? 'bg-blue-600/20 text-sky-300 border border-sky-400/35'
                        : 'text-slate-200 hover:bg-[#13223D]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}

                {user ? (
                  <div className="pt-2 border-t border-[#1E3356] space-y-1.5">
                    <button
                      onClick={() => {
                        onNavigate('dashboard');
                        setMobileMenuOpen(false);
                      }}
                      className="block w-full text-left px-3.5 py-2.5 text-sm text-sky-300 hover:bg-[#13223D] rounded-xl font-bold"
                    >
                      Dashboard ({user.name})
                    </button>
                    <button
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                        onNavigate('landing');
                      }}
                      className="block w-full text-left px-3.5 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10 rounded-xl"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-[#1E3356] grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        onNavigate('login');
                        setMobileMenuOpen(false);
                      }}
                      className="py-2.5 text-center text-sm font-semibold bg-[#13223D] border border-[#23375A] text-white rounded-xl"
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => {
                        onNavigate('register');
                        setMobileMenuOpen(false);
                      }}
                      className="py-2.5 text-center text-sm font-bold bg-[#2563EB] text-white rounded-xl"
                    >
                      Register
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
