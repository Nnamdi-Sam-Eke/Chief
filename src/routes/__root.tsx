import { Component, type ReactNode, useEffect, useState } from "react";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { AppShell } from "@/components/shell/app-shell";
import { Toaster } from "sonner";
import {
  readStoredThemePreference,
  applyThemePreference,
  type ThemePreference,
} from "@/lib/theme";
import appCss from "../styles.css?url";

const APP_NAME = "CHIEF";

type ErrorBoundaryState = { hasError: boolean };

class RootErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[root] render error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-bg p-6 text-fg">
          <div className="max-w-sm space-y-3 text-center">
            <p className="text-sm font-medium">Unable to load view</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded border px-3 py-1.5 text-xs"
            >
              Reload
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

function getSafeTheme(): ThemePreference {
  try {
    return readStoredThemePreference() ?? "dark";
  } catch {
    return "dark";
  }
}

function RootDocument() {
  const [theme, setTheme] = useState<ThemePreference>("dark");
  const isOrbRoute = useRouterState({
    select: (state) => state.location.pathname === "/orb",
  });

  useEffect(() => {
    const resolved = getSafeTheme();
    setTheme(resolved);
    try {
      applyThemePreference(resolved);
    } catch (err) {
      console.error("[root] failed to apply theme:", err);
    }
  }, []);

  return (
    <html
      lang="en"
      className={isOrbRoute ? "antialiased orb-document" : "antialiased"}
      style={isOrbRoute ? { background: "transparent", backgroundColor: "transparent" } : undefined}
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
      </head>
      <body
        className={isOrbRoute ? "orb-document bg-transparent text-fg" : "bg-bg text-fg"}
        style={isOrbRoute ? { background: "transparent", backgroundColor: "transparent" } : undefined}
      >
        <RootErrorBoundary>
          <PreviewHostBridge />
          <AuthProvider>
            <AppShell>
              <Outlet />
            </AppShell>
            {!isOrbRoute && (
              <Toaster
                theme={theme}
                position="bottom-right"
                toastOptions={{
                  style: {
                    background: theme === "light" ? "#ffffff" : "#121214",
                    color: theme === "light" ? "#17171a" : "#f4f4f5",
                    border:
                      theme === "light"
                        ? "1px solid rgba(23,23,26,0.1)"
                        : "1px solid rgba(244,244,245,0.12)",
                  },
                }}
              />
            )}
          </AuthProvider>
        </RootErrorBoundary>
        <Scripts />
      </body>
    </html>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      { name: "theme-color", content: "#09090b" },
      {
        name: "description",
        content:
          "Chief is a persistent AI operating partner — memory, reasoning, and permissioned action.",
      },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Instrument+Serif:ital@0;1&display=swap",
      },
    ],
  }),
  component: RootDocument,
});