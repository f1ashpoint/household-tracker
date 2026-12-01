# Household Tracker

Private-link screen on Vercel. Data is saved to a Google Sheet through Apps Script.

## Environment variables (Vercel project settings, never in this repo)

| Name | Value |
|---|---|
| `APP_KEY` | Random letters and numbers, 24+. Open the app as `https://your-site/#APP_KEY` |
| `APPS_SCRIPT_URL` | Apps Script web app URL ending in `/exec` |
| `SYNC_TOKEN` | Random string, 24+ characters, same as in Apps Script Script Properties |
