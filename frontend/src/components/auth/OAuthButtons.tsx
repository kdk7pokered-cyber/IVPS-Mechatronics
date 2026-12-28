import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { OAuthRoleModal, PendingOAuthUser } from './OAuthRoleModal';

interface OAuthButtonsProps {
  role?: 'buyer' | 'broker';
  onSuccess: (role?: string) => void;
  className?: string;
  showDividers?: boolean;
}

export const OAuthButtons: React.FC<OAuthButtonsProps> = ({
  role,
  onSuccess,
  className = '',
  showDividers = false
}) => {
  const { initiateOAuth, loginWithGoogle } = useAuth();
  const { showToast } = useToast();

  const [loadingProvider, setLoadingProvider] = useState<'google' | 'yahoo' | null>(null);
  const [providersStatus, setProvidersStatus] = useState<{
    loaded: boolean;
    googleConfigured: boolean;
    googleClientId: string | null;
    yahooConfigured: boolean;
  }>({
    loaded: false,
    googleConfigured: false,
    googleClientId: null,
    yahooConfigured: false
  });
  const [configError, setConfigError] = useState<string | null>(null);
  const [pendingUser, setPendingUser] = useState<PendingOAuthUser | null>(null);

  const handleGisCredential = useCallback(
    async (response: { credential?: string }) => {
      if (!response?.credential) {
        showToast('Google sign-in was cancelled or returned no credential.', 'error');
        return;
      }

      setLoadingProvider('google');
      try {
        const res = await loginWithGoogle({ id_token: response.credential, role });
        if (res.access_token && res.user) {
          onSuccess(res.user.role);
        } else if (res.needs_role_selection && res.onboarding_token && res.email && res.google_sub) {
          setPendingUser({
            provider: 'google',
            provider_user_id: res.google_sub,
            onboarding_token: res.onboarding_token,
            email: res.email,
            name: res.name || res.email.split('@')[0],
            picture: res.picture
          });
        }
      } catch (err: any) {
        showToast(err.message || 'Google authentication verification failed.', 'error');
      } finally {
        setLoadingProvider(null);
      }
    },
    [loginWithGoogle, onSuccess, role, showToast]
  );

  useEffect(() => {
    let mounted = true;
    api
      .getAuthProviders()
      .then((res) => {
        if (!mounted) return;
        const googleConfigured = Boolean(res.google?.configured);
        const clientId = res.google?.client_id || null;
        setProvidersStatus({
          loaded: true,
          googleConfigured,
          googleClientId: clientId,
          yahooConfigured: Boolean(res.yahoo?.configured)
        });

        // Initialize Google Identity Services when real client_id is configured
        const gsi = (window as any).google?.accounts?.id;
        if (googleConfigured && clientId && gsi) {
          gsi.initialize({
            client_id: clientId,
            callback: handleGisCredential,
            auto_select: false,
            cancel_on_tap_outside: true
          });
        }
      })
      .catch(() => {
        if (!mounted) return;
        setProvidersStatus({
          loaded: true,
          googleConfigured: false,
          googleClientId: null,
          yahooConfigured: false
        });
      });

    return () => {
      mounted = false;
    };
  }, [handleGisCredential]);

  const handleStartOAuth = async (provider: 'google' | 'yahoo') => {
    setConfigError(null);
    const isConfigured = provider === 'google' ? providersStatus.googleConfigured : providersStatus.yahooConfigured;

    if (!isConfigured) {
      const msg =
        provider === 'google'
          ? 'Google OAuth credentials (GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET) are not configured on the server yet.'
          : 'Yahoo OAuth credentials are not configured on the server.';
      setConfigError(msg);
      showToast(msg, 'error');
      return;
    }

    setLoadingProvider(provider);
    try {
      sessionStorage.setItem('ivps_oauth_provider', provider);
      const res = await initiateOAuth(provider, role);
      if (!res.authorization_url) {
        throw new Error(`No authorization URL returned for ${provider}.`);
      }
      window.location.href = res.authorization_url;
    } catch (err: any) {
      sessionStorage.removeItem('ivps_oauth_provider');
      setConfigError(err.message || `Failed to start ${provider} sign-in.`);
      setLoadingProvider(null);
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className={providersStatus.yahooConfigured ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5' : 'grid grid-cols-1'}>
        <motion.button
          whileHover={providersStatus.googleConfigured ? { scale: 1.015 } : undefined}
          whileTap={providersStatus.googleConfigured ? { scale: 0.97 } : undefined}
          type="button"
          disabled={loadingProvider !== null || !providersStatus.loaded}
          onClick={() => handleStartOAuth('google')}
          className={`w-full py-2.5 px-4 font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2.5 border ${
            providersStatus.googleConfigured
              ? 'bg-white hover:bg-slate-50 text-slate-900 border-slate-300 hover:border-slate-400 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20'
              : 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed'
          }`}
        >
          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.26 21.36 7.33 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.16 0 9.97 0 12s.46 3.84 1.26 5.42l4.02-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
          <span>
            {loadingProvider === 'google'
              ? 'Redirecting to Google...'
              : providersStatus.loaded && !providersStatus.googleConfigured
              ? 'Google Sign-In (Credentials Not Configured)'
              : 'Continue with Google'}
          </span>
        </motion.button>

        {providersStatus.yahooConfigured && (
          <motion.button
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleStartOAuth('yahoo')}
            className="w-full py-2.5 px-3.5 bg-[#6001d2] hover:bg-[#5200b3] text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2.5"
          >
            <svg className="w-4 h-4 flex-shrink-0 fill-current" viewBox="0 0 24 24">
              <path d="M12.4 13.2l4.6-9.2h-3.3l-2.9 6.6-2.9-6.6H4.6l4.6 9.2v6.8h3.2v-6.8zM19.4 4h-2.6l-3.4 7.6L10 4H7.4l4.6 9.8v6.2h2.4v-6.2L19.4 4z" />
            </svg>
            <span>{loadingProvider === 'yahoo' ? 'Redirecting...' : 'Continue with Yahoo'}</span>
          </motion.button>
        )}
      </div>

      {configError && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{configError}</span>
        </div>
      )}

      {showDividers && (
        <div className="flex items-center gap-3 pt-1">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
            or continue with email
          </span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>
      )}

      <AnimatePresence>
        {pendingUser && (
          <OAuthRoleModal
            pendingUser={pendingUser}
            defaultRole={role || 'buyer'}
            onClose={() => setPendingUser(null)}
            onSuccess={(completedRole) => {
              setPendingUser(null);
              onSuccess(completedRole);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
