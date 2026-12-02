let cachedSupport: boolean | null = null;

/** WebGL is optional decoration; never let renderer failure take down the app. */
export function canUseWebGL(): boolean {
  if (cachedSupport !== null) return cachedSupport;
  if (typeof window === "undefined" || typeof document === "undefined") return false;

  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true })
      ?? canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
    cachedSupport = Boolean(context);
    return cachedSupport;
  } catch {
    cachedSupport = false;
    return false;
  }
}
