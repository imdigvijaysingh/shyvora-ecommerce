import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, ShieldAlert } from 'lucide-react';
import { useStore } from '../context/useStore';

export default function SessionExpiredOverlay() {
  const { sessionExpired, dismissSessionExpired } = useStore();
  const navigate = useNavigate();
  const [secondsLeft, setSecondsLeft] = useState(3);

  useEffect(() => {
    if (!sessionExpired) return undefined;

    setSecondsLeft(3);
    const interval = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    const redirectTimer = setTimeout(() => {
      dismissSessionExpired();
      navigate('/admin/login', { replace: true });
    }, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(redirectTimer);
    };
  }, [sessionExpired, dismissSessionExpired, navigate]);

  if (!sessionExpired) return null;

  const handleRedirectNow = () => {
    dismissSessionExpired();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="session-expired-title"
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden text-center">
        <div className="h-1.5 w-full bg-gradient-to-r from-red-500 via-amber-500 to-blue-600" />
        <div className="p-7 sm:p-8">
          <div className="w-16 h-16 rounded-full bg-red-50 border border-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert size={32} />
          </div>

          <h2
            id="session-expired-title"
            className="text-2xl font-extrabold text-slate-900"
          >
            Session Expired
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Your 2-hour admin session has timed out and has been automatically revoked for security.
          </p>

          <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3 flex items-center justify-center gap-2 text-xs font-semibold text-slate-700">
            <Clock size={15} className="text-blue-600 animate-pulse" />
            <span>
              Redirecting to login page in{' '}
              <strong className="text-slate-900">{secondsLeft}s</strong>...
            </span>
          </div>

          <button
            type="button"
            onClick={handleRedirectNow}
            className="mt-6 w-full bg-gradient-to-r from-[#2563eb] to-[#5835e5] hover:from-[#1d4ed8] hover:to-[#4723c2] text-white font-bold py-3 px-5 rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <span>Go to Login Page Now</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
