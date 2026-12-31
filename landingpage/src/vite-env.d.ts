/// <reference types="vite/client" />

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    umami?: {
      track?: (eventName?: string, data?: Record<string, unknown>) => void;
    };
  }
}

export {};
