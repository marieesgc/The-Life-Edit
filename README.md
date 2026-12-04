# The Life Edit (2027 edition)

A life planner that runs in the browser. It is plain HTML, so there is nothing to build or install.

## What is in this repository
- `site/` is the website itself. **Only this folder is served to the public.**
  - `index.html` the planner
  - `presets.js` the starter photos (made with the Creator tool, see docs)
- `docs/` guides for you. These are not part of the website.
  - `SUPABASE-SETUP.md` and `supabase-setup.sql`: login and sync setup
  - `HOW-TO-GO-LIVE.md`: launch steps
  - `CUSTOMER-GUIDE.md`: text for your buyers' PDF

## Deploy with GitHub and Vercel
1. Create a new GitHub repository and upload everything in this folder (keep `site` and `docs` as they are).
2. In Vercel choose **Add New > Project** and import the repository.
3. Set **Root Directory** to `site`. Set **Framework Preset** to `Other`. Leave the build command and output directory empty. Deploy.
4. Open the link Vercel gives you and test the planner.
5. Add your own domain later in Vercel under **Settings > Domains**.
6. To update the planner, replace the file in GitHub. Vercel redeploys automatically.

If you would rather not use the `site` folder, upload only `index.html` and `presets.js` to the top level of the repository and leave Root Directory empty.

## Important
- Vercel's free (Hobby) plan is for non-commercial use. Check Vercel's current terms before you sell from it.
- Never put the Supabase `service_role` key, database password, or Paystack secret key in any file in this repository. The key already in `index.html` is the public one and is safe.
- You can make the repository private. Vercel can still deploy from a private repository.
