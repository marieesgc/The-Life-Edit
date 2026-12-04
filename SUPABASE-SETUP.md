# Setting up login and sync (Supabase)

Your project is already created. Do these steps once, in order.

## 1. Run the setup script
Supabase > **SQL Editor** > **New query**. Paste everything from `supabase-setup.sql`, press **Run**. It creates the tables, privacy rules, and photo storage.

## 2. Give yourself access to test
In the same SQL editor, run (use your real email):
```
insert into public.entitlements (email, expires_at) values ('you@example.com', '2028-01-01')
  on conflict (email) do update set expires_at = excluded.expires_at;
```

## 3. Make the emails send a 6-digit code
Supabase > **Authentication** > **Email Templates**. Open both **Confirm signup** and **Magic Link**. Replace the body of each with:
```
<h2>Your Life Edit sign-in code</h2>
<p>Enter this code in the planner: <b>{{ .Token }}</b></p>
```
Save both. (If the email only has a link and no code, the planner cannot sign you in.)

## 4. Check these settings
- **Authentication > Providers:** Email is enabled.
- **Authentication > URL Configuration:** set **Site URL** to your planner address once it is live.
- **Before launch, set up your own email sender** (Authentication > SMTP Settings, for example with Resend or Brevo). Supabase's built-in sender only allows a few emails an hour, which is fine for testing but not for customers.

## 5. Test on your live copy
Host the folder (see HOW-TO-GO-LIVE.md), open it, go to **Year at a glance**, and use **Account and sync** at the bottom. Sign in on your phone and your laptop with the same email, change something on one, and watch it appear on the other.

## Safety rules
- Never put the **service_role** key or your database password in the planner or share it. The key already in the planner is the safe, public one.
- The privacy rules in the script mean people can only ever reach their own data, and only if they have an active purchase.

## To turn on "login required" at launch
Ask me. It is one setting, and I will test it with you first. For now the planner works with or without an account.
