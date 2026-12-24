# 12 Gifts of Christmas — Opt-In Landing Page (Coolify + Brevo)

A fast, zero-dependency, Docker-ready opt-in landing page for the **Five Dollar Friday — 12 Gifts of Christmas** event (December 25th – January 5th), wired directly to the **Brevo REST API** for secure server-side opt-ins and ready to deploy on **Coolify**.

## Included Features
- **High-Converting Glassmorphic Hero**: Live countdown timer (switches automatically from *Pre-Launch* → *Day X Live* → *Event Ended*), key event stats, and elevated Brevo opt-in card.
- **Secure Server-Side Brevo Integration (`POST /api/optin`)**: Supports both **Single Opt-In** (upsert into list) and **Double Opt-In** (`BREVO_DOUBLE_OPTIN_TEMPLATE_ID`), honeypot bot protection, graceful duplicate-subscriber handling, and URL tracking pass-through (`utm_source`, `utm_medium`, `utm_campaign`, `ref` / `aid`).
- **Interactive 12-Day Advent Calendar Grid**: Highlights each day's status dynamically from December 25th through January 5th.
- **Full Holiday Poem Section**: Features the complete *’Twas two nights before Christmas* message.
- **Affiliate & Partner Links**:
  - Main Affiliate Link: `https://5dfpartners.idevaffiliate.com/144-41.html`
  - Become an Affiliate: `https://5dfpartners.idevaffiliate.com/144-39.html`
  - Official All-Days Hub: `https://5dollarfriday.com/12-gifts-of-christmas-all-days/`
- **One-Click `.ics` Calendar Reminder**: `/12-gifts-of-christmas.ics` creates a recurring 12-day daily alarm (Dec 25 – Jan 5).
- **Coolify Health Check**: `GET /health` reports service status and whether Brevo env vars are configured.

## Environment Variables

Copy `.env.example` to `.env` for local testing, or set these in **Coolify → Environment Variables**:

| Variable | Required | Description |
|---|---|---|
| `BREVO_API_KEY` | **Yes** | Your Brevo v3 API key (`xkeysib-...`) from *Brevo → SMTP & API → API Keys*. |
| `BREVO_LIST_ID` | Recommended | Numeric Brevo list ID where opt-ins are added (e.g. `2`). |
| `BREVO_DOUBLE_OPTIN_TEMPLATE_ID` | Optional | Numeric DOI template ID if you want Brevo Double Opt-In. Leave blank for instant single opt-in. |
| `BREVO_REDIRECT_URL` | Optional | Redirect URL after DOI confirmation (defaults to `AFFILIATE_URL`). |
| `AFFILIATE_URL` | Optional | Defaults to `https://5dfpartners.idevaffiliate.com/144-41.html`. |
| `BECOME_AFFILIATE_URL` | Optional | Defaults to `https://5dfpartners.idevaffiliate.com/144-39.html`. |
| `GIFT_HUB_URL` | Optional | Defaults to `https://5dollarfriday.com/12-gifts-of-christmas-all-days/`. |
| `EVENT_START_ISO` | Optional | Defaults to `2026-12-25T05:00:00Z` (Dec 25, 2026 00:00 EST). |
| `EVENT_DAYS` | Optional | Defaults to `12`. |
| `DEMO_MODE` | Optional | Set `true` only to preview the unlock flow locally without a Brevo API key. |

> **Tip (Brevo Attributes):** In Brevo, create optional contact attributes `FIRSTNAME` (already exists by default), `SOURCE`, `UTM_SOURCE`, `UTM_MEDIUM`, `UTM_CAMPAIGN`, and `REF` if you want to segment leads by traffic source.

## Deploy on Coolify

1. Push this folder to a Git repository (GitHub, GitLab, Gitea, etc.).
2. In Coolify, click **+ New Resource → Public/Private Repository**.
3. Set **Build Pack** to **Dockerfile** (uses `./Dockerfile`) — or **Docker Compose** (uses `./docker-compose.yml`).
4. Set **Ports Exposes** to `3000`.
5. Add your `BREVO_API_KEY` and `BREVO_LIST_ID` in **Environment Variables**.
6. Configure your custom domain and click **Deploy**.
7. Verify health at `https://your-domain.com/health` (`brevoConfigured: true`).

## Local Preview

```bash
DEMO_MODE=true node server.js
```

Open `http://localhost:3000` in your browser.
