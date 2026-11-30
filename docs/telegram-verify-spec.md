# ENGDNY phone verification over Telegram — build spec (draft, nothing deployed)

Constraints: Firebase Spark only (no Cloud Functions, no Blaze, no card). Telegram Gateway
($0.01/code) is out. Firebase SMS phone auth is Blaze-only. Free host: Cloudflare Workers
(free plan: 100k req/day, 10ms CPU/invocation, KV free: 100k reads + 1k writes/day).

## Why a bot can verify a phone number for free
Bot API `request_contact` sends the user's phone number as a contact when they tap the button
(core.telegram.org/bots/api). Telegram has already verified that number at its own signup, so a
shared contact is a stronger proof than a typed code. Limit: bots cannot start a chat; the user
must press Start first (core.telegram.org/bots).

## Two flows
A. Verified number (recommended): app -> t.me/<bot>?start=<one-time-token> -> user presses Start ->
   bot shows "شارك رقمك" (request_contact) -> user taps -> Worker gets the contact -> verified.
B. Typed number (fallback, when the number is not their Telegram number): app asks for the number,
   Worker sends a 6-digit code to the user's Telegram chat, user types it in the app. The number is
   only proven if it equals the shared contact; otherwise it is claimed, not verified, and the app
   must not show a verified badge for it.

## Worker endpoints
POST /start   {phone}          -> always 200 {sent:true} (never reveals whether the phone exists).
                                  Creates a pending record, sends the code via Bot API in ctx.waitUntil.
POST /verify  {phone, code}    -> {token} (Firebase custom token) or 400 invalid.
POST /status  {link}           -> poll for flow A: pending | verified {phone} | expired.
POST /tg/<secret>             -> Telegram webhook: handles /start <token>, contact messages, /stop.

## State (KV, key = phone hash or link token)
{codeHash, salt, tries, createdAt, expiresAt(5 min), uid?}
Rules: 3 codes per phone per hour, 10 per IP per hour, 5 attempts per code, single use, a new code
invalidates the old one. Store only SHA-256(code + PEPPER + salt). Never log the code.

## Secrets (Worker)
BOT_TOKEN (vault: "ENGDNY verification bot token"), WEBHOOK_SECRET, PEPPER,
FIREBASE_SA (service account JSON; needed to mint custom tokens and to mark phoneVerified in
engdny_users/{uid} — the only piece that still needs Ahmed's console).

## App changes (src-www/index.html)
- Re-enable the phone block as "تحقق من رقمك" -> flow A deep link; poll /status every 2s for 90s.
- On success: signInWithCustomToken(token), then write {phone, phoneVerified:true, verifiedAt}.
- Show "موثّق" next to the number on the profile and in SOS messages.
- Keep Google and guest untouched. Remove nothing else.

## Tests to run before shipping
registered vs unregistered phone (same response and timing), 100 rapid /start from one IP (10 max),
code replay, expired code, 6 wrong tries, code issued for phone A used with phone B, bot blocked by
user, Telegram down (Bot API 5xx) -> uniform "try later", no partial state.

## What Ahmed must provide
1. Both bot tokens (done, in vault). 2. Sandbox approval for each item (links sent). 3. The free host
account (F2). 4. One console visit to create the service account key, or he lets me do it in the
browser with his Google account (needs one phone approval).
