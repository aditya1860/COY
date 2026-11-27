import "server-only";

/**
 * Resolves the fixed demo user identity exclusively on the server.
 * Client-supplied user IDs are never trusted or accepted.
 */
export function getServerDemoUserId(): string {
  const configured = process.env.DEMO_USER_ID?.trim();
  return configured && configured.length > 0 ? configured : "demo_user";
}
