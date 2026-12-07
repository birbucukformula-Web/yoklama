/**
 * Centralized frontend demo-mode flag.
 *
 * Enabled automatically in local development (NODE_ENV === "development")
 * or when explicitly opted in for a demo build via NEXT_PUBLIC_DEMO_MODE="true".
 * Disabled in standard production builds by default.
 *
 * NOTE: This flag only controls temporary frontend demo controls and is NOT
 * a security or authorization mechanism.
 */
export const IS_DEMO_MODE: boolean =
  process.env.NODE_ENV === "development" ||
  process.env.NEXT_PUBLIC_DEMO_MODE === "true";
