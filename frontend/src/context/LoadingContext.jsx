import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation } from 'react-router-dom';
import { LoadingContext, useTopLoader } from './topLoaderContext';

const WATCHDOG_MAX_MS = 5500;

function getNetworkProfile() {
  const conn =
    typeof navigator !== 'undefined'
      ? navigator.connection ||
        navigator.mozConnection ||
        navigator.webkitConnection
      : null;

  if (!conn) {
    return {
      isSlow: false,
      minDelayMs: 220,
      maxImageWaitMs: 1600,
      initialProgress: 42,
      trickleMs: 85,
      transitionMs: 140,
      completeHoldMs: 110,
      fadeDurationMs: 150,
    };
  }

  const effectiveType = conn.effectiveType || '';
  const downlink = typeof conn.downlink === 'number' ? conn.downlink : 10;
  const rtt = typeof conn.rtt === 'number' ? conn.rtt : 50;
  const saveData = Boolean(conn.saveData);

  const isVerySlow =
    saveData ||
    effectiveType === 'slow-2g' ||
    effectiveType === '2g' ||
    downlink < 0.7 ||
    rtt > 500;

  const isModerateSlow =
    !isVerySlow && (effectiveType === '3g' || downlink < 2.2 || rtt > 220);

  if (isVerySlow) {
    return {
      isSlow: true,
      minDelayMs: 400,
      maxImageWaitMs: 3200,
      initialProgress: 16,
      trickleMs: 200,
      transitionMs: 240,
      completeHoldMs: 160,
      fadeDurationMs: 200,
    };
  }

  if (isModerateSlow) {
    return {
      isSlow: true,
      minDelayMs: 300,
      maxImageWaitMs: 2400,
      initialProgress: 24,
      trickleMs: 140,
      transitionMs: 200,
      completeHoldMs: 140,
      fadeDurationMs: 180,
    };
  }

  return {
    isSlow: false,
    minDelayMs: 220,
    maxImageWaitMs: 1600,
    initialProgress: 42,
    trickleMs: 85,
    transitionMs: 140,
    completeHoldMs: 110,
    fadeDurationMs: 150,
  };
}

export function LoadingProvider({ children }) {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [opacity, setOpacity] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionMs, setTransitionMs] = useState(140);
  const [fadeDurationMs, setFadeDurationMs] = useState(150);
  const [isPageLoading, setIsPageLoading] = useState(false);

  const runIdRef = useRef(0);
  const activeRequestsRef = useRef(0);
  const navPendingRef = useRef(false);
  const isBarRunningRef = useRef(false);
  const hasPendingAssetsRef = useRef(false);
  const assetRatioRef = useRef(0);
  const profileRef = useRef(getNetworkProfile());
  const suspenseCountRef = useRef(0);
  const suspenseListenersRef = useRef(new Set());

  const trickleIntervalRef = useRef(null);
  const completeTimerRef = useRef(null);
  const hideTimerRef = useRef(null);
  const watchdogTimerRef = useRef(null);
  const raf1Ref = useRef(null);
  const raf2Ref = useRef(null);

  const clearTimers = useCallback(() => {
    if (trickleIntervalRef.current) {
      clearInterval(trickleIntervalRef.current);
      trickleIntervalRef.current = null;
    }
    if (completeTimerRef.current) {
      clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (watchdogTimerRef.current) {
      clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
    if (raf1Ref.current) {
      cancelAnimationFrame(raf1Ref.current);
      raf1Ref.current = null;
    }
    if (raf2Ref.current) {
      cancelAnimationFrame(raf2Ref.current);
      raf2Ref.current = null;
    }
  }, []);

  const finishBar = useCallback(
    (targetRunId, force = false) => {
      if (targetRunId !== runIdRef.current) return;
      if (!force && (activeRequestsRef.current > 0 || navPendingRef.current)) {
        return;
      }

      const profile = profileRef.current;
      isBarRunningRef.current = false;
      hasPendingAssetsRef.current = false;
      clearTimers();

      setTransitionMs(profile.transitionMs);
      setFadeDurationMs(profile.fadeDurationMs);
      setIsTransitioning(true);
      setProgress(100);
      setIsPageLoading(false);

      completeTimerRef.current = setTimeout(() => {
        if (targetRunId !== runIdRef.current) return;
        setOpacity(0);

        hideTimerRef.current = setTimeout(() => {
          if (targetRunId !== runIdRef.current) return;
          setVisible(false);
          setProgress(0);
          setIsTransitioning(false);
        }, profile.fadeDurationMs);
      }, profile.completeHoldMs);
    },
    [clearTimers]
  );

  const startBar = useCallback(() => {
    const token = ++runIdRef.current;
    const profile = getNetworkProfile();
    profileRef.current = profile;
    assetRatioRef.current = 0;

    clearTimers();

    isBarRunningRef.current = true;
    setTransitionMs(profile.transitionMs);
    setFadeDurationMs(profile.fadeDurationMs);
    setIsTransitioning(false);
    setProgress(0);
    setOpacity(1);
    setVisible(true);

    // Watchdog guarantees the loader or page overlay can never remain stuck indefinitely.
    watchdogTimerRef.current = setTimeout(() => {
      if (token !== runIdRef.current) return;
      activeRequestsRef.current = 0;
      navPendingRef.current = false;
      suspenseCountRef.current = 0;
      finishBar(token, true);
    }, WATCHDOG_MAX_MS);

    raf1Ref.current = requestAnimationFrame(() => {
      if (!isBarRunningRef.current || token !== runIdRef.current) return;
      raf2Ref.current = requestAnimationFrame(() => {
        if (!isBarRunningRef.current || token !== runIdRef.current) return;
        setIsTransitioning(true);
        setProgress((prev) => Math.max(prev, profile.initialProgress));

        trickleIntervalRef.current = setInterval(() => {
          if (!isBarRunningRef.current || token !== runIdRef.current) {
            clearInterval(trickleIntervalRef.current);
            trickleIntervalRef.current = null;
            return;
          }
          setProgress((prev) => {
            const waitingOnAssets =
              hasPendingAssetsRef.current ||
              activeRequestsRef.current > 0 ||
              suspenseCountRef.current > 0;

            const dynamicCap = waitingOnAssets
              ? Math.min(92, Math.max(46, Math.round(32 + assetRatioRef.current * 58)))
              : 92;

            if (prev >= dynamicCap) return prev;

            const speedFactor = profile.isSlow || waitingOnAssets ? 0.09 : 0.24;
            const minStep = profile.isSlow || waitingOnAssets ? 0.6 : 1.8;
            const step = Math.max(minStep, (dynamicCap - prev) * speedFactor);
            return Math.min(dynamicCap, Number((prev + step).toFixed(2)));
          });
        }, profile.trickleMs);
      });
    });

    return { token, profile };
  }, [clearTimers, finishBar]);

  const startLoading = useCallback(() => {
    activeRequestsRef.current += 1;
    hasPendingAssetsRef.current = true;
    if (!isBarRunningRef.current) {
      startBar();
    }
  }, [startBar]);

  const doneLoading = useCallback(() => {
    activeRequestsRef.current = Math.max(0, activeRequestsRef.current - 1);
    if (
      activeRequestsRef.current === 0 &&
      !navPendingRef.current &&
      isBarRunningRef.current
    ) {
      finishBar(runIdRef.current);
    }
  }, [finishBar]);

  const reportAssetProgress = useCallback((ratio, hasPending = true) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    assetRatioRef.current = clamped;
    hasPendingAssetsRef.current = hasPending;

    const target = Math.min(92, Math.round(28 + clamped * 60));
    setProgress((prev) => (target > prev ? target : prev));
  }, []);

  const beginNavigationLoad = useCallback(() => {
    navPendingRef.current = true;
    hasPendingAssetsRef.current = false;
    setIsPageLoading(true);
    const { token, profile } = startBar();

    const complete = () => {
      if (token !== runIdRef.current) return;
      navPendingRef.current = false;
      setIsPageLoading(false);
      hasPendingAssetsRef.current = activeRequestsRef.current > 0;
      if (activeRequestsRef.current === 0 && isBarRunningRef.current) {
        finishBar(token);
      }
    };

    return { complete, profile, token };
  }, [finishBar, startBar]);

  const notifySuspenseMount = useCallback(() => {
    suspenseCountRef.current += 1;
    startLoading();
    return () => {
      suspenseCountRef.current = Math.max(0, suspenseCountRef.current - 1);
      if (suspenseCountRef.current === 0) {
        suspenseListenersRef.current.forEach((cb) => cb());
        suspenseListenersRef.current.clear();
      }
      doneLoading();
    };
  }, [doneLoading, startLoading]);

  const onSuspenseSettled = useCallback((cb) => {
    if (suspenseCountRef.current === 0) {
      cb();
      return () => {};
    }
    suspenseListenersRef.current.add(cb);
    return () => {
      suspenseListenersRef.current.delete(cb);
    };
  }, []);

  // Automatically track fetch() calls across the app so slow API responses sync the loader.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.fetch !== 'function') {
      return undefined;
    }

    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const input = args[0];
      const init = args[1] || {};
      const url = typeof input === 'string' ? input : input?.url || '';
      const shouldSkip =
        Boolean(init.skipTopLoader) ||
        url.includes('/@vite') ||
        url.includes('/@react-refresh') ||
        url.includes('__vite_ping');

      if (shouldSkip) {
        return originalFetch.call(window, ...args);
      }

      let settled = false;
      startLoading();
      try {
        return await originalFetch.call(window, ...args);
      } finally {
        if (!settled) {
          settled = true;
          doneLoading();
        }
      }
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, [startLoading, doneLoading]);

  useEffect(() => clearTimers, [clearTimers]);

  const value = useMemo(
    () => ({
      visible,
      progress,
      opacity,
      isTransitioning,
      transitionMs,
      fadeDurationMs,
      isPageLoading,
      isLoading: visible,
      startLoading,
      doneLoading,
      beginNavigationLoad,
      reportAssetProgress,
      notifySuspenseMount,
      onSuspenseSettled,
    }),
    [
      visible,
      progress,
      opacity,
      isTransitioning,
      transitionMs,
      fadeDurationMs,
      isPageLoading,
      startLoading,
      doneLoading,
      beginNavigationLoad,
      reportAssetProgress,
      notifySuspenseMount,
      onSuspenseSettled,
    ]
  );

  return (
    <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>
  );
}

export function RouteLoadingObserver() {
  const location = useLocation();
  const {
    beginNavigationLoad,
    reportAssetProgress,
    onSuspenseSettled,
  } = useTopLoader();
  const prevNavRef = useRef(
    `${location.key}:${location.pathname}${location.search}`
  );
  const prevPathRef = useRef(`${location.pathname}${location.search}`);

  useEffect(() => {
    const currentNav = `${location.key}:${location.pathname}${location.search}`;
    if (prevNavRef.current === currentNav) {
      return undefined;
    }
    prevNavRef.current = currentNav;

    const currentPath = `${location.pathname}${location.search}`;
    if (prevPathRef.current !== currentPath && !location.hash) {
      window.scrollTo(0, 0);
    }
    prevPathRef.current = currentPath;

    const { complete, profile } = beginNavigationLoad();
    let minElapsed = false;
    let assetsSettled = false;
    let disposed = false;
    const cleanups = [];

    const tryComplete = () => {
      if (!disposed && minElapsed && assetsSettled) {
        disposed = true;
        complete();
      }
    };

    const minTimer = setTimeout(() => {
      minElapsed = true;
      tryComplete();
    }, profile.minDelayMs);

    let assetCapTimer = null;
    let rafId = null;

    const inspectMainImages = () => {
      if (disposed) return;

      const allImages = Array.from(document.querySelectorAll('main img')).filter(
        (img) => img.loading !== 'lazy'
      );
      const pendingImages = allImages.filter((img) => !img.complete);
      const total = allImages.length;

      if (pendingImages.length === 0) {
        assetsSettled = true;
        tryComplete();
        return;
      }

      const alreadyComplete = total - pendingImages.length;
      let settledPending = 0;
      if (alreadyComplete > 0) {
        reportAssetProgress(alreadyComplete / total, true);
      }

      const onImageDone = () => {
        if (disposed) return;
        settledPending += 1;
        const doneCount = alreadyComplete + settledPending;
        const allDone = settledPending >= pendingImages.length;
        reportAssetProgress(doneCount / total, !allDone);

        if (allDone) {
          assetsSettled = true;
          if (assetCapTimer) clearTimeout(assetCapTimer);
          tryComplete();
        }
      };

      pendingImages.forEach((img) => {
        img.addEventListener('load', onImageDone, { once: true });
        img.addEventListener('error', onImageDone, { once: true });
        cleanups.push(() => {
          img.removeEventListener('load', onImageDone);
          img.removeEventListener('error', onImageDone);
        });
      });

      assetCapTimer = setTimeout(() => {
        assetsSettled = true;
        tryComplete();
      }, profile.maxImageWaitMs);
    };

    const isSuspenseMounted = Boolean(
      document.querySelector('[data-route-suspense="true"]')
    );

    if (isSuspenseMounted) {
      assetCapTimer = setTimeout(() => {
        assetsSettled = true;
        tryComplete();
      }, profile.maxImageWaitMs);

      const unsubSuspense = onSuspenseSettled(() => {
        if (disposed) return;
        if (assetCapTimer) {
          clearTimeout(assetCapTimer);
          assetCapTimer = null;
        }
        reportAssetProgress(0.35, true);
        rafId = requestAnimationFrame(inspectMainImages);
      });
      cleanups.push(unsubSuspense);
    } else {
      inspectMainImages();
    }

    return () => {
      disposed = true;
      clearTimeout(minTimer);
      if (assetCapTimer) clearTimeout(assetCapTimer);
      if (rafId) cancelAnimationFrame(rafId);
      cleanups.forEach((fn) => fn());
    };
  }, [
    location.key,
    location.pathname,
    location.search,
    location.hash,
    beginNavigationLoad,
    reportAssetProgress,
    onSuspenseSettled,
  ]);

  return null;
}

export function SuspenseTopLoader() {
  const { notifySuspenseMount } = useTopLoader();

  useLayoutEffect(() => {
    return notifySuspenseMount();
  }, [notifySuspenseMount]);

  return (
    <div
      data-route-suspense="true"
      className="max-w-[1440px] mx-auto w-full px-4 md:px-6 py-8 min-h-[520px]"
    >
      <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm space-y-6 animate-pulse">
        <div className="h-7 w-48 bg-gray-200/80 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-gray-100 p-4 space-y-4"
            >
              <div className="h-44 w-full bg-gray-100 rounded-lg" />
              <div className="h-4 w-3/4 bg-gray-200/80 rounded" />
              <div className="h-4 w-1/2 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
