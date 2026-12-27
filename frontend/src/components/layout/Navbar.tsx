import React, { useState, useEffect, useRef } from 'react';
import {
  Cog, ShieldCheck, Heart, Scale, PlusCircle,
  LogOut, LayoutDashboard, ChevronDown, Menu, X, Unlock, MessageSquare,
  DollarSign, CheckSquare, Users, Sparkles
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
  id?: string;
  label: string;
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  badge?: number;
  badgeColor?: string;
  accentClass?: string;
}

const NavButton: React.FC<NavButtonProps> = ({
  label,
  active,
  onClick,
  icon,
  badge,
  badgeColor = 'bg-amber-500 text-slate-950',
  accentClass = ''
}) => (
  <button
    onClick={onClick}
    className={`relative px-3.5 py-2 text-xs xl:text-sm font-semibold rounded-xl transition-colors flex items-center gap-1.5 ${
      active
        ? 'text-amber-300'
        : accentClass || 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
    }`}
  >
    {active && (
      <motion.span
        layoutId="activeNavPill"
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className="absolute inset-0 rounded-xl bg-amber-500/12 border border-amber-500/30 shadow-[0_0_20px_-6px_rgba(245,158,11,0.45)]"
      />
    )}
    <span className="relative z-10 flex items-center gap-1.5">
      {icon}
      <span>{label}</span>
    </span>
    {badge !== undefined && badge > 0 && (
      <motion.span
        key={badge}
        initial={{ scale: 0.5 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 20 }}
        className={`relative z-10 ml-0.5 text-[10px] font-black px-1.5 py-0.5 min-w-[18px] text-center rounded-full leading-none ${badgeColor}`}
      >
        {badge}
      </motion.span>
    )}
  </button>
);

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate }) => {
  const { user, logout } = useAuth();
  const { wishlistIds } = useWishlist();
  const { compareList } = useCompare();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const role = user?.role;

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
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#06090f]/90 backdrop-blur-xl border-b border-slate-800/80 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.85)]'
          : 'bg-[#06090f]/75 backdrop-blur-md border-b border-white/[0.06]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 p-[1.5px] shadow-lg shadow-amber-500/20">
              <div className="w-full h-full bg-[#070b14] rounded-[10px] flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 via-transparent to-cyan-500/10" />
                <Cog className="w-6 h-6 text-amber-400 group-hover:rotate-180 transition-transform duration-700 ease-out" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#06090f]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-2xl font-extrabold tracking-wider text-white">
                  IVPS
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 font-bold border border-amber-500/30 tracking-wider">
                  MECHATRONICS
                </span>
              </div>
              <div className="text-[10px] tracking-[0.22em] font-mono font-semibold text-slate-400 uppercase -mt-0.5">
                HEAVY MACHINERY EXCHANGE
              </div>
            </div>
          </motion.div>

          {/* Desktop Navigation Links - Strictly Role Based */}
          <nav className="hidden lg:flex items-center gap-1">
            {(!role || role === 'buyer') && (
              <>
                <NavButton
                  id="landing"
                  label="Home"
                  active={currentView === 'landing'}
                  onClick={() => onNavigate('landing')}
                />
                <NavButton
                  id="new-machines"
                  label="New Machines"
                  active={currentView === 'new-machines'}
                  onClick={() => onNavigate('new-machines')}
                />
                <NavButton
                  id="used-machines"
                  label="Second-Hand"
                  active={currentView === 'used-machines'}
                  onClick={() => onNavigate('used-machines')}
                />
                <NavButton
                  id="compare"
                  label="Compare"
                  icon={<Scale className="w-4 h-4" />}
                  badge={compareList.length}
                  active={currentView === 'compare'}
                  onClick={() => onNavigate('compare')}
                />
                <NavButton
                  id="wishlist"
                  label="Saved"
                  icon={<Heart className="w-4 h-4" />}
                  badge={wishlistIds.length}
                  badgeColor="bg-rose-500 text-white"
                  active={currentView === 'wishlist'}
                  onClick={() => onNavigate('wishlist')}
                />
                {role === 'buyer' && (
                  <>
                    <NavButton
                      id="unlocks"
                      label="Unlocked"
                      icon={<Unlock className="w-4 h-4 text-emerald-400" />}
                      active={false}
                      accentClass="text-emerald-300 hover:bg-emerald-500/10"
                      onClick={() => onNavigate('dashboard', undefined, undefined, 'unlocks')}
                    />
                    <NavButton
                      id="enquiries"
                      label="Enquiries"
                      icon={<MessageSquare className="w-4 h-4" />}
                      active={false}
                      onClick={() => onNavigate('dashboard', undefined, undefined, 'enquiries')}
                    />
                  </>
                )}
              </>
            )}

            {role === 'broker' && (
              <>
                <NavButton
                  id="dashboard"
                  label="Broker Portal"
                  icon={<LayoutDashboard className="w-4 h-4" />}
                  active={currentView === 'dashboard'}
                  onClick={() => onNavigate('dashboard', undefined, undefined, 'overview')}
                />
                <NavButton
                  id="listings"
                  label="My Listings"
                  active={false}
                  onClick={() => onNavigate('dashboard', undefined, undefined, 'listings')}
                />
                <NavButton
                  id="sell"
                  label="List a Machine"
                  icon={<PlusCircle className="w-4 h-4" />}
                  active={currentView === 'sell'}
                  accentClass="text-amber-400 hover:bg-amber-500/10 font-bold"
                  onClick={() => onNavigate('sell')}
                />
                <NavButton
                  id="rfqs"
                  label="Buyer RFQs"
                  icon={<MessageSquare className="w-4 h-4" />}
                  active={false}
                  onClick={() => onNavigate('dashboard', undefined, undefined, 'enquiries')}
                />
                <NavButton
                  id="browse"
                  label="Browse Market"
                  active={currentView === 'new-machines' || currentView === 'used-machines'}
                  onClick={() => onNavigate('new-machines')}
                />
              </>
            )}

            {role === 'admin' && (
              <>
                <NavButton
                  id="admin-dash"
                  label="Admin Command"
                  icon={<LayoutDashboard className="w-4 h-4" />}
                  active={currentView === 'dashboard'}
                  onClick={() => onNavigate('dashboard', undefined, undefined, 'overview')}
                />
                <NavButton
                  id="admin-fees"
                  label="Fee Settings (₹)"
                  icon={<DollarSign className="w-4 h-4" />}
                  active={false}
                  accentClass="text-amber-300 hover:bg-amber-500/10 font-bold"
                  onClick={() => onNavigate('dashboard', undefined, undefined, 'fees')}
                />
                <NavButton
                  id="admin-pending"
                  label="Moderation"
                  icon={<CheckSquare className="w-4 h-4" />}
                  active={false}
                  onClick={() => onNavigate('dashboard', undefined, undefined, 'pending')}
                />
                <NavButton
                  id="admin-tx"
                  label="Unlock Ledger"
                  icon={<Unlock className="w-4 h-4" />}
                  active={false}
                  onClick={() => onNavigate('dashboard', undefined, undefined, 'transactions')}
                />
                <NavButton
                  id="admin-users"
                  label="Brokers & Users"
                  icon={<Users className="w-4 h-4" />}
                  active={false}
                  onClick={() => onNavigate('dashboard', undefined, undefined, 'users')}
                />
              </>
            )}
          </nav>

          {/* Right Header Actions */}
          <div className="hidden lg:flex items-center gap-3">
            {(!role || role === 'broker') && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate('sell')}
                className="flex items-center gap-2 px-4 py-2.5 text-xs font-extrabold rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 shadow-lg shadow-amber-500/20 transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>List a Machine</span>
              </motion.button>
            )}

            {user ? (
              <div className="relative" ref={dropdownRef}>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2.5 pl-2.5 pr-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 text-sm transition"
                >
                  {user.profile_image ? (
                    <img
                      src={user.profile_image}
                      alt={user.name}
                      className="w-8 h-8 rounded-lg object-cover border border-slate-700"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500/30 to-amber-600/10 border border-amber-500/30 text-amber-300 font-black flex items-center justify-center text-xs">
                      {user.name.charAt(0)}
                    </div>
                  )}
                  <div className="text-left hidden xl:block">
                    <div className="text-xs font-bold text-slate-100 leading-tight max-w-[120px] truncate">
                      {user.name}
                    </div>
                    <div className="text-[10px] text-amber-400 font-mono capitalize">
                      {role === 'broker' ? 'Certified Broker' : role === 'admin' ? 'Super Admin' : 'Industrial Buyer'}
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                      profileDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </motion.button>

                <AnimatePresence>
                  {profileDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="absolute right-0 mt-2.5 w-68 glass-panel rounded-2xl shadow-2xl py-2 z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-slate-800/80 bg-slate-950/40">
                        <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                          Authenticated Account
                        </p>
                        <p className="text-sm font-bold text-white truncate mt-0.5">{user.email}</p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 uppercase border border-amber-500/30">
                            {role}
                          </span>
                          {user.is_google_verified ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 flex items-center gap-1 border border-blue-500/30">
                              ✓ Google Verified Email
                            </span>
                          ) : user.is_verified ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 flex items-center gap-1 border border-emerald-500/30">
                              <ShieldCheck className="w-3 h-3" /> OTP Verified
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          onNavigate('dashboard');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/[0.06] flex items-center gap-2.5 transition"
                      >
                        <LayoutDashboard className="w-4 h-4 text-amber-400" />
                        {role === 'admin'
                          ? 'Admin Control Console'
                          : role === 'broker'
                          ? 'Broker Management Portal'
                          : 'Buyer Hub & Unlocks'}
                      </button>

                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          logout();
                          onNavigate('landing');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5 border-t border-slate-800/80 transition"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate('login')}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white rounded-xl hover:bg-white/[0.05] transition"
                >
                  Sign In
                </button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigate('register')}
                  className="px-4 py-2 text-xs font-extrabold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl transition shadow-md shadow-amber-500/20 flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Register</span>
                </motion.button>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex lg:hidden items-center gap-2">
            {(!role || role === 'broker') && (
              <button
                onClick={() => onNavigate('sell')}
                className="p-2 bg-amber-500 text-slate-950 rounded-xl text-xs font-bold shadow-md shadow-amber-500/20"
                title="List a Machine"
              >
                <PlusCircle className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-300 hover:text-white bg-slate-900 border border-slate-800 rounded-xl"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile slide-down menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: 'easeInOut' }}
              className="lg:hidden overflow-hidden border-t border-slate-800/80"
            >
              <div className="py-4 space-y-1.5">
                {[
                  { view: 'landing', label: 'Home' },
                  { view: 'new-machines', label: 'New Machines' },
                  { view: 'used-machines', label: 'Second-Hand Machines' },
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
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}

                {user ? (
                  <div className="pt-2 border-t border-slate-800 space-y-1.5">
                    <button
                      onClick={() => {
                        onNavigate('dashboard');
                        setMobileMenuOpen(false);
                      }}
                      className="block w-full text-left px-3.5 py-2.5 text-sm text-amber-400 hover:bg-slate-900 rounded-xl font-bold"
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
                  <div className="pt-3 border-t border-slate-800 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        onNavigate('login');
                        setMobileMenuOpen(false);
                      }}
                      className="py-2.5 text-center text-sm font-semibold bg-slate-900 border border-slate-800 text-white rounded-xl"
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => {
                        onNavigate('register');
                        setMobileMenuOpen(false);
                      }}
                      className="py-2.5 text-center text-sm font-extrabold bg-amber-500 text-slate-950 rounded-xl"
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
