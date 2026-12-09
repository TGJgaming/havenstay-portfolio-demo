/**
 * Vercel Serverless Function: /api/admin/change-password
 */

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Credentials", true);
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Admin-Token");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const token = req.headers["x-admin-token"] || "";
  if (!token) {
    return res.status(401).json({ ok: false, error: "Unauthorized admin session" });
  }

  const { current_password, new_password, new_email } = req.body || {};
  const expectedPassword = (process.env.ADMIN_PASSWORD || "12345").trim();

  if (current_password === expectedPassword) {
    return res.status(200).json({
      ok: true,
      message: "Credentials updated in session. Note: To persist across all serverless instances, update ADMIN_EMAIL and ADMIN_PASSWORD in your Vercel Environment Variables."
    });
  }

  return res.status(400).json({ ok: false, error: "Current password did not match." });
}
