/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { GigKampusProvider, useGigKampus } from './context/GigKampusContext';
import { ActiveRoute, Navbar } from './components/Navbar';
import { AuthModal } from './components/AuthModal';
import { LandingView } from './components/LandingView';
import { ClientWorkspace } from './components/ClientWorkspace';
import { FreelancerWorkspace } from './components/FreelancerWorkspace';
import { AdminDashboard } from './components/AdminDashboard';
import { PrdDocumentationView } from './components/PrdDocumentationView';

const GigKampusShell: React.FC = () => {
  const [route, setRoute] = useState<ActiveRoute>('beranda');
  const [authOpen, setAuthOpen] = useState(false);
  const { session, toastMessage, clearToast } = useGigKampus();

  useEffect(() => {
    if (route === 'admin' && (session?.role === 'klien' || session?.role === 'freelancer')) {
      setRoute(session.role === 'klien' ? 'klien' : 'freelancer');
    }
  }, [route, session?.role]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => {
      clearToast();
    }, 4500);
    return () => clearTimeout(t);
  }, [toastMessage, clearToast]);

  const isDedicatedAdminShell = session?.role === 'admin' && route === 'admin';
  const canAccessAdminRoute = session?.role !== 'klien' && session?.role !== 'freelancer';

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1120] text-slate-100">
      {isDedicatedAdminShell ? (
        <AdminDashboard onOpenAuth={() => setAuthOpen(true)} onNavigate={setRoute} />
      ) : (
        <>
          <Navbar activeRoute={route} onNavigate={setRoute} onOpenAuth={() => setAuthOpen(true)} />

          <main className="flex-1">
            {route === 'beranda' && (
              <LandingView onNavigate={setRoute} onOpenAuth={() => setAuthOpen(true)} />
            )}
            {route === 'klien' && <ClientWorkspace onOpenAuth={() => setAuthOpen(true)} />}
            {route === 'freelancer' && <FreelancerWorkspace onOpenAuth={() => setAuthOpen(true)} />}
            {route === 'admin' && canAccessAdminRoute && (
              <AdminDashboard onOpenAuth={() => setAuthOpen(true)} onNavigate={setRoute} />
            )}
            {route === 'admin' && !canAccessAdminRoute && (
              session?.role === 'freelancer' ? (
                <FreelancerWorkspace onOpenAuth={() => setAuthOpen(true)} />
              ) : (
                <ClientWorkspace onOpenAuth={() => setAuthOpen(true)} />
              )
            )}
            {route === 'prd' && <PrdDocumentationView />}
          </main>
        </>
      )}

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onNavigate={setRoute}
        activeRoute={route}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-start gap-3 text-xs"
        >
          {toastMessage.type === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          )}
          {toastMessage.type === 'error' && (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          )}
          {toastMessage.type === 'info' && (
            <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed flex-1">{toastMessage.text}</span>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Tutup notifikasi"
            className="text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <GigKampusProvider>
      <GigKampusShell />
    </GigKampusProvider>
  );
}
