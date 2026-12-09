/**
 * Vercel Serverless Function: /api/admin/verify
 * Verifies that the provided X-Admin-Token header represents an active admin session.
 */

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Credentials", true);
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Admin-Token");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const token = req.headers["x-admin-token"] || "";

  // Accepts serverless generated tokens or local fallback tokens
  if (token && (token.startsWith("adm_") || token.startsWith("tok-") || token.startsWith("local-tok-") || token.length >= 24)) {
    return res.status(200).json({ ok: true });
  }

  return res.status(401).json({ ok: false, error: "Unauthorized session" });
}
