// Paystack webhook for Vercel.
// When a payment succeeds, this confirms it directly with Paystack, then gives the buyer's email access.
// Secrets live in Vercel environment variables, never in this file.

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).send("Method not allowed");

  const secret = process.env.PAYSTACK_SECRET_KEY;
  const supaUrl = process.env.SUPABASE_URL;
  const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !supaUrl || !supaKey) return res.status(500).send("Server is not configured");

  let payload = req.body;
  if (typeof payload === "string") {
    try { payload = JSON.parse(payload); } catch (e) { return res.status(400).send("Bad JSON"); }
  }
  if (!payload || payload.event !== "charge.success") return res.status(200).send("Ignored");
  const reference = payload.data && payload.data.reference;
  if (!reference) return res.status(200).send("Ignored");

  // Never trust the webhook body. Ask Paystack directly whether this payment is real.
  let verified;
  try {
    const r = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), {
      headers: { Authorization: "Bearer " + secret },
    });
    if (!r.ok) return res.status(401).send("Could not verify payment");
    verified = await r.json();
  } catch (e) {
    return res.status(502).send("Could not reach Paystack"); // Paystack will retry
  }
  const d = (verified && verified.data) || {};
  if (!verified.status || d.status !== "success") return res.status(200).send("Not a successful payment");

  const email = ((d.customer && d.customer.email) || "").trim().toLowerCase();
  if (!email) return res.status(200).send("Ignored");

  // Optional checks so only the right payment gives access (amount is in the smallest unit, e.g. kobo or cents)
  const need = parseInt(process.env.EXPECTED_AMOUNT || "0", 10);
  if (need && Number(d.amount) < need) return res.status(200).send("Amount too low, ignored");
  const cur = process.env.EXPECTED_CURRENCY;
  if (cur && d.currency && d.currency !== cur) return res.status(200).send("Wrong currency, ignored");

  const save = await fetch(supaUrl.replace(/\/$/, "") + "/rest/v1/entitlements?on_conflict=email", {
    method: "POST",
    headers: {
      apikey: supaKey,
      Authorization: "Bearer " + supaKey,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify({
      email,
      edition: process.env.EDITION || "2027",
      expires_at: process.env.EDITION_EXPIRES || "2028-01-01T00:00:00Z",
    }),
  });
  if (!save.ok) return res.status(502).send("Could not save access"); // Paystack will retry
  return res.status(200).send("Access granted");
};
