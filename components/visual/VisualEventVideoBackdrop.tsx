"use client";

import { useEffect, useRef, useState } from "react";
import type { VisualVideoEventConfig } from "@/lib/visual/visualTypes";

interface Props {
  config: VisualVideoEventConfig;
  className?: string;
}

export function VisualEventVideoBackdrop({ config, className }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [useStatic, setUseStatic] = useState(false);

  useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = window.matchMedia("(max-width: 767px)");
    const evaluate = () => {
      if ((config.reducedMotionFallback && mqMotion.matches) || mqMobile.matches) {
        setUseStatic(true);
      } else {
        setUseStatic(false);
      }
    };
    evaluate();
    mqMotion.addEventListener("change", evaluate);
    mqMobile.addEventListener("change", evaluate);
    return () => {
      mqMotion.removeEventListener("change", evaluate);
      mqMobile.removeEventListener("change", evaluate);
    };
  }, [config.reducedMotionFallback]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || useStatic) return;
    el.volume = Math.min(1, Math.max(0, config.volume / 100));
    el.muted = config.muted;
    if (config.startTime > 0) {
      try {
        el.currentTime = config.startTime;
      } catch {
        // ignore until metadata loaded
      }
    }
    const onTimeUpdate = () => {
      if (config.endTime > config.startTime && el.currentTime >= config.endTime) {
        if (config.loop) {
          el.currentTime = config.startTime;
        } else {
          el.pause();
        }
      }
    };
    el.addEventListener("timeupdate", onTimeUpdate);
    return () => {
      el.removeEventListener("timeupdate", onTimeUpdate);
      el.pause();
    };
  }, [config, useStatic]);

  if (useStatic) {
    return (
      <img
        src={config.mobileFallback || config.poster}
        alt=""
        aria-hidden="true"
        className={className}
        style={{ objectFit: "cover", width: "100%", height: "100%" }}
      />
    );
  }

  return (
    <video
      ref={videoRef}
      src={config.video}
      poster={config.poster}
      autoPlay={config.autoplay}
      muted={config.muted}
      loop={config.loop}
      playsInline
      preload="metadata"
      className={className}
      style={{
        objectFit: "cover",
        width: "100%",
        height: "100%",
        transition: `opacity ${config.fadeInMs}ms ease`,
      }}
    />
  );
}
