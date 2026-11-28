import React, { useCallback, useEffect, useRef, useState } from 'react';

export type ShakeIntensity = 'subtle' | 'medium' | 'intense';

export interface TriggerShakeOptions {
  intensity?: ShakeIntensity;
  durationMs?: number;
}

export function useShakeEffect() {
  const [shakeKey, setShakeKey] = useState(0);
  const [intensity, setIntensity] = useState<ShakeIntensity>('intense');
  const [isShaking, setIsShaking] = useState(false);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const triggerShake = useCallback(
    (options?: TriggerShakeOptions) => {
      const nextIntensity = options?.intensity ?? 'intense';
      const defaultDuration =
        nextIntensity === 'subtle' ? 420 : nextIntensity === 'medium' ? 480 : 560;
      const durationMs = options?.durationMs ?? defaultDuration;

      clearTimers();
      setIntensity(nextIntensity);
      setShakeKey((prev) => prev + 1);
      setIsShaking(false);

      rafRef.current = window.requestAnimationFrame(() => {
        setIsShaking(true);
        timerRef.current = window.setTimeout(() => {
          setIsShaking(false);
          timerRef.current = null;
        }, durationMs);
      });
    },
    [clearTimers]
  );

  return {
    shakeKey,
    intensity,
    isShaking,
    triggerShake,
  };
}

interface ShakeEffectProps {
  /** Monotonic trigger key (incremented whenever a shake should fire) */
  activeKey: number;
  /** Shake strength preset */
  intensity?: ShakeIntensity;
  /** Duration override in ms before clearing the shake class */
  durationMs?: number;
  className?: string;
  children: React.ReactNode;
}

const INTENSITY_CLASS_MAP: Record<ShakeIntensity, string> = {
  subtle: 'animate-screen-shake-subtle',
  medium: 'animate-screen-shake-medium',
  intense: 'animate-screen-shake-intense',
};

export const ShakeEffect: React.FC<ShakeEffectProps> = ({
  activeKey,
  intensity = 'intense',
  durationMs,
  className = '',
  children,
}) => {
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastKeyRef = useRef(0);

  useEffect(() => {
    if (activeKey <= 0 || activeKey === lastKeyRef.current) return;
    lastKeyRef.current = activeKey;

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);

    const resolvedDuration =
      durationMs ??
      (intensity === 'subtle' ? 420 : intensity === 'medium' ? 480 : 560);

    setAnimating(false);
    rafRef.current = window.requestAnimationFrame(() => {
      setAnimating(true);
      timerRef.current = window.setTimeout(() => {
        setAnimating(false);
        timerRef.current = null;
      }, resolvedDuration);
    });
  }, [activeKey, durationMs, intensity]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const shakeClass = animating ? INTENSITY_CLASS_MAP[intensity] : '';

  return <div className={`${shakeClass} ${className}`.trim()}>{children}</div>;
};
