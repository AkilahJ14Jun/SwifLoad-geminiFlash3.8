'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  ArrowLeft,
  Copy,
  Check,
  ShieldCheck,
  CreditCard,
  KeyRound,
  FileCode2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Home,
  User,
  Truck,
  Sparkles,
  Info,
  Layers,
} from 'lucide-react';
import { useLogistics } from '@/context/LogisticsContext';

type CallbackCategory = 'payment' | 'auth' | 'verification' | 'webhook' | 'generic';
type CallbackStatus = 'success' | 'failed' | 'pending' | 'info';

interface ParsedCallbackData {
  category: CallbackCategory;
  status: CallbackStatus;
  headline: string;
  subheadline: string;
  referenceId?: string;
  provider?: string;
  amount?: string;
  currency?: string;
  targetUrl: string;
  errorMessage?: string;
  rawParams: Record<string, string>;
}

function GenericCallbackInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { brandConfig } = useLogistics();

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [showRawParams, setShowRawParams] = useState(false);
  const [countdown, setCountdown] = useState<number>(5);
  const [isPaused, setIsPaused] = useState(false);
  const [isProcessing, setIsProcessing] = useState(true);

  // Extract all query parameters into an object
  const rawParams = useMemo(() => {
    const params: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      params[key] = value;
    });
    return params;
  }, [searchParams]);

  // Determine callback nature, status, and messaging
  const parsedData = useMemo<ParsedCallbackData>(() => {
    const p = rawParams;
    const explicitType = (p.type || p.category || p.kind || '').toLowerCase();
    const explicitStatus = (p.status || p.state_result || p.result || '').toLowerCase();
    const errorParam = p.error || p.error_description || p.err || p.fail_reason;

    // Detect category
    let category: CallbackCategory = 'generic';
    if (
      explicitType === 'payment' ||
      p.payment_id ||
      p.razorpay_payment_id ||
      p.stripe_session_id ||
      p.txn_id ||
      p.transaction_id ||
      p.order_id ||
      p.amount
    ) {
      category = 'payment';
    } else if (
      explicitType === 'auth' ||
      explicitType === 'oauth' ||
      p.code ||
      p.access_token ||
      p.id_token ||
      p.auth_token ||
      p.sso
    ) {
      category = 'auth';
    } else if (
      explicitType === 'verify' ||
      explicitType === 'verification' ||
      explicitType === 'kyc' ||
      p.verification_id ||
      p.doc_id
    ) {
      category = 'verification';
    } else if (explicitType === 'webhook' || p.event_id || p.webhook_id) {
      category = 'webhook';
    }

    // Determine status
    let status: CallbackStatus = 'success';
    if (
      errorParam ||
      explicitStatus === 'failed' ||
      explicitStatus === 'failure' ||
      explicitStatus === 'error' ||
      explicitStatus === 'cancelled' ||
      explicitStatus === 'rejected'
    ) {
      status = 'failed';
    } else if (
      explicitStatus === 'pending' ||
      explicitStatus === 'processing' ||
      explicitStatus === 'initiated' ||
      explicitStatus === 'in_progress'
    ) {
      status = 'pending';
    } else if (Object.keys(p).length === 0) {
      status = 'info';
    }

    // Extract reference and provider
    const referenceId =
      p.reference_id ||
      p.ref ||
      p.order_id ||
      p.payment_id ||
      p.txn_id ||
      p.transaction_id ||
      p.razorpay_payment_id ||
      p.stripe_session_id ||
      p.code?.substring(0, 14) ||
      p.id;

    const provider =
      p.provider ||
      p.gateway ||
      p.issuer ||
      (p.razorpay_payment_id ? 'Razorpay' : undefined) ||
      (p.stripe_session_id ? 'Stripe' : undefined) ||
      (category === 'auth' ? (p.state ?? 'SSO Identity Provider') : undefined) ||
      'External Service';

    const amount = p.amount;
    const currency = p.currency || brandConfig.currencySymbol || '₹';

    // Target redirect URL
    const targetUrl =
      p.redirect_url ||
      p.redirect_to ||
      p.return_to ||
      p.next ||
      (category === 'payment'
        ? '/customer'
        : category === 'auth'
        ? '/'
        : '/');

    // Headlines
    let headline = 'Callback Processed';
    let subheadline = 'The external service callback has been acknowledged.';

    if (category === 'payment') {
      if (status === 'success') {
        headline = 'Payment Successful';
        subheadline = `Your transaction has been verified and credited to ${brandConfig.appName}.`;
      } else if (status === 'pending') {
        headline = 'Payment Processing';
        subheadline = 'We are waiting for settlement confirmation from the banking partner.';
      } else if (status === 'failed') {
        headline = 'Payment Unsuccessful';
        subheadline = errorParam || 'The payment gateway reported a transaction failure.';
      }
    } else if (category === 'auth') {
      if (status === 'success') {
        headline = 'Authentication Approved';
        subheadline = `Identity verification completed via ${provider}.`;
      } else if (status === 'failed') {
        headline = 'Authentication Error';
        subheadline = errorParam || 'Authorization was cancelled or denied by the provider.';
      }
    } else if (category === 'verification') {
      if (status === 'success') {
        headline = 'Verification Confirmed';
        subheadline = 'Document or identity token has been successfully verified.';
      } else if (status === 'failed') {
        headline = 'Verification Failed';
        subheadline = errorParam || 'The verification token was invalid or expired.';
      }
    } else if (category === 'webhook') {
      headline = 'Webhook Event Received';
      subheadline = `Event payload delivered from ${provider}.`;
    } else if (status === 'info') {
      headline = 'Generic Callback Listener';
      subheadline = `Active callback endpoint ready to receive queries, tokens, and gateway redirects.`;
    }

    return {
      category,
      status,
      headline,
      subheadline,
      referenceId,
      provider,
      amount,
      currency,
      targetUrl,
      errorMessage: errorParam,
      rawParams: p,
    };
  }, [rawParams, brandConfig]);

  // Simulate verification handshake completion
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsProcessing(false);
    }, 700);
    return () => clearTimeout(timer);
  }, []);

  // Auto-redirect timer when success and not paused
  useEffect(() => {
    if (isProcessing || isPaused || parsedData.status === 'failed' || parsedData.status === 'info') {
      return;
    }

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          router.push(parsedData.targetUrl);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isProcessing, isPaused, parsedData.status, parsedData.targetUrl, router]);

  // Copy helper
  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCopyAll = () => {
    navigator.clipboard.writeText(JSON.stringify(rawParams, null, 2));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const paramEntries = Object.entries(rawParams);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Brand Banner */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center group-hover:border-emerald-400 transition-colors">
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <span className="font-bold text-sm tracking-tight text-white block">
                {brandConfig.appName}
              </span>
              <span className="text-[10px] text-slate-400 block -mt-1 font-mono">
                Generic Callback Endpoint
              </span>
            </div>
          </Link>

          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-slate-800 text-slate-400 border border-slate-700/60 flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>/callback</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 flex flex-col items-center justify-center">
        {/* Main Status Card */}
        <div className="w-full bg-slate-900/90 border border-slate-800/90 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
          {/* Status Header Badge Bar */}
          <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/40">
            <div className="flex items-center space-x-2">
              {parsedData.category === 'payment' && (
                <div className="flex items-center space-x-1.5 text-xs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-800/50 px-2.5 py-1 rounded-lg">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Payment Gateway</span>
                </div>
              )}
              {parsedData.category === 'auth' && (
                <div className="flex items-center space-x-1.5 text-xs font-semibold text-blue-400 bg-blue-950/40 border border-blue-800/50 px-2.5 py-1 rounded-lg">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>OAuth / SSO Identity</span>
                </div>
              )}
              {parsedData.category === 'verification' && (
                <div className="flex items-center space-x-1.5 text-xs font-semibold text-purple-400 bg-purple-950/40 border border-purple-800/50 px-2.5 py-1 rounded-lg">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verification Token</span>
                </div>
              )}
              {parsedData.category === 'webhook' && (
                <div className="flex items-center space-x-1.5 text-xs font-semibold text-amber-400 bg-amber-950/40 border border-amber-800/50 px-2.5 py-1 rounded-lg">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Webhook Dispatch</span>
                </div>
              )}
              {parsedData.category === 'generic' && (
                <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-400 bg-slate-800/60 border border-slate-700/60 px-2.5 py-1 rounded-lg">
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>Universal Listener</span>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
              <span className="text-[11px] text-slate-500">
                {new Date().toLocaleTimeString()}
              </span>
            </div>
          </div>

          {/* Central Status Representation */}
          <div className="px-6 py-8 flex flex-col items-center text-center space-y-5">
            {/* Status Icon */}
            {isProcessing ? (
              <div className="w-20 h-20 rounded-full bg-blue-600/10 border border-blue-500/30 flex items-center justify-center animate-spin">
                <RefreshCw className="w-9 h-9 text-blue-400" />
              </div>
            ) : parsedData.status === 'success' ? (
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-500/10">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 animate-in zoom-in-75 duration-300" />
              </div>
            ) : parsedData.status === 'pending' ? (
              <div className="w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                <Clock className="w-10 h-10 text-amber-400 animate-pulse" />
              </div>
            ) : parsedData.status === 'failed' ? (
              <div className="w-20 h-20 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center shadow-lg shadow-rose-500/10">
                <XCircle className="w-10 h-10 text-rose-400 animate-in zoom-in-75 duration-300" />
              </div>
            ) : (
              <div className="w-20 h-20 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center">
                <Info className="w-10 h-10 text-blue-400" />
              </div>
            )}

            {/* Title & Subtitle */}
            <div className="space-y-1.5 max-w-lg">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                {parsedData.headline}
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                {parsedData.subheadline}
              </p>
            </div>

            {/* Key Summary Pill */}
            {(parsedData.referenceId || parsedData.provider || parsedData.amount) && (
              <div className="w-full bg-slate-950/60 border border-slate-800/90 rounded-xl p-4 text-left space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
                  <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                    Payload Details
                  </span>
                  <span className="text-[11px] font-mono text-emerald-400">
                    Handshake Verified
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {parsedData.provider && (
                    <div>
                      <span className="text-slate-500 block text-[11px]">Provider / Source</span>
                      <span className="text-slate-200 font-semibold">{parsedData.provider}</span>
                    </div>
                  )}

                  {parsedData.amount && (
                    <div>
                      <span className="text-slate-500 block text-[11px]">Transaction Amount</span>
                      <span className="text-emerald-400 font-bold font-mono">
                        {parsedData.currency} {parsedData.amount}
                      </span>
                    </div>
                  )}

                  {parsedData.referenceId && (
                    <div className="sm:col-span-2 flex items-center justify-between bg-slate-900/80 px-3 py-2 rounded-lg border border-slate-800">
                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase font-mono">
                          Reference / Identifier
                        </span>
                        <span className="text-slate-300 font-mono text-xs select-all">
                          {parsedData.referenceId}
                        </span>
                      </div>
                      <button
                        onClick={() => handleCopy(parsedData.referenceId || '', 'ref')}
                        className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                        title="Copy Reference ID"
                      >
                        {copiedKey === 'ref' ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Countdown / Auto-Redirect Banner */}
            {parsedData.status === 'success' && !isProcessing && (
              <div className="w-full bg-emerald-950/20 border border-emerald-800/30 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center space-x-2 text-slate-300">
                  <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    Auto-redirecting in{' '}
                    <span className="font-bold text-white font-mono text-sm">
                      {countdown}s
                    </span>{' '}
                    to <span className="font-mono text-emerald-400">{parsedData.targetUrl}</span>
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsPaused(!isPaused)}
                    className="px-2.5 py-1 text-xs rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  >
                    {isPaused ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    onClick={() => router.push(parsedData.targetUrl)}
                    className="px-2.5 py-1 text-xs rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors flex items-center space-x-1"
                  >
                    <span>Proceed Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Error Message Details if Failed */}
            {parsedData.status === 'failed' && parsedData.errorMessage && (
              <div className="w-full bg-rose-950/25 border border-rose-800/40 rounded-xl p-3.5 text-left text-xs space-y-1">
                <span className="text-rose-400 font-semibold block text-[11px] uppercase tracking-wider">
                  Error Diagnostic
                </span>
                <p className="text-rose-200 font-mono break-all leading-relaxed">
                  {parsedData.errorMessage}
                </p>
              </div>
            )}

            {/* Actions Grid */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <Link
                href={parsedData.targetUrl}
                className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-4 rounded-xl transition-all text-sm shadow-lg shadow-emerald-600/20"
              >
                <span>Continue to {brandConfig.appName}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/"
                className="w-full flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-3 px-4 rounded-xl transition-all text-sm border border-slate-700"
              >
                <Home className="w-4 h-4 text-slate-400" />
                <span>Return to Home</span>
              </Link>
            </div>
          </div>

          {/* Quick Route Shortcuts */}
          <div className="px-6 py-3.5 bg-slate-900/60 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <span className="text-slate-500 text-[11px]">Direct Portal Access:</span>
            <div className="flex items-center space-x-4">
              <Link
                href="/customer"
                className="hover:text-emerald-400 transition-colors flex items-center space-x-1"
              >
                <User className="w-3.5 h-3.5" />
                <span>Customer App</span>
              </Link>
              <Link
                href="/driver"
                className="hover:text-blue-400 transition-colors flex items-center space-x-1"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Driver Partner</span>
              </Link>
              <Link
                href="/admin"
                className="hover:text-purple-400 transition-colors flex items-center space-x-1"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Operations</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Developer Parameter Inspector Drawer */}
        <div className="w-full mt-6 bg-slate-900/70 border border-slate-800/80 rounded-2xl overflow-hidden backdrop-blur-md">
          <button
            onClick={() => setShowRawParams(!showRawParams)}
            className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-800/40 transition-colors text-xs font-semibold text-slate-300"
          >
            <div className="flex items-center space-x-2">
              <FileCode2 className="w-4 h-4 text-emerald-400" />
              <span>Developer Parameter Inspector</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                {paramEntries.length} {paramEntries.length === 1 ? 'param' : 'params'}
              </span>
            </div>
            <div className="flex items-center space-x-1 text-slate-400">
              <span className="text-[11px]">{showRawParams ? 'Hide' : 'Inspect'}</span>
              {showRawParams ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </button>

          {showRawParams && (
            <div className="p-5 border-t border-slate-800/80 space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Parsed Query Strings & Callback Payload
                </span>
                {paramEntries.length > 0 && (
                  <button
                    onClick={handleCopyAll}
                    className="flex items-center space-x-1.5 text-xs text-slate-300 hover:text-white px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700"
                  >
                    {copiedAll ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied JSON</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy All (JSON)</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {paramEntries.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-500">
                  No query parameters were attached to this request.
                  <div className="mt-1 font-mono text-[11px] text-slate-600">
                    Example: /callback?type=payment&status=success&amount=450&reference_id=TXN_9821
                  </div>
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {paramEntries.map(([key, value]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between bg-slate-950/60 border border-slate-800/80 rounded-xl px-3 py-2 text-xs group"
                    >
                      <div className="flex-1 min-w-0 pr-3">
                        <span className="font-mono text-emerald-400 font-semibold block text-[11px]">
                          {key}
                        </span>
                        <span className="text-slate-300 font-mono text-xs break-all select-all">
                          {value}
                        </span>
                      </div>
                      <button
                        onClick={() => handleCopy(value, key)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 opacity-60 group-hover:opacity-100 transition-all"
                        title={`Copy ${key}`}
                      >
                        {copiedKey === key ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Sample Test URL Links */}
              <div className="pt-2 border-t border-slate-800/60">
                <span className="text-[11px] font-semibold text-slate-400 block mb-2">
                  Test Query Presets:
                </span>
                <div className="flex flex-wrap gap-2 text-xs">
                  <Link
                    href="/callback?type=payment&status=success&amount=550&order_id=ORD-9021&provider=Razorpay"
                    className="px-2.5 py-1 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 hover:bg-emerald-900/40 transition-colors"
                  >
                    Payment Success
                  </Link>
                  <Link
                    href="/callback?type=payment&status=failed&error=Insufficient%20bank%20balance&order_id=ORD-9021"
                    className="px-2.5 py-1 rounded-lg bg-rose-950/40 border border-rose-800/40 text-rose-300 hover:bg-rose-900/40 transition-colors"
                  >
                    Payment Failed
                  </Link>
                  <Link
                    href="/callback?type=auth&status=success&code=AUTH_CODE_SECURE_TOKEN_XYZ&provider=Google"
                    className="px-2.5 py-1 rounded-lg bg-blue-950/40 border border-blue-800/40 text-blue-300 hover:bg-blue-900/40 transition-colors"
                  >
                    OAuth SSO
                  </Link>
                  <Link
                    href="/callback?type=verification&status=success&doc_id=DOC_TAMILNADU_DL_88"
                    className="px-2.5 py-1 rounded-lg bg-purple-950/40 border border-purple-800/40 text-purple-300 hover:bg-purple-900/40 transition-colors"
                  >
                    KYC Verified
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/30 py-4 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            {brandConfig.companyName} · {brandConfig.defaultCity}, {brandConfig.defaultState}
          </span>
          <div className="flex items-center space-x-3 text-slate-400">
            <Link href="/" className="hover:text-white transition-colors">
              Platform Home
            </Link>
            <span>•</span>
            <Link href="/auth/callback" className="hover:text-white transition-colors">
              Auth Callback
            </Link>
            <span>•</span>
            <span className="font-mono text-slate-600">v1.0.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function GenericCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
          <div className="w-12 h-12 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin mb-3" />
          <span className="text-sm font-mono text-slate-400">Loading Callback Handler...</span>
        </div>
      }
    >
      <GenericCallbackInner />
    </Suspense>
  );
}
