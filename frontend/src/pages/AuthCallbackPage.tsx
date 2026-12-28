import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, Cog, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { OAuthRoleModal, PendingOAuthUser } from '../components/auth/OAuthRoleModal';

interface AuthCallbackPageProps {
  onNavigate: (view: string, idOrParams?: any) => void;
}

export const AuthCallbackPage: React.FC<AuthCallbackPageProps> = ({ onNavigate }) => {
  const { handleOAuthCallback } = useAuth();
  const { showToast } = useToast();
  const processedRef = useRef(false);

  const [status, setStatus] = useState<'verifying' | 'role_selection' | 'error'>('verifying');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [pendingUser, setPendingUser] = useState<PendingOAuthUser | null>(null);

  useEffect(() => {
    if (processedRef.current) return;
    processedRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('error');
    const errorDescription = params.get('error_description');
    const code = params.get('code');
    const state = params.get('state');
    const providerParam = params.get('provider') || sessionStorage.getItem('ivps_oauth_provider') || 'google';

    if (oauthError) {
      sessionStorage.removeItem('ivps_oauth_provider');
      const friendly =
        oauthError === 'access_denied'
          ? 'Google sign-in was cancelled. No account changes were made.'
          : errorDescription || `Authentication failed (${oauthError}).`;
      setErrorMessage(friendly);
      setStatus('error');
      showToast(friendly, 'error');
      return;
    }

    if (!code || !state || (providerParam !== 'google' && providerParam !== 'yahoo')) {
      sessionStorage.removeItem('ivps_oauth_provider');
      const missingMsg = 'Invalid OAuth callback parameters. Please try signing in again.';
      setErrorMessage(missingMsg);
      setStatus('error');
      return;
    }

    handleOAuthCallback({
      provider: providerParam,
      code,
      state,
      redirect_uri: `${window.location.origin}/auth/callback`
    })
      .then((res) => {
        sessionStorage.removeItem('ivps_oauth_provider');
        if (res.access_token && res.user) {
          const targetView = sessionStorage.getItem('ivps_post_login_view') || 'dashboard';
          const targetIdRaw = sessionStorage.getItem('ivps_post_login_id');
          sessionStorage.removeItem('ivps_post_login_view');
          sessionStorage.removeItem('ivps_post_login_id');
          onNavigate(targetView, targetIdRaw ? Number(targetIdRaw) : undefined);
          return;
        }

        if (res.needs_role_selection && res.onboarding_token && res.email && res.provider_user_id) {
          setPendingUser({
            provider: (res.provider as 'google' | 'yahoo') || 'google',
            provider_user_id: res.provider_user_id,
            onboarding_token: res.onboarding_token,
            email: res.email,
            name: res.name || res.email.split('@')[0],
            picture: res.picture
          });
          setStatus('role_selection');
          return;
        }

        setErrorMessage('Authentication did not return a valid session.');
        setStatus('error');
      })
      .catch((err: any) => {
        sessionStorage.removeItem('ivps_oauth_provider');
        setErrorMessage(err?.message || 'Could not verify authentication with Google servers.');
        setStatus('error');
      });
  }, []);

  return (
    <div className="min-h-[82vh] relative flex items-center justify-center px-4 py-12 bg-[#F3F6FA] blueprint-grid-light">
      <div className="relative z-10 w-full max-w-md">
        {status === 'verifying' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="surface-card p-8 rounded-3xl text-center space-y-4"
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto text-[#1D4ED8]">
              <Cog className="w-7 h-7 animate-spin" />
            </div>
            <h1 className="font-display text-xl font-black text-[#0F172A]">
              Verifying Google Authentication
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              Exchanging authorization code and validating your OpenID Connect tokens securely on the server...
            </p>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Server-Side Token Verification
            </div>
          </motion.div>
        )}

        {status === 'role_selection' && pendingUser && (
          <OAuthRoleModal
            inline
            pendingUser={pendingUser}
            onClose={() => onNavigate('login')}
            onSuccess={() => {
              const targetView = sessionStorage.getItem('ivps_post_login_view') || 'dashboard';
              const targetIdRaw = sessionStorage.getItem('ivps_post_login_id');
              sessionStorage.removeItem('ivps_post_login_view');
              sessionStorage.removeItem('ivps_post_login_id');
              onNavigate(targetView, targetIdRaw ? Number(targetIdRaw) : undefined);
            }}
          />
        )}

        {status === 'error' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="surface-card p-8 rounded-3xl text-center space-y-5"
          >
            <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-rose-600">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-xl font-black text-[#0F172A]">Authentication Interrupted</h1>
              <p className="text-xs text-slate-600 leading-relaxed">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="w-full py-3 rounded-xl btn-primary font-bold text-xs transition flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Sign In</span>
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};
