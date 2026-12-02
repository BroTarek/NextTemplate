/**
 * Personal data in logs, analytics and error reports
 * ==================================================
 *
 * Logs are copied to many systems (Loki, Sentry, backups) with long retention
 * and wide access, so they must not become a second, unprotected user database.
 * GDPR (Art. 5 data minimisation, Art. 32 security) and Egypt's PDPL
 * (Law 151/2020) apply to logs exactly as to the main database.
 *
 *   pseudonymizeEmail("Sara@Example.com") → "u_6f1c…@example.com"
 *
 * The same email always gives the same pseudonym (so "5 failed logins for the
 * same account" is still visible), but the address cannot be read back
 * without the secret salt. The domain is kept: useful for spotting attacks on
 * one customer and not identifying on its own for big providers.
 */
import "server-only";
import { createHmac } from "node:crypto";

const salt = process.env.LOG_PSEUDONYM_SALT ?? "development-only-log-salt";

export function pseudonymizeEmail(email: string): string {
  const normalized = email.trim().toLowerCase();
  const domain = normalized.split("@")[1] ?? "unknown";
  const digest = createHmac("sha256", salt).update(normalized).digest("hex").slice(0, 16);
  return `u_${digest}@${domain}`;
}

/** Last octet removed from IPv4 / last 80 bits from IPv6 (common "truncated IP" practice). */
export function truncateIp(ip: string): string {
  if (ip.includes(".")) return ip.split(".").slice(0, 3).concat("0").join(".");
  if (ip.includes(":")) return ip.split(":").slice(0, 3).join(":") + "::";
  return ip;
}
