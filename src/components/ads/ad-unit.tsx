"use client";

import { useEffect, useRef } from "react";
import { adsenseClientId } from "@/lib/ads";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

interface AdUnitProps {
  slot: string;
  className?: string;
}

export function AdUnit({ slot, className }: AdUnitProps) {
  const pushed = useRef(false);

  useEffect(() => {
    if (!adsenseClientId || !slot || pushed.current) return;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch {
      // AdSense not loaded yet or blocked by an ad blocker.
    }
  }, [slot]);

  if (!adsenseClientId || !slot) return null;

  return (
    <ins
      className={`adsbygoogle block ${className ?? ""}`}
      style={{ display: "block", width: 160, minHeight: 250 }}
      data-ad-client={adsenseClientId}
      data-ad-slot={slot}
      data-ad-format="vertical"
      data-full-width-responsive="false"
    />
  );
}
