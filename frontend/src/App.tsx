import { useState, useEffect } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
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
  register: '/register'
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
  }
};

function parseRouteFromLocation(): { view: string; machineId: number | null } {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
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
  const { handleOAuthCallback } = useAuth();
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

  // Handle OAuth 2.0 callback URL if redirected from Google or Yahoo
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const providerParam = params.get('provider') || sessionStorage.getItem('ivps_oauth_provider');

    if (
      window.location.pathname.includes('/auth/callback') &&
      code &&
      state &&
      (providerParam === 'google' || providerParam === 'yahoo')
    ) {
      sessionStorage.removeItem('ivps_oauth_provider');
      handleOAuthCallback({
        provider: providerParam,
        code,
        state
      })
        .then((res) => {
          const nextView = res.access_token && res.user ? 'dashboard' : 'login';
          window.history.replaceState({}, document.title, VIEW_PATHS[nextView]);
          setCurrentView(nextView);
        })
        .catch(() => {
          window.history.replaceState({}, document.title, '/login');
          setCurrentView('login');
        });
    }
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
    } else if (view === 'dashboard' && returnTarget) {
      setCurrentView(returnTarget.view);
      if (returnTarget.machineId) setSelectedMachineId(returnTarget.machineId);
      syncUrl(returnTarget.view, returnTarget.machineId);
      setReturnTarget(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    } else if (view !== 'login' && view !== 'register') {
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
    <div className="min-h-screen bg-[#05080e] text-slate-100 flex flex-col selection:bg-amber-500 selection:text-slate-950">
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
              <SellMachinePage onNavigate={handleNavigate} />
            </PageTransition>
          )}

          {currentView === 'compare' && (
            <PageTransition viewKey="compare">
              <ComparePage onNavigate={handleNavigate} />
            </PageTransition>
          )}

          {currentView === 'wishlist' && (
            <PageTransition viewKey="wishlist">
              <WishlistPage onNavigate={handleNavigate} />
            </PageTransition>
          )}

          {currentView === 'dashboard' && (
            <PageTransition viewKey="dashboard">
              <DashboardPage
                onNavigate={handleNavigate}
                initialTab={dashboardTab}
              />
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
