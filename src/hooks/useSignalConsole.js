import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  NEXT_SIGNAL_DELAY_SECONDS,
  SIGNAL_DURATION_SECONDS,
  SIGNAL_STORAGE_KEY,
  SIGNAL_TICK_MS,
  TARGET_OFFSET_MS,
} from "../lib/constants";

function isValidSignal(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.id === "string" &&
    Number.isFinite(value.multiplier) &&
    Number.isFinite(value.createdAt) &&
    Number.isFinite(value.targetAt) &&
    Number.isFinite(value.endsAt)
  );
}

export function useSignalConsole() {
  const [signal, setSignal] = useState(null);
  const [now, setNow] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const signalRef = useRef(null);
  const remainingSeconds = signal ? Math.max(0, (signal.endsAt - now) / 1000) : SIGNAL_DURATION_SECONDS;
  const isActive = Boolean(signal && remainingSeconds > 0);
  const isExpired = Boolean(signal && remainingSeconds <= 0);
  const nextSignalAt = signal ? signal.endsAt + NEXT_SIGNAL_DELAY_SECONDS * 1000 : 0;
  const cooldownRemainingSeconds = signal ? Math.max(0, (nextSignalAt - now) / 1000) : 0;
  const isWaiting = Boolean(isExpired && cooldownRemainingSeconds > 0);
  const progress = isActive
    ? 1 - remainingSeconds / SIGNAL_DURATION_SECONDS
    : isExpired
      ? 1
      : 0;

  const generateSignal = useCallback(() => {
    const createdAt = Date.now();
    const rawMultiplier = 0.97 / (1 - 0.97 * Math.random());
    const multiplier = Math.min(99.99, Math.max(1, Math.round(rawMultiplier * 100) / 100));
    const nextSignal = {
      id: `${createdAt}-${Math.random().toString(36).slice(2, 9)}`,
      multiplier,
      createdAt,
      targetAt: createdAt + TARGET_OFFSET_MS,
      endsAt: createdAt + SIGNAL_DURATION_SECONDS * 1000,
    };
    signalRef.current = nextSignal;
    setSignal(nextSignal);
    setNow(createdAt);
  }, []);

  const createSignal = useCallback(() => {
    if (signalRef.current) return;
    generateSignal();
  }, [generateSignal]);

  const stopSignal = useCallback(() => {
    signalRef.current = null;
    setSignal(null);
    setNow(Date.now());
  }, []);

  useEffect(() => {
    let restored = null;
    try {
      const stored = window.localStorage.getItem(SIGNAL_STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : null;
      if (
        isValidSignal(parsed) &&
        parsed.endsAt + NEXT_SIGNAL_DELAY_SECONDS * 1000 > Date.now()
      ) {
        restored = parsed;
      } else if (stored) {
        window.localStorage.removeItem(SIGNAL_STORAGE_KEY);
      }
    } catch (error) {
      console.error("Impossible de restaurer le signal courant.", error);
    }

    signalRef.current = restored;
    setSignal(restored);
    setNow(Date.now());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), SIGNAL_TICK_MS);
    return () => window.clearInterval(timer);
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (
        signal &&
        signal.endsAt + NEXT_SIGNAL_DELAY_SECONDS * 1000 > Date.now()
      ) {
        window.localStorage.setItem(SIGNAL_STORAGE_KEY, JSON.stringify(signal));
      } else {
        window.localStorage.removeItem(SIGNAL_STORAGE_KEY);
      }
    } catch (error) {
      console.error("Impossible d’enregistrer le signal courant.", error);
    }
  }, [hydrated, signal]);

  useEffect(() => {
    if (!hydrated || !signal) return undefined;
    const delay = signal.endsAt + NEXT_SIGNAL_DELAY_SECONDS * 1000 - Date.now();
    if (delay <= 0) {
      generateSignal();
      return undefined;
    }
    const timer = window.setTimeout(generateSignal, delay);
    return () => window.clearTimeout(timer);
  }, [hydrated, signal, generateSignal]);

  return useMemo(
    () => ({
      signal,
      remainingSeconds,
      cooldownRemainingSeconds,
      isActive,
      isExpired,
      isWaiting,
      progress,
      createSignal,
      stopSignal,
    }),
    [
      signal,
      remainingSeconds,
      cooldownRemainingSeconds,
      isActive,
      isExpired,
      isWaiting,
      progress,
      createSignal,
      stopSignal,
    ],
  );
}
