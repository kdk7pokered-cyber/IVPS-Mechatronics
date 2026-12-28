import React, { useState, useEffect } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Lock, ArrowRight, Cog } from 'lucide-react';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import { CompareProvider } from './context/CompareContext';
import { Navbar } from './components/layout/Navbar';
import { MobileNav } from './components/layout/MobileNav';
import { Footer } from './components/layout/Footer';
import { PageTransition, ScrollProgressLaser } from './components/motion/MotionPrimitives';

import { LandingPage } from './pages/LandingPage';
import { AboutPage } from './pages/AboutPage';
import { ProductsPage } from './pages/ProductsPage';
import { ServicesPage } from './pages/ServicesPage';
import { IndustriesPage } from './pages/IndustriesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ContactPage } from './pages/ContactPage';
import { NewMachinesPage } from './pages/NewMachinesPage';
import { UsedMachinesPage } from './pages/UsedMachinesPage';
import { MachineDetailPage } from './pages/MachineDetailPage';
import { SellMachinePage } from './pages/SellMachinePage';
import { ComparePage } from './pages/ComparePage';
import { WishlistPage } from './pages/WishlistPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AuthCallbackPage } from './pages/AuthCallbackPage';

const VIEW_PATHS: Record<string, string> = {
  landing: '/',
  about: '/about',
  products: '/products',
  services: '/services',
  industries: '/industries',
  projects: '/projects',
  contact: '/contact',
  'new-machines': '/new-machines',
  'used-machines': '/used-machines',
  sell: '/sell',
  compare: '/compare',
  wishlist: '/wishlist',
  dashboard: '/dashboard',
  login: '/login',
  register: '/register',
  'auth-callback': '/auth/callback'
};

const VIEW_SEO: Record<string, { title: string; description: string }> = {
  landing: {
    title: 'IVPS Mechatronics | B2B Industrial Machinery Exchange',
    description:
      'India’s specialized B2B marketplace for new and second-hand CNC machines, hydraulic presses, excavators, compressors, and heavy industrial equipment.'
  },
  about: {
    title: 'About Us | IVPS Mechatronics Pvt. Ltd.',
    description:
      'Learn about IVPS Mechatronics in Bhosari MIDC, Pune — verified industrial machinery brokers, encrypted contact escrow, and technical specifications.'
  },
  products: {
    title: 'Industrial Machinery Products | IVPS Mechatronics',
    description:
      'Browse new OEM and inspected second-hand industrial machines across 14 categories with transparent ₹ INR pricing.'
  },
  services: {
    title: 'Services & Contact Escrow | IVPS Mechatronics',
    description:
      'Explore IVPS Mechatronics services: machinery sourcing, encrypted broker contact escrow, side-by-side spec benchmarking, and direct commercial RFQs.'
  },
  industries: {
    title: 'Industries We Serve | IVPS Mechatronics',
    description:
      'Precision CNC machining, automotive component plants, sheet metal fabrication, construction earthmoving, power utilities, and agriculture.'
  },
  projects: {
    title: 'Projects & Equipment Portfolio | IVPS Mechatronics',
    description:
      'Active CNC, hydraulic, robotic welding, fiber laser, and heavy earthmoving equipment portfolio ready for industrial deployment.'
  },
  contact: {
    title: 'Contact Us | IVPS Mechatronics Pune Desk',
    description:
      'Connect with IVPS Mechatronics at Bhosari MIDC, Pune (+91 20 4589 7700, contact@ivpsmechatronics.com) for industrial machinery sourcing and broker onboarding.'
  },
  'new-machines': {
    title: 'New Industrial Machines | IVPS Mechatronics',
    description: 'Factory-new industrial machinery direct from OEMs and authorized dealers.'
  },
  'used-machines': {
    title: 'Second-Hand Industrial Machines | IVPS Mechatronics',
    description: 'Inspected pre-owned heavy machinery with documented operating hours and service logs.'
  },
  compare: {
    title: 'Compare Machinery Matrix | IVPS Mechatronics',
    description: 'Compare up to 4 industrial machines side-by-side across technical specs and pricing.'
  },
  wishlist: {
    title: 'Saved Machinery | IVPS Mechatronics',
    description: 'View your saved industrial machines and compare shortlist.'
  },
  sell: {
    title: 'List an Industrial Machine | IVPS Mechatronics',
    description: 'Certified broker portal for publishing industrial machinery listings.'
  },
  dashboard: {
    title: 'Portal Dashboard | IVPS Mechatronics',
    description: 'Role-based management portal for buyers, certified brokers, and administrators.'
  },
  login: {
    title: 'Sign In | IVPS Mechatronics',
    description: 'Sign in to access unlocked broker contacts, commercial RFQs, and machinery listings.'
  },
  register: {
    title: 'Register Account | IVPS Mechatronics',
    description: 'Create an Industrial Buyer or Certified Broker account on IVPS Mechatronics.'
  },
  'auth-callback': {
    title: 'Completing Sign In | IVPS Mechatronics',
    description: 'Verifying Google OAuth 2.0 session with IVPS Mechatronics servers.'
  }
};

function ProtectedRoute({
  view,
  onNavigate,
  children
}: {
  view: string;
  onNavigate: (view: string) => void;
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-28 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 mx-auto flex items-center justify-center">
          <Cog className="w-6 h-6 animate-spin" />
        </div>
        <p className="text-xs font-mono text-slate-600">Verifying authenticated session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
        <div className="surface-card rounded-3xl p-8 sm:p-10 space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl font-black text-slate-900">Authentication Required</h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            Sign in with your verified Google or IVPS Mechatronics account to access this protected workspace.
          </p>
          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                sessionStorage.setItem('ivps_post_login_view', view);
                onNavigate('login');
              }}
              className="px-6 py-3 rounded-xl btn-primary font-bold text-xs transition inline-flex items-center gap-2 shadow-md"
            >
              <span>Sign In to Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function parseRouteFromLocation(): { view: string; machineId: number | null } {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/auth/callback') {
    return { view: 'auth-callback', machineId: null };
  }
  const machineMatch = path.match(/^\/machines\/(\d+)$/);
  if (machineMatch) {
    return { view: 'machine-detail', machineId: Number(machineMatch[1]) };
  }
  for (const [view, viewPath] of Object.entries(VIEW_PATHS)) {
    if (viewPath === path) {
      return { view, machineId: null };
    }
  }
  return { view: 'landing', machineId: null };
}

function AppShell() {
  const initialRoute = parseRouteFromLocation();

  const [currentView, setCurrentView] = useState<string>(initialRoute.view);
  const [selectedMachineId, setSelectedMachineId] = useState<number | null>(initialRoute.machineId);
  const [passedFilters, setPassedFilters] = useState<any>(null);
  const [dashboardTab, setDashboardTab] = useState<string>('overview');
  const [registerEmail, setRegisterEmail] = useState<string>('');
  const [returnTarget, setReturnTarget] = useState<{ view: string; machineId?: number } | null>(null);

  // Update document title & meta description per view
  useEffect(() => {
    const meta = VIEW_SEO[currentView] || VIEW_SEO.landing;
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) {
      descTag.setAttribute('content', meta.description);
    }
  }, [currentView]);

  // Sync browser back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromLocation();
      setCurrentView(parsed.view);
      setSelectedMachineId(parsed.machineId);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const syncUrl = (view: string, machineId?: number | null) => {
    const nextPath =
      view === 'machine-detail' && machineId
        ? `/machines/${machineId}`
        : VIEW_PATHS[view] || '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  };

  const handleNavigate = (view: string, idOrParams?: any, filterState?: any, tab?: string) => {
    if (view === 'login' && currentView === 'machine-detail' && selectedMachineId) {
      setReturnTarget({ view: 'machine-detail', machineId: selectedMachineId });
      sessionStorage.setItem('ivps_post_login_view', 'machine-detail');
      sessionStorage.setItem('ivps_post_login_id', String(selectedMachineId));
    } else if (view === 'dashboard' && returnTarget) {
      setCurrentView(returnTarget.view);
      if (returnTarget.machineId) setSelectedMachineId(returnTarget.machineId);
      syncUrl(returnTarget.view, returnTarget.machineId);
      setReturnTarget(null);
      sessionStorage.removeItem('ivps_post_login_view');
      sessionStorage.removeItem('ivps_post_login_id');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    } else if (view !== 'login' && view !== 'register' && view !== 'auth-callback') {
      setReturnTarget(null);
    }

    let nextMachineId = selectedMachineId;
    if (typeof idOrParams === 'number') {
      nextMachineId = idOrParams;
      setSelectedMachineId(idOrParams);
    } else if (idOrParams && typeof idOrParams === 'object' && idOrParams.email) {
      setRegisterEmail(idOrParams.email);
    }

    if (tab) {
      setDashboardTab(tab);
    } else if (typeof idOrParams === 'string') {
      setDashboardTab(idOrParams);
    }

    if (filterState) {
      setPassedFilters(filterState);
    } else {
      setPassedFilters(null);
    }

    setCurrentView(view);
    syncUrl(view, nextMachineId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-[#0F172A] flex flex-col selection:bg-[#1D4ED8] selection:text-white">
      <ScrollProgressLaser />
      <Navbar currentView={currentView} onNavigate={handleNavigate} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {currentView === 'landing' && (
            <PageTransition viewKey="landing">
              <LandingPage onNavigate={handleNavigate} />
            </PageTransition>
          )}

          {currentView === 'about' && (
            <PageTransition viewKey="about">
              <AboutPage onNavigate={handleNavigate} />
            </PageTransition>
          )}

          {currentView === 'products' && (
            <PageTransition viewKey="products">
              <ProductsPage
                initialFilters={passedFilters}
                onNavigate={handleNavigate}
              />
            </PageTransition>
          )}

          {currentView === 'services' && (
            <PageTransition viewKey="services">
              <ServicesPage onNavigate={handleNavigate} />
            </PageTransition>
          )}

          {currentView === 'industries' && (
            <PageTransition viewKey="industries">
              <IndustriesPage onNavigate={handleNavigate} />
            </PageTransition>
          )}

          {currentView === 'projects' && (
            <PageTransition viewKey="projects">
              <ProjectsPage onNavigate={handleNavigate} />
            </PageTransition>
          )}

          {currentView === 'contact' && (
            <PageTransition viewKey="contact">
              <ContactPage />
            </PageTransition>
          )}

          {currentView === 'new-machines' && (
            <PageTransition viewKey="new-machines">
              <NewMachinesPage
                initialFilters={passedFilters}
                onNavigate={handleNavigate}
              />
            </PageTransition>
          )}

          {currentView === 'used-machines' && (
            <PageTransition viewKey="used-machines">
              <UsedMachinesPage
                initialFilters={passedFilters}
                onNavigate={handleNavigate}
              />
            </PageTransition>
          )}

          {currentView === 'machine-detail' && selectedMachineId && (
            <PageTransition viewKey={`machine-detail-${selectedMachineId}`}>
              <MachineDetailPage
                machineId={selectedMachineId}
                onNavigate={handleNavigate}
              />
            </PageTransition>
          )}

          {currentView === 'sell' && (
            <PageTransition viewKey="sell">
              <ProtectedRoute view="sell" onNavigate={handleNavigate}>
                <SellMachinePage onNavigate={handleNavigate} />
              </ProtectedRoute>
            </PageTransition>
          )}

          {currentView === 'compare' && (
            <PageTransition viewKey="compare">
              <ComparePage onNavigate={handleNavigate} />
            </PageTransition>
          )}

          {currentView === 'wishlist' && (
            <PageTransition viewKey="wishlist">
              <ProtectedRoute view="wishlist" onNavigate={handleNavigate}>
                <WishlistPage onNavigate={handleNavigate} />
              </ProtectedRoute>
            </PageTransition>
          )}

          {currentView === 'dashboard' && (
            <PageTransition viewKey="dashboard">
              <ProtectedRoute view="dashboard" onNavigate={handleNavigate}>
                <DashboardPage
                  onNavigate={handleNavigate}
                  initialTab={dashboardTab}
                />
              </ProtectedRoute>
            </PageTransition>
          )}

          {currentView === 'login' && (
            <PageTransition viewKey="login">
              <LoginPage onNavigate={handleNavigate} />
            </PageTransition>
          )}

          {currentView === 'register' && (
            <PageTransition viewKey="register">
              <RegisterPage
                onNavigate={handleNavigate}
                initialEmail={registerEmail}
              />
            </PageTransition>
          )}

          {currentView === 'auth-callback' && (
            <PageTransition viewKey="auth-callback">
              <AuthCallbackPage onNavigate={handleNavigate} />
            </PageTransition>
          )}
        </AnimatePresence>
      </main>

      <MobileNav currentView={currentView} onNavigate={handleNavigate} />
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>
          <WishlistProvider>
            <CompareProvider>
              <AppShell />
            </CompareProvider>
          </WishlistProvider>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  );
}

export default App;
