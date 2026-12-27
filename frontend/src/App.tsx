import { useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import { CompareProvider } from './context/CompareContext';
import { Navbar } from './components/layout/Navbar';
import { MobileNav } from './components/layout/MobileNav';
import { Footer } from './components/layout/Footer';
import { PageTransition } from './components/motion/MotionPrimitives';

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

export function App() {
  const [currentView, setCurrentView] = useState<string>('landing');
  const [selectedMachineId, setSelectedMachineId] = useState<number | null>(null);
  const [passedFilters, setPassedFilters] = useState<any>(null);
  const [dashboardTab, setDashboardTab] = useState<string>('overview');
  const [registerEmail, setRegisterEmail] = useState<string>('');

  const handleNavigate = (view: string, idOrParams?: any, filterState?: any, tab?: string) => {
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
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>
          <WishlistProvider>
            <CompareProvider>
              <div className="min-h-screen bg-[#06090f] text-slate-100 flex flex-col selection:bg-amber-500 selection:text-slate-950">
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
            </CompareProvider>
          </WishlistProvider>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  );
}

export default App;
