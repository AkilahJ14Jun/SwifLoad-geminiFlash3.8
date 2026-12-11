'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle,
  XCircle,
  Loader2,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  LogIn,
  KeyRound,
  FileCode2,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Home,
  User,
  Truck,
  RotateCw,
} from 'lucide-react';
import { useLogistics } from '@/context/LogisticsContext';

type CallbackState = 'loading' | 'success' | 'error';

interface OAuthUser {
  name?: string;
  email?: string;
  provider?: string;
  role?: string;
  token?: string;
}

function AuthCallbackInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { brandConfig } = useLogistics();

  const [state, setState] = useState<CallbackState>('loading');
  const [user, setUser] = useState<OAuthUser | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [countdown, setCountdown] = useState<number>(5);
  const [isPaused, setIsPaused] = useState(false);
  const [showInspector, setShowInspector] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Extract all query params for debugging/inspection
  const rawParams = useMemo(() => {
    const params: Record<string, string> = {};
    searchParams.forEach((val, key) => {
      params[key] = val;
    });
    return params;
  }, [searchParams]);

  // Destination route
  const targetRedirect = useMemo(() => {
    return (
      searchParams.get('redirect_url') ||
      searchParams.get('redirect_to') ||
      searchParams.get('return_to') ||
      searchParams.get('next') ||
      '/'
    );
  }, [searchParams]);

  useEffect(() => {
    const code = searchParams.get('code');
    const token = searchParams.get('token') || searchParams.get('access_token');
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');
    const provider = searchParams.get('provider') || searchParams.get('state') || 'Identity Provider';
    const role = searchParams.get('role') || 'customer';

    // Handle explicit OAuth errors returned in URL
    if (error) {
      const desc = errorDescription
        ? decodeURIComponent(errorDescription.replace(/\+/g, ' '))
        : 'Authentication was cancelled or denied.';
      setErrorMessage(`${error}: ${desc}`);
      setState('error');
      return;
    }

    if (!code && !token) {
      setErrorMessage('No authorization code or access token received. The OAuth flow may have been interrupted.');
      setState('error');
      return;
    }

    // Token exchange / session initialization
    const exchangeToken = async () => {
      try {
        // Network delay simulation (can be replaced with real backend API exchange)
        await new Promise((r) => setTimeout(r, 1400));

        const mockUser: OAuthUser = {
          name: `${brandConfig.appName} User`,
          email: `user@${brandConfig.appName.toLowerCase().replace(/\s+/g, '')}.com`,
          provider: provider ?? 'Google SSO',
          role: role,
          token: token || code || 'auth_token_' + Date.now(),
        };

        // Persist session info
        try {
          localStorage.setItem('logix_oauth_user', JSON.stringify(mockUser));
          localStorage.setItem('logix_oauth_provider', mockUser.provider ?? '');
          localStorage.setItem('swifload_oauth_user', JSON.stringify(mockUser));
        } catch {
          // localStorage may be unavailable in some private windows
        }

        setUser(mockUser);
        setState('success');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unexpected error during authentication.';
        setErrorMessage(msg);
        setState('error');
      }
    };

    exchangeToken();
  }, [searchParams, brandConfig]);

  // Auto-redirect to destination after success (with pause support)
  useEffect(() => {
    if (state !== 'success' || isPaused) return;

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          router.push(targetRedirect);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [state, isPaused, targetRedirect, router]);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const paramEntries = Object.entries(rawParams);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 font-sans text-slate-100">
      {/* Card */}
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="border-b border-slate-800 px-6 py-4 flex items-center justify-between bg-slate-900/60">
          <Link
            href="/"
            className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to {brandConfig.appName}</span>
          </Link>
          <div className="flex items-center space-x-2">
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              OAuth 2.0
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-8 flex flex-col items-center text-center space-y-6">
          {/* ─── Loading ─── */}
          {state === 'loading' && (
            <>
              <div className="w-20 h-20 rounded-full bg-blue-600/10 border border-blue-500/30 flex items-center justify-center">
                <Loader2 className="w-9 h-9 text-blue-400 animate-spin" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-xl font-bold text-white">Authenticating…</h1>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Completing single sign-on credentials exchange with {brandConfig.appName} Identity Gateway.
                </p>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full animate-pulse w-2/3" />
              </div>
            </>
          )}

          {/* ─── Success ─── */}
          {state === 'success' && user && (
            <>
              <div className="w-20 h-20 rounded-full bg-emerald-600/10 border border-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-500/10">
                <CheckCircle className="w-10 h-10 text-emerald-400 animate-in zoom-in-75 duration-300" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-xl font-bold text-white">Login Successful!</h1>
                <p className="text-sm text-slate-400">
                  Authenticated successfully via{' '}
                  <span className="text-emerald-400 font-semibold">{user.provider}</span>.
                </p>
              </div>

              {/* User info card */}
              <div className="w-full bg-slate-950/50 border border-emerald-800/30 rounded-xl p-4 text-left space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-xs uppercase tracking-wider mb-2 border-b border-slate-800 pb-2">
                  <div className="flex items-center space-x-1.5 text-emerald-400 font-semibold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Session Identity</span>
                  </div>
                  <span className="text-slate-500 font-mono text-[10px]">Verified Token</span>
                </div>
                {user.name && (
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">User</span>
                    <span className="text-slate-200 font-medium">{user.name}</span>
                  </div>
                )}
                {user.email && (
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Email</span>
                    <span className="text-slate-200 font-mono">{user.email}</span>
                  </div>
                )}
                {user.role && (
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Assigned Role</span>
                    <span className="capitalize text-emerald-400 font-semibold">{user.role}</span>
                  </div>
                )}
              </div>

              {/* Countdown & Pause */}
              <div className="w-full bg-slate-950/40 border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs">
                <div className="text-slate-400">
                  Redirecting in{' '}
                  <span className="text-white font-bold font-mono text-sm">{countdown}s</span>…
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsPaused(!isPaused)}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors text-xs"
                  >
                    {isPaused ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    onClick={() => router.push(targetRedirect)}
                    className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors text-xs flex items-center space-x-1"
                  >
                    <span>Go</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <Link
                href={targetRedirect}
                className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-4 rounded-xl transition-all text-sm shadow-lg shadow-emerald-600/25"
              >
                <LogIn className="w-4 h-4" />
                <span>Continue to {brandConfig.appName}</span>
              </Link>
            </>
          )}

          {/* ─── Error ─── */}
          {state === 'error' && (
            <>
              <div className="w-20 h-20 rounded-full bg-rose-600/10 border border-rose-500/30 flex items-center justify-center shadow-lg shadow-rose-500/10">
                <XCircle className="w-10 h-10 text-rose-400 animate-in zoom-in-75 duration-300" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-xl font-bold text-white">Authentication Failed</h1>
                <p className="text-sm text-slate-400">
                  We could not complete your single sign-on.
                </p>
              </div>

              {errorMessage && (
                <div className="w-full bg-rose-950/30 border border-rose-800/40 rounded-xl p-4 flex items-start space-x-3 text-left">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-rose-300 font-mono leading-relaxed break-words">
                    {errorMessage}
                  </p>
                </div>
              )}

              <div className="w-full space-y-3 pt-2">
                <Link
                  href="/"
                  className="w-full flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-3 px-4 rounded-xl transition-all text-sm border border-slate-700"
                >
                  <Home className="w-4 h-4" />
                  <span>Back to Home</span>
                </Link>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-4 rounded-xl transition-all text-sm shadow-lg shadow-emerald-600/25"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>Retry Login</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Expandable Parameter Inspector */}
        <div className="border-t border-slate-800/80 bg-slate-900/40">
          <button
            onClick={() => setShowInspector(!showInspector)}
            className="w-full px-6 py-2.5 flex items-center justify-between text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <FileCode2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>OAuth Query Inspector</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                {paramEntries.length}
              </span>
            </div>
            {showInspector ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          {showInspector && (
            <div className="px-6 py-3 border-t border-slate-800 space-y-2 bg-slate-950/60 max-h-48 overflow-y-auto">
              {paramEntries.length === 0 ? (
                <p className="text-slate-500 text-[11px] font-mono">No query params attached.</p>
              ) : (
                paramEntries.map(([key, val]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between text-[11px] font-mono bg-slate-900/90 px-2.5 py-1.5 rounded-lg border border-slate-800"
                  >
                    <span className="text-emerald-400 truncate max-w-[120px]">{key}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-slate-300 truncate max-w-[150px]">{val}</span>
                      <button
                        onClick={() => handleCopy(val, key)}
                        className="text-slate-500 hover:text-slate-300"
                        title={`Copy ${key}`}
                      >
                        {copiedKey === key ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-800 px-6 py-3 flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <div className="flex items-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-600" />
            <span>{brandConfig.appName} Secure Auth</span>
          </div>
          <Link href="/callback" className="text-emerald-400 hover:underline">
            Generic /callback →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        </div>
      }
    >
      <AuthCallbackInner />
    </Suspense>
  );
}
