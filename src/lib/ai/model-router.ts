import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { listProviderStatuses } from "./model-router.server";

/**
 * Returns boolean configuration status for each supported AI provider.
 * Never returns API keys, tokens, or internal URLs to the browser.
 */
export const getModelRouterStatus = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const providers = listProviderStatuses();
    return {
      providers,
      anyConfigured: providers.some((p) => p.configured),
    };
  });
