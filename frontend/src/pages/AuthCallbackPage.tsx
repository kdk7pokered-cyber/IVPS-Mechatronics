import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, Cog, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BlueprintBackdrop } from '../components/motion/MotionPrimitives';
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
    <div className="min-h-[82vh] relative flex items-center justify-center px-4 py-12 overflow-hidden">
      <BlueprintBackdrop />

      <div className="relative z-10 w-full max-w-md">
        {status === 'verifying' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="titanium-panel p-8 rounded-3xl text-center space-y-4"
          >
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center mx-auto text-amber-400">
              <Cog className="w-7 h-7 animate-spin" />
            </div>
            <h1 className="font-display text-xl font-black text-white">
              Verifying Google Authentication
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              Exchanging authorization code and validating your OpenID Connect tokens securely on the server...
            </p>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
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
            className="titanium-panel p-8 rounded-3xl text-center space-y-5"
          >
            <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center mx-auto text-rose-400">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-xl font-black text-white">Authentication Interrupted</h1>
              <p className="text-xs text-slate-300 leading-relaxed">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition flex items-center justify-center gap-2"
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
