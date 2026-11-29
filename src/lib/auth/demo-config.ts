/**
 * Shared constants for the "Continue to demo" flow (src/routes/demo.tsx +
 * demo.ts). The demo is one real, dedicated account — not a fake mockup —
 * so visitors get the actual product (chat, voice, World, Work, Memory,
 * Settings) with no sign-up required.
 *
 * Plain constants rather than `import.meta.env`: this file is imported from
 * both client code (demo.tsx) and a server function (demo.ts), and keeping
 * it a simple string avoids any risk of the server-side bundle resolving a
 * different value than the client did.
 *
 * `demo.ts` deliberately does NOT use the `.server.ts` suffix even though it
 * only ever runs on the server: that suffix is TanStack Start's own
 * "server-only module" convention, and its Vite plugin strips/replaces such
 * files' contents in the client bundle. Every other server function this
 * app imports directly from a route or component (chat.ts, tts.ts,
 * transcribe.ts, persist.ts) lives in a plain `.ts` file for exactly this
 * reason — `createServerFn()` itself is what keeps the handler body off the
 * client, so the extra `.server` suffix isn't needed, and using it anyway
 * on a file imported by a client component broke the whole /demo route
 * (React resolved as null at render) the first time this was built.
 *
 * Trade-off worth knowing: because `authClient.signIn.email`/`signUp.email`
 * run in the browser, this password necessarily ships in client JS — anyone
 * who inspects it could sign in as the demo account directly. That's an
 * acceptable risk for an internal testing/demo account (its world resets to
 * a fresh seed on every "Continue to demo" click, and demo.ts refuses
 * to reset any OTHER account even if asked) but would NOT be for a real
 * user's credentials. Change the password here if you want it less
 * guessable, or to invalidate anyone who's found the current one.
 */
export const DEMO_EMAIL = "guest-demo@chief.internal";
export const DEMO_PASSWORD = "chief-guest-demo-2026";
export const DEMO_NAME = "Guest";
