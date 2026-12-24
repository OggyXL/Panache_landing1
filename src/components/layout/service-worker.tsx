"use client";

import { useEffect } from "react";

/**
 * Registers public/sw.js in production, so calculators the visitor has
 * opened keep working offline and the site can be installed as an app.
 * Skipped in development, where a cache would serve stale code.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    )
      return;
    const register = () =>
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
