"use client";

import { useSyncExternalStore } from "react";

export type WebGLCapability = "checking" | "supported" | "unsupported";

let cachedSupport: WebGLCapability | null = null;

export function detectWebGLSupport(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function resetWebGLSupportCache(): void {
  cachedSupport = null;
}

function subscribe(): () => void {
  return () => {};
}

function getSnapshot(): WebGLCapability {
  if (cachedSupport === null) {
    cachedSupport = detectWebGLSupport() ? "supported" : "unsupported";
  }
  return cachedSupport;
}

function getServerSnapshot(): WebGLCapability {
  return "checking";
}

export function useWebGLSupport(): WebGLCapability {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
