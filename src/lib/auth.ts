const TOKEN_KEY = "ceyraa_auth_token";

export interface AdminAuthUser {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "MANAGER" | "AGENT";
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

/**
 * Consumes `#auth_token=<jwt>` passed securely in URL hash from Cey-Bot (never sent to servers),
 * stores it locally, and immediately strips the hash from the address bar.
 */
export function consumeHashAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash || "";
  const match = hash.match(/auth_token=([^&]+)/);
  if (!match?.[1]) return null;
  const token = decodeURIComponent(match[1]);
  setAdminToken(token);
  const cleanUrl = `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(null, "", cleanUrl);
  return token;
}

export function buildBotSsoUrl(path = "/inbox"): string {
  const base = (process.env.NEXT_PUBLIC_BOT_URL || "http://localhost:3000").replace(/\/+$/, "");
  const token = getAdminToken();
  return token ? `${base}${path}#auth_token=${encodeURIComponent(token)}` : `${base}${path}`;
}
