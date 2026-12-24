"use client";

import { ThemeScript } from "@/components/layout/theme-script";
import "./globals.css";

/**
 * Last-resort error page, shown only if the root layout itself fails.
 * It replaces the whole document, so it brings its own <html> and styles.
 */
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Something went wrong | Qalviro</title>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh items-center justify-center bg-bg p-6 font-sans text-fg">
        <main className="max-w-md text-center">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="mt-3 text-fg-muted">
            The page could not be loaded. Your saved calculations are safe in
            your browser.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="h-11 rounded-lg bg-primary px-5 text-sm font-medium text-primary-fg"
            >
              Try again
            </button>
            {/* A full page load: the app shell itself failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className="inline-flex h-11 items-center rounded-lg border border-border px-5 text-sm font-medium"
            >
              Go to the homepage
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
