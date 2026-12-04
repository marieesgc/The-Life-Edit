# The Life Edit: launch guide

Upload the whole folder together:
- `index.html`: the app
- `presets.js`: starter photos (empty until you make it with the Creator tool)
Keep these guides for yourself; they do not need to be uploaded.

## 1. Starter photos (Creator tool)
1. On a laptop, open `index.html` in Chrome. Tap each photo spot and add your photos (use only photos you own or are licensed to use).
2. Add `#creator` to the end of the address, then tap **Download presets.js**.
3. Replace the empty `presets.js` in this folder with the downloaded one.
4. Tap **Clear my photos** so you see what a buyer sees.

## 2. Put it online
Netlify Drop (app.netlify.com/drop) or Cloudflare Pages: drag in the folder. If you use Vercel, check its terms: the free plan is for non-commercial use.

## 3. Turn on login and sync
Follow SUPABASE-SETUP.md. Then test: sign in on two devices with the same email and check that changes and photos appear on both.

## 4. Test before selling
iPhone (Safari), Android (Chrome), iPad, laptop. Check adding photos, ticking habits, date and time pickers, signing in, syncing, and that nothing is lost when you close and reopen.

## 5. Coming next
- Paystack payments that grant access automatically (Vercel function, tested in Paystack test mode first)
- "Delete my account", data export, and a privacy page
- PayPal
- Turning on "login required"

## 6. Be upfront with buyers
- The 2027 edition becomes read-only after December 31, 2027.
- Fonts load from Google the first time, so an internet connection is needed to start.
- Calendar links open Google Calendar. A web page cannot set phone alarms.
