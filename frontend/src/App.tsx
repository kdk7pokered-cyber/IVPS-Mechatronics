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
import { NewMachinesPage } from './pages/NewMachinesPage';
import { UsedMachinesPage } from './pages/UsedMachinesPage';
import { MachineDetailPage } from './pages/MachineDetailPage';
import { SellMachinePage } from './pages/SellMachinePage';
import { ComparePage } from './pages/ComparePage';
import { WishlistPage } from './pages/WishlistPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

function AppShell() {
  const { handleOAuthCallback } = useAuth();
  const [currentView, setCurrentView] = useState<string>('landing');
  const [selectedMachineId, setSelectedMachineId] = useState<number | null>(null);
  const [passedFilters, setPassedFilters] = useState<any>(null);
  const [dashboardTab, setDashboardTab] = useState<string>('overview');
  const [registerEmail, setRegisterEmail] = useState<string>('');
  const [returnTarget, setReturnTarget] = useState<{ view: string; machineId?: number } | null>(null);

  // Handle OAuth 2.0 callback URL if redirected from Google or Yahoo
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const providerParam = params.get('provider') || sessionStorage.getItem('ivps_oauth_provider');

    if (window.location.pathname.includes('/auth/callback') && code && state && (providerParam === 'google' || providerParam === 'yahoo')) {
      sessionStorage.removeItem('ivps_oauth_provider');
      handleOAuthCallback({
        provider: providerParam,
        code,
        state
      })
        .then((res) => {
          window.history.replaceState({}, document.title, '/');
          if (res.access_token && res.user) {
            setCurrentView('dashboard');
          } else {
            setCurrentView('login');
          }
        })
        .catch(() => {
          window.history.replaceState({}, document.title, '/');
          setCurrentView('login');
        });
    }
  }, []);

  const handleNavigate = (view: string, idOrParams?: any, filterState?: any, tab?: string) => {
    // Remember machine detail destination when redirecting unauthenticated buyer to login
    if (view === 'login' && currentView === 'machine-detail' && selectedMachineId) {
      setReturnTarget({ view: 'machine-detail', machineId: selectedMachineId });
    } else if (view === 'dashboard' && returnTarget) {
      setCurrentView(returnTarget.view);
      if (returnTarget.machineId) setSelectedMachineId(returnTarget.machineId);
      setReturnTarget(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    } else if (view !== 'login' && view !== 'register') {
      setReturnTarget(null);
    }

    setCurrentView(view);

    if (typeof idOrParams === 'number') {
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
