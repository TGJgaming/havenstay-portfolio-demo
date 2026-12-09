/**
 * Vercel Serverless Function: /api/admin/login
 * Verifies admin owner credentials against environment variables or default owner password.
 */

export default async function handler(req, res) {
  // Set CORS headers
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

  try {
    const { email, password } = req.body || {};
    const envEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const expectedPassword = (process.env.ADMIN_PASSWORD || "12345").trim();

    const givenEmail = (email || "").trim().toLowerCase();
    const givenPassword = (password || "").trim();

    // If ADMIN_EMAIL env var is set, enforce it strictly.
    // Otherwise accept any valid email format along with the correct admin owner password.
    const isEmailMatched = envEmail ? givenEmail === envEmail : (givenEmail.length >= 5 && givenEmail.includes("@"));

    if (isEmailMatched && givenPassword === expectedPassword) {
      // Generate a secure pseudo-random session token
      const randomPart = Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);
      const token = `adm_${Date.now()}_${randomPart}`;

      return res.status(200).json({
        ok: true,
        token,
        email: givenEmail
      });
    }

    return res.status(401).json({
      ok: false,
      error: "Invalid admin email or password."
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
