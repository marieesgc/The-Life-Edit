// Payhip webhook for Vercel.
// When a sale is paid on Payhip (card, PayPal, etc.), this gives the buyer's email access to The Life Edit.
// Secrets live in Vercel environment variables, never in this file.
const crypto = require("crypto");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).send("Method not allowed");

  const apiKey = process.env.PAYHIP_API_KEY;
  const supaUrl = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
  const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!apiKey || !supaUrl || !supaKey) return res.status(500).send("Server is not configured");

  let b = req.body;
  if (typeof b === "string") {
    try { b = JSON.parse(b); } catch (e) { b = Object.fromEntries(new URLSearchParams(b)); }
  }
  if (!b || typeof b !== "object") return res.status(400).send("Bad body");

  // Payhip signs each message with a SHA-256 hash of your API key
  const expected = crypto.createHash("sha256").update(apiKey).digest("hex");
  const sent = Buffer.from(String(b.signature || ""));
  const want = Buffer.from(expected);
  if (sent.length !== want.length || !crypto.timingSafeEqual(sent, want)) return res.status(401).send("Invalid signature");

  const email = String(b.email || "").trim().toLowerCase();
  if (!email) return res.status(200).send("Ignored");
  const headers = { apikey: supaKey, Authorization: "Bearer " + supaKey, "Content-Type": "application/json" };

  if (b.type === "refunded") {
    const del = await fetch(supaUrl + "/rest/v1/entitlements?email=eq." + encodeURIComponent(email), { method: "DELETE", headers });
    return res.status(del.ok ? 200 : 502).send(del.ok ? "Access removed" : "Could not remove access");
  }
  if (b.type !== "paid") return res.status(200).send("Ignored");

  // Optional: only give access for this product (the code at the end of its Payhip link, payhip.com/b/CODE)
  const only = process.env.PAYHIP_PRODUCT_KEY;
  if (only) {
    const items = Array.isArray(b.items) ? b.items : [];
    if (!items.some((i) => i && i.product_key === only)) return res.status(200).send("Different product, ignored");
  }

  // Access lasts a set number of days (365 by default) from the day they paid
  const days = parseInt(process.env.ACCESS_DAYS || "365", 10);
  let paid = Number(b.date);
  paid = paid > 0 ? (paid < 1e12 ? paid * 1000 : paid) : Date.now();
  const expires = new Date(paid + days * 86400000).toISOString();

  const save = await fetch(supaUrl + "/rest/v1/entitlements?on_conflict=email", {
    method: "POST",
    headers: { ...headers, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ email, edition: process.env.EDITION || "life-edit", expires_at: expires }),
  });
  if (!save.ok) return res.status(502).send("Could not save access"); // Payhip retries
  return res.status(200).send("Access granted");
};
